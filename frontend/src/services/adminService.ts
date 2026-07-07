import { api } from './api';
import {
  AdminUser,
  AdminTranslation,
  PaginatedResponse,
  PlatformAnalytics,
  AiUsageStats,
  AdminLog,
} from '@/types/admin.types';

interface ListUsersParams {
  page?: number;
  limit?: number;
  search?: string;
  status?: 'active' | 'banned';
  role?: 'user' | 'admin';
}

interface ListTranslationsParams {
  page?: number;
  limit?: number;
  search?: string;
  userId?: string;
}

export const adminService = {
  async listUsers(params: ListUsersParams = {}): Promise<PaginatedResponse<AdminUser>> {
    const { data } = await api.get('/admin/users', { params });
    return data.data;
  },

  async banUser(id: string): Promise<AdminUser> {
    const { data } = await api.patch(`/admin/users/${id}/ban`);
    return data.data.user;
  },

  async unbanUser(id: string): Promise<AdminUser> {
    const { data } = await api.patch(`/admin/users/${id}/unban`);
    return data.data.user;
  },

  async changeUserRole(id: string, role: 'user' | 'admin'): Promise<AdminUser> {
    const { data } = await api.patch(`/admin/users/${id}/role`, { role });
    return data.data.user;
  },

  async deleteUser(id: string): Promise<void> {
    await api.delete(`/admin/users/${id}`);
  },

  async listTranslations(
    params: ListTranslationsParams = {},
  ): Promise<PaginatedResponse<AdminTranslation>> {
    const { data } = await api.get('/admin/translations', { params });
    return data.data;
  },

  async deleteTranslation(id: string): Promise<void> {
    await api.delete(`/admin/translations/${id}`);
  },

  async getPlatformAnalytics(): Promise<PlatformAnalytics> {
    const { data } = await api.get('/admin/analytics');
    return data.data;
  },

  async getAiUsageStats(): Promise<AiUsageStats> {
    const { data } = await api.get('/admin/ai-usage');
    return data.data;
  },

  async listLogs(page = 1, limit = 50): Promise<PaginatedResponse<AdminLog>> {
    const { data } = await api.get('/admin/logs', { params: { page, limit } });
    return data.data;
  },

  async exportUsersCsv(): Promise<Blob> {
    const { data } = await api.get('/admin/users/export', { responseType: 'blob' });
    return data;
  },

  async exportTranslationsCsv(): Promise<Blob> {
    const { data } = await api.get('/admin/translations/export', { responseType: 'blob' });
    return data;
  },
};

export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
