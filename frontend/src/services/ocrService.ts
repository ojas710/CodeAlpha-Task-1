import { api } from './api';

export interface OcrTranslationResult {
  extractedText: string;
  translatedText: string;
  detectedLang?: string;
  targetLang: string;
  provider: string;
}

export const ocrService = {
  async translateImage(
    imageBlob: Blob,
    targetLang: string,
    sourceLang = 'auto',
    filename = 'capture.png',
  ): Promise<OcrTranslationResult> {
    const formData = new FormData();
    formData.append('image', imageBlob, filename);
    formData.append('targetLang', targetLang);
    formData.append('sourceLang', sourceLang);

    const { data } = await api.post('/ocr/translate', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
      timeout: 60000,
    });
    return data.data;
  },
};
