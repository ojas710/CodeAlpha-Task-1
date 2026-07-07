import { createWorker } from 'tesseract.js';
import { ApiError } from '../utils/ApiError';
import { logger } from '../utils/logger';

/**
 * Maps our supported language codes to Tesseract's OCR language codes where
 * they differ. Falls back to 'eng' for anything not explicitly listed —
 * Tesseract will still attempt Latin-script recognition reasonably well.
 */
const TESSERACT_LANG_MAP: Record<string, string> = {
  en: 'eng',
  es: 'spa',
  fr: 'fra',
  de: 'deu',
  it: 'ita',
  pt: 'por',
  ru: 'rus',
  zh: 'chi_sim',
  'zh-TW': 'chi_tra',
  ja: 'jpn',
  ko: 'kor',
  ar: 'ara',
  hi: 'hin',
};

function resolveTesseractLang(code?: string): string {
  if (!code || code === 'auto') return 'eng';
  return TESSERACT_LANG_MAP[code] ?? 'eng';
}

export const ocrService = {
  async extractText(buffer: Buffer, languageHint?: string): Promise<string> {
    const lang = resolveTesseractLang(languageHint);
    const worker = await createWorker(lang);

    try {
      const {
        data: { text },
      } = await worker.recognize(buffer);

      const trimmed = text.trim();
      if (!trimmed) {
        throw ApiError.badRequest('No readable text could be detected in this image');
      }
      return trimmed;
    } catch (error) {
      if (error instanceof ApiError) throw error;
      logger.error('OCR extraction failed', { error });
      throw ApiError.internal('Failed to extract text from image');
    } finally {
      await worker.terminate();
    }
  },
};
