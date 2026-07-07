import { Types } from 'mongoose';
import { Translation, ITranslation } from '../models/Translation.model';
import { resolveProvider } from './translation';
import { ApiError } from '../utils/ApiError';

interface TranslateInput {
  userId: string;
  text: string;
  sourceLang: string;
  targetLang: string;
  provider?: string;
}

interface HistoryQuery {
  page?: number;
  limit?: number;
  favoritesOnly?: boolean;
  search?: string;
}

export const translationService = {
  async translate(input: TranslateInput): Promise<ITranslation> {
    const { userId, text, sourceLang, targetLang, provider } = input;

    if (sourceLang !== 'auto' && sourceLang === targetLang) {
      throw ApiError.badRequest('Source and target languages must be different');
    }

    const activeProvider = resolveProvider(provider);
    const result = await activeProvider.translate({ text, sourceLang, targetLang });

    const translation = await Translation.create({
      user: userId,
      sourceText: text,
      translatedText: result.translatedText,
      sourceLang,
      targetLang,
      detectedLang: result.detectedLang,
      provider: activeProvider.name === 'mock' ? 'google' : activeProvider.name,
    });

    return translation;
  },

  async getHistory(userId: string, query: HistoryQuery) {
    const page = query.page ?? 1;
    const limit = Math.min(query.limit ?? 20, 100);
    const filter: Record<string, unknown> = { user: new Types.ObjectId(userId) };

    if (query.favoritesOnly) filter.isFavorite = true;
    if (query.search) {
      filter.$or = [
        { sourceText: { $regex: query.search, $options: 'i' } },
        { translatedText: { $regex: query.search, $options: 'i' } },
      ];
    }

    const [items, total] = await Promise.all([
      Translation.find(filter)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit),
      Translation.countDocuments(filter),
    ]);

    return {
      items,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  },

  async toggleFavorite(userId: string, translationId: string): Promise<ITranslation> {
    const translation = await Translation.findOne({ _id: translationId, user: userId });
    if (!translation) throw ApiError.notFound('Translation not found');

    translation.isFavorite = !translation.isFavorite;
    await translation.save();
    return translation;
  },

  async deleteTranslation(userId: string, translationId: string): Promise<void> {
    const result = await Translation.findOneAndDelete({ _id: translationId, user: userId });
    if (!result) throw ApiError.notFound('Translation not found');
  },

  async getAnalytics(userId: string) {
    const userObjectId = new Types.ObjectId(userId);
    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

    const [totalCount, favoritesCount, weeklyCount, topLanguages, dailyActivity] =
      await Promise.all([
        Translation.countDocuments({ user: userObjectId }),
        Translation.countDocuments({ user: userObjectId, isFavorite: true }),
        Translation.countDocuments({ user: userObjectId, createdAt: { $gte: sevenDaysAgo } }),
        Translation.aggregate([
          { $match: { user: userObjectId } },
          { $group: { _id: '$targetLang', count: { $sum: 1 } } },
          { $sort: { count: -1 } },
          { $limit: 5 },
        ]),
        Translation.aggregate([
          { $match: { user: userObjectId, createdAt: { $gte: thirtyDaysAgo } } },
          {
            $group: {
              _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
              count: { $sum: 1 },
            },
          },
          { $sort: { _id: 1 } },
        ]),
      ]);

    const distinctLanguages = await Translation.distinct('targetLang', { user: userObjectId });

    return {
      totalTranslations: totalCount,
      favoritesCount,
      weeklyCount,
      languagesUsedCount: distinctLanguages.length,
      topLanguages: topLanguages.map((l) => ({ language: l._id, count: l.count })),
      dailyActivity: dailyActivity.map((d) => ({ date: d._id, count: d.count })),
    };
  },
};
