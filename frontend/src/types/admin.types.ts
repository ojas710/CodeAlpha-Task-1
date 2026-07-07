export interface AdminUser {
  _id: string;
  name: string;
  email: string;
  role: 'user' | 'admin';
  isBanned: boolean;
  createdAt: string;
}

export interface PaginatedResponse<T> {
  items: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface AdminTranslation {
  _id: string;
  user: { _id: string; name: string; email: string } | string;
  sourceText: string;
  translatedText: string;
  sourceLang: string;
  targetLang: string;
  provider: 'google' | 'microsoft';
  isFavorite: boolean;
  createdAt: string;
}

export interface PlatformAnalytics {
  totalUsers: number;
  bannedUsers: number;
  activeUsers: number;
  newUsersThisWeek: number;
  totalTranslations: number;
  translationsThisWeek: number;
  signupTrend: Array<{ date: string; count: number }>;
  translationTrend: Array<{ date: string; count: number }>;
  topLanguages: Array<{ language: string; count: number }>;
}

export interface AiUsageStats {
  totalCalls: number;
  byAction: Array<{ action: string; count: number }>;
  byProvider: Array<{ provider: string; count: number }>;
  trend: Array<{ date: string; count: number }>;
}

export interface AdminLog {
  _id: string;
  admin: { _id: string; name: string; email: string } | string;
  action: string;
  targetUser?: { _id: string; name: string; email: string } | string;
  meta?: Record<string, unknown>;
  createdAt: string;
}
