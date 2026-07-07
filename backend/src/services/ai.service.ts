import { env } from '../config/env';
import { logger } from '../utils/logger';
import { geminiProvider } from './ai/gemini.provider';
import { prompts } from './ai/prompts';
import { ToneStyle } from './ai/types';
import { AiUsage } from '../models/AiUsage.model';

const isGeminiConfigured = (): boolean => Boolean(env.gemini.apiKey);

async function logUsage(userId: string, action: string, provider: 'gemini' | 'mock', inputLength: number) {
  try {
    await AiUsage.create({ user: userId, action, provider, inputLength });
  } catch (error) {
    logger.warn('Failed to log AI usage', { error });
  }
}

/**
 * Mock fallbacks used when GEMINI_API_KEY is not configured, so the whole app
 * remains runnable/demoable without a paid API key. Clearly labeled — never
 * pretends to be real AI output.
 */
const mock = {
  grammar: (text: string) => ({
    corrected: text,
    changesSummary: 'Gemini API key not configured — showing original text unchanged (mock mode).',
    hasChanges: false,
  }),
  improve: (text: string) => ({
    improved: text,
    notes: 'Gemini API key not configured — returning original text (mock mode).',
  }),
  tone: (text: string, tone: ToneStyle) => ({
    rewritten: text,
    tone,
  }),
  summarize: (text: string) => ({
    summary: text.length > 140 ? `${text.slice(0, 140)}...` : text,
  }),
  explain: (text: string) => ({
    explanation: `Mock mode (no Gemini key configured): "${text}" would normally receive an AI-generated explanation here.`,
    keyPhrases: [] as string[],
  }),
  paraphrase: (text: string) => ({
    paraphrases: [text, text, text],
  }),
  vocabulary: (word: string) => ({
    word,
    partOfSpeech: 'unknown',
    definition: 'Gemini API key not configured — vocabulary lookups require a real AI provider.',
    examples: [] as string[],
    synonyms: [] as string[],
  }),
  emailRewrite: (text: string) => ({
    subject: 'Draft',
    body: text,
  }),
  suggestions: (text: string) => ({
    suggestions: [{ text, reason: 'Gemini API key not configured (mock mode).' }],
  }),
  learningMode: () => ({
    breakdown: [] as Array<{ phrase: string; meaning: string; note: string }>,
    grammarNotes: ['Gemini API key not configured — learning notes require a real AI provider.'],
  }),
};

export const aiService = {
  async grammarCorrect(userId: string, text: string) {
    const result = isGeminiConfigured()
      ? await geminiProvider.generate<{ corrected: string; changesSummary: string; hasChanges: boolean }>(
          prompts.grammar(text),
        )
      : mock.grammar(text);
    await logUsage(userId, 'grammar', isGeminiConfigured() ? 'gemini' : 'mock', text.length);
    return result;
  },

  async improveSentence(userId: string, text: string) {
    const result = isGeminiConfigured()
      ? await geminiProvider.generate<{ improved: string; notes: string }>(prompts.improve(text))
      : mock.improve(text);
    await logUsage(userId, 'improve', isGeminiConfigured() ? 'gemini' : 'mock', text.length);
    return result;
  },

  async convertTone(userId: string, text: string, tone: ToneStyle) {
    const result = isGeminiConfigured()
      ? await geminiProvider.generate<{ rewritten: string; tone: ToneStyle }>(prompts.tone(text, tone))
      : mock.tone(text, tone);
    await logUsage(userId, 'tone', isGeminiConfigured() ? 'gemini' : 'mock', text.length);
    return result;
  },

  async summarize(userId: string, text: string) {
    const result = isGeminiConfigured()
      ? await geminiProvider.generate<{ summary: string }>(prompts.summarize(text))
      : mock.summarize(text);
    await logUsage(userId, 'summarize', isGeminiConfigured() ? 'gemini' : 'mock', text.length);
    return result;
  },

  async explain(userId: string, text: string, context?: string) {
    const result = isGeminiConfigured()
      ? await geminiProvider.generate<{ explanation: string; keyPhrases: string[] }>(
          prompts.explain(text, context),
        )
      : mock.explain(text);
    await logUsage(userId, 'explain', isGeminiConfigured() ? 'gemini' : 'mock', text.length);
    return result;
  },

  async paraphrase(userId: string, text: string) {
    const result = isGeminiConfigured()
      ? await geminiProvider.generate<{ paraphrases: string[] }>(prompts.paraphrase(text))
      : mock.paraphrase(text);
    await logUsage(userId, 'paraphrase', isGeminiConfigured() ? 'gemini' : 'mock', text.length);
    return result;
  },

  async vocabulary(userId: string, word: string, language: string) {
    const result = isGeminiConfigured()
      ? await geminiProvider.generate<{
          word: string;
          partOfSpeech: string;
          definition: string;
          examples: string[];
          synonyms: string[];
        }>(prompts.vocabulary(word, language))
      : mock.vocabulary(word);
    await logUsage(userId, 'vocabulary', isGeminiConfigured() ? 'gemini' : 'mock', word.length);
    return result;
  },

  async emailRewrite(userId: string, text: string, tone: ToneStyle) {
    const result = isGeminiConfigured()
      ? await geminiProvider.generate<{ subject: string; body: string }>(
          prompts.emailRewrite(text, tone),
        )
      : mock.emailRewrite(text);
    await logUsage(userId, 'email_rewrite', isGeminiConfigured() ? 'gemini' : 'mock', text.length);
    return result;
  },

  async suggestions(userId: string, text: string) {
    const result = isGeminiConfigured()
      ? await geminiProvider.generate<{ suggestions: Array<{ text: string; reason: string }> }>(
          prompts.suggestions(text),
        )
      : mock.suggestions(text);
    await logUsage(userId, 'suggestions', isGeminiConfigured() ? 'gemini' : 'mock', text.length);
    return result;
  },

  async learningMode(
    userId: string,
    sourceText: string,
    translatedText: string,
    sourceLang: string,
    targetLang: string,
  ) {
    const result = isGeminiConfigured()
      ? await geminiProvider.generate<{
          breakdown: Array<{ phrase: string; meaning: string; note: string }>;
          grammarNotes: string[];
        }>(prompts.learningMode(sourceText, translatedText, sourceLang, targetLang))
      : mock.learningMode();
    await logUsage(userId, 'learning_mode', isGeminiConfigured() ? 'gemini' : 'mock', sourceText.length);
    return result;
  },
};
