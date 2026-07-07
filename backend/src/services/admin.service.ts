import { Types } from 'mongoose';
import { User, IUser } from '../models/User.model';
import { Translation } from '../models/Translation.model';
import { AiUsage } from '../models/AiUsage.model';
import { AdminLog, AdminAction } from '../models/AdminLog.model';
import { ApiError } from '../utils/ApiError';

interface ListUsersQuery {
  page?: number;
  limit?: number;
  search?: string;
  status?: 'active' | 'banned';
  role?: 'user' | 'admin';
}

interface ListTranslationsQuery {
  page?: number;
  limit?: number;
  search?: string;
  userId?: string;
}

async function logAdminAction(
  adminId: string,
  action: AdminAction,
  targetUser?: string,
  meta?: Record<string, unknown>,
): Promise<void> {
  await AdminLog.create({ admin: adminId, action, targetUser, meta });
}

export const adminService = {
  async listUsers(query: ListUsersQuery) {
    const page = query.page ?? 1;
    const limit = Math.min(query.limit ?? 20, 100);
    const filter: Record<string, unknown> = {};

    if (query.search) {
      filter.$or = [
        { name: { $regex: query.search, $options: 'i' } },
        { email: { $regex: query.search, $options: 'i' } },
      ];
    }
    if (query.status === 'banned') filter.isBanned = true;
    if (query.status === 'active') filter.isBanned = false;
    if (query.role) filter.role = query.role;

    const [items, total] = await Promise.all([
      User.find(filter)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit),
      User.countDocuments(filter),
    ]);

    return {
      items,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    };
  },

  async getUser(userId: string): Promise<IUser> {
    const user = await User.findById(userId);
    if (!user) throw ApiError.notFound('User not found');
    return user;
  },

  async banUser(adminId: string, userId: string): Promise<IUser> {
    const user = await User.findById(userId);
    if (!user) throw ApiError.notFound('User not found');
    if (user.role === 'admin') throw ApiError.forbidden('Cannot ban an admin account');

    user.isBanned = true;
    await user.save();
    await logAdminAction(adminId, 'ban_user', userId);
    return user;
  },

  async unbanUser(adminId: string, userId: string): Promise<IUser> {
    const user = await User.findById(userId);
    if (!user) throw ApiError.notFound('User not found');

    user.isBanned = false;
    await user.save();
    await logAdminAction(adminId, 'unban_user', userId);
    return user;
  },

  async deleteUser(adminId: string, userId: string): Promise<void> {
    const user = await User.findById(userId);
    if (!user) throw ApiError.notFound('User not found');
    if (user.role === 'admin') throw ApiError.forbidden('Cannot delete an admin account');

    await Promise.all([
      User.findByIdAndDelete(userId),
      Translation.deleteMany({ user: userId }),
    ]);
    await logAdminAction(adminId, 'delete_user', userId);
  },

  async changeUserRole(adminId: string, userId: string, role: 'user' | 'admin'): Promise<IUser> {
    const user = await User.findById(userId);
    if (!user) throw ApiError.notFound('User not found');

    user.role = role;
    await user.save();
    await logAdminAction(adminId, 'change_user_role', userId, { role });
    return user;
  },

  async listTranslations(query: ListTranslationsQuery) {
    const page = query.page ?? 1;
    const limit = Math.min(query.limit ?? 20, 100);
    const filter: Record<string, unknown> = {};

    if (query.userId) filter.user = new Types.ObjectId(query.userId);
    if (query.search) {
      filter.$or = [
        { sourceText: { $regex: query.search, $options: 'i' } },
        { translatedText: { $regex: query.search, $options: 'i' } },
      ];
    }

    const [items, total] = await Promise.all([
      Translation.find(filter)
        .populate('user', 'name email')
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit),
      Translation.countDocuments(filter),
    ]);

    return {
      items,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    };
  },

  async deleteTranslation(adminId: string, translationId: string): Promise<void> {
    const result = await Translation.findByIdAndDelete(translationId);
    if (!result) throw ApiError.notFound('Translation not found');
    await logAdminAction(adminId, 'delete_translation', undefined, { translationId });
  },

  async getPlatformAnalytics() {
    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

    const [
      totalUsers,
      bannedUsers,
      newUsersThisWeek,
      totalTranslations,
      translationsThisWeek,
      signupTrend,
      translationTrend,
      topLanguages,
    ] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ isBanned: true }),
      User.countDocuments({ createdAt: { $gte: sevenDaysAgo } }),
      Translation.countDocuments(),
      Translation.countDocuments({ createdAt: { $gte: sevenDaysAgo } }),
      User.aggregate([
        { $match: { createdAt: { $gte: thirtyDaysAgo } } },
        {
          $group: {
            _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
            count: { $sum: 1 },
          },
        },
        { $sort: { _id: 1 } },
      ]),
      Translation.aggregate([
        { $match: { createdAt: { $gte: thirtyDaysAgo } } },
        {
          $group: {
            _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
            count: { $sum: 1 },
          },
        },
        { $sort: { _id: 1 } },
      ]),
      Translation.aggregate([
        { $group: { _id: '$targetLang', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 8 },
      ]),
    ]);

    return {
      totalUsers,
      bannedUsers,
      activeUsers: totalUsers - bannedUsers,
      newUsersThisWeek,
      totalTranslations,
      translationsThisWeek,
      signupTrend: signupTrend.map((d) => ({ date: d._id, count: d.count })),
      translationTrend: translationTrend.map((d) => ({ date: d._id, count: d.count })),
      topLanguages: topLanguages.map((l) => ({ language: l._id, count: l.count })),
    };
  },

  async getAiUsageStats() {
    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);

    const [byAction, byProvider, totalCalls, trend] = await Promise.all([
      AiUsage.aggregate([
        { $group: { _id: '$action', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
      ]),
      AiUsage.aggregate([{ $group: { _id: '$provider', count: { $sum: 1 } } }]),
      AiUsage.countDocuments(),
      AiUsage.aggregate([
        { $match: { createdAt: { $gte: thirtyDaysAgo } } },
        {
          $group: {
            _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
            count: { $sum: 1 },
          },
        },
        { $sort: { _id: 1 } },
      ]),
    ]);

    return {
      totalCalls,
      byAction: byAction.map((a) => ({ action: a._id, count: a.count })),
      byProvider: byProvider.map((p) => ({ provider: p._id, count: p.count })),
      trend: trend.map((t) => ({ date: t._id, count: t.count })),
    };
  },

  async listAdminLogs(page = 1, limit = 50) {
    const [items, total] = await Promise.all([
      AdminLog.find()
        .populate('admin', 'name email')
        .populate('targetUser', 'name email')
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit),
      AdminLog.countDocuments(),
    ]);

    return { items, pagination: { page, limit, total, totalPages: Math.ceil(total / limit) } };
  },

  async exportUsersCsv(adminId: string): Promise<string> {
    const users = await User.find().sort({ createdAt: -1 });
    const header = 'Name,Email,Role,Banned,Created At';
    const rows = users.map((u) =>
      [
        u.name,
        u.email,
        u.role,
        u.isBanned ? 'Yes' : 'No',
        u.createdAt.toISOString(),
      ]
        .map((field) => `"${String(field).replace(/"/g, '""')}"`)
        .join(','),
    );
    await logAdminAction(adminId, 'export_report', undefined, { type: 'users', count: users.length });
    return [header, ...rows].join('\n');
  },

  async exportTranslationsCsv(adminId: string): Promise<string> {
    const translations = await Translation.find()
      .populate('user', 'email')
      .sort({ createdAt: -1 })
      .limit(5000);

    const header = 'User Email,Source Lang,Target Lang,Provider,Favorite,Created At';
    const rows = translations.map((t) => {
      const userEmail = (t.user as unknown as { email?: string })?.email ?? 'unknown';
      const fields = [
        userEmail,
        t.sourceLang,
        t.targetLang,
        t.provider,
        t.isFavorite ? 'Yes' : 'No',
        t.createdAt.toISOString(),
      ];
      return fields.map((field) => `"${String(field).replace(/"/g, '""')}"`).join(',');
    });

    await logAdminAction(adminId, 'export_report', undefined, {
      type: 'translations',
      count: translations.length,
    });
    return [header, ...rows].join('\n');
  },
};
