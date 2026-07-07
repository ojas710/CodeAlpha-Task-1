import { api } from './api';
import { Translation, HistoryResponse, AnalyticsResponse } from '@/types/translation.types';
import { LanguageOption } from '@/constants/languages';

interface TranslateParams {
  text: string;
  sourceLang: string;
  targetLang: string;
}

interface HistoryParams {
  page?: number;
  limit?: number;
  favoritesOnly?: boolean;
  search?: string;
}

export const translationService = {
  async getLanguages(): Promise<LanguageOption[]> {
    const { data } = await api.get('/translations/languages');
    return data.data as LanguageOption[];
  },

  async translate(params: TranslateParams): Promise<Translation> {
    const { data } = await api.post('/translations', params);
    return data.data.translation as Translation;
  },

  async getHistory(params: HistoryParams = {}): Promise<HistoryResponse> {
    const { data } = await api.get('/translations/history', { params });
    return data.data as HistoryResponse;
  },

  async toggleFavorite(id: string): Promise<Translation> {
    const { data } = await api.patch(`/translations/${id}/favorite`);
    return data.data.translation as Translation;
  },

  async deleteTranslation(id: string): Promise<void> {
    await api.delete(`/translations/${id}`);
  },

  async getAnalytics(): Promise<AnalyticsResponse> {
    const { data } = await api.get('/translations/analytics');
    return data.data as AnalyticsResponse;
  },
};
