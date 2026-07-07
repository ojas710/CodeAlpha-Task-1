import axios from 'axios';
import { env } from '../../config/env';
import { ApiError } from '../../utils/ApiError';
import { logger } from '../../utils/logger';
import { AIProvider } from './types';

const GEMINI_BASE_URL = 'https://generativelanguage.googleapis.com/v1beta/models';

function extractJsonText(rawText: string): string {
  // Gemini sometimes wraps JSON in ```json fences even when responseMimeType is set.
  const fenced = rawText.match(/```json\s*([\s\S]*?)\s*```/i) ?? rawText.match(/```\s*([\s\S]*?)\s*```/);
  return (fenced ? fenced[1] : rawText).trim();
}

export const geminiProvider: AIProvider = {
  name: 'gemini',

  async generate<T>(prompt: string): Promise<T> {
    if (!env.gemini.apiKey) {
      throw ApiError.internal('Gemini API key is not configured');
    }

    try {
      const { data } = await axios.post(
        `${GEMINI_BASE_URL}/${env.gemini.model}:generateContent?key=${env.gemini.apiKey}`,
        {
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: {
            temperature: 0.4,
            responseMimeType: 'application/json',
          },
        },
        { timeout: 20000 },
      );

      const rawText: string | undefined = data?.candidates?.[0]?.content?.parts?.[0]?.text;
      if (!rawText) throw ApiError.internal('Gemini returned an empty response');

      try {
        return JSON.parse(extractJsonText(rawText)) as T;
      } catch {
        throw ApiError.internal('Gemini returned a response that could not be parsed');
      }
    } catch (error: unknown) {
      if (error instanceof ApiError) throw error;
      const axiosError = error as { response?: { data?: { error?: { message?: string } } }; message?: string };
      logger.error('Gemini request failed', { error: axiosError?.response?.data ?? axiosError?.message });
      throw ApiError.internal(
        `Gemini request failed: ${axiosError?.response?.data?.error?.message ?? axiosError?.message}`,
      );
    }
  },
};
