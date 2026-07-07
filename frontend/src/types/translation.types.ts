export interface Translation {
  _id: string;
  user: string;
  sourceText: string;
  translatedText: string;
  sourceLang: string;
  targetLang: string;
  detectedLang?: string;
  provider: 'google' | 'microsoft';
  isFavorite: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface HistoryResponse {
  items: Translation[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface AnalyticsResponse {
  totalTranslations: number;
  favoritesCount: number;
  weeklyCount: number;
  languagesUsedCount: number;
  topLanguages: Array<{ language: string; count: number }>;
  dailyActivity: Array<{ date: string; count: number }>;
}
