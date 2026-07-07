import { api } from './api';

export interface DocumentTranslationResult {
  filename: string;
  originalText: string;
  translatedText: string;
  detectedLang?: string;
  targetLang: string;
  provider: string;
}

export const documentService = {
  async translateDocument(
    file: File,
    targetLang: string,
    sourceLang = 'auto',
  ): Promise<DocumentTranslationResult> {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('targetLang', targetLang);
    formData.append('sourceLang', sourceLang);

    const { data } = await api.post('/documents/translate', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
      timeout: 60000,
    });
    return data.data;
  },
};
