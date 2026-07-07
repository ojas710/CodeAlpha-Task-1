import { Request, Response } from 'express';
import { catchAsync } from '../utils/catchAsync';
import { ApiResponse } from '../utils/ApiResponse';
import { adminService } from '../services/admin.service';
import { SYSTEM_USER_ID } from '../utils/systemUser';

export const listUsers = catchAsync(async (req: Request, res: Response) => {
  const { page, limit, search, status, role } = req.query as unknown as {
    page?: number;
    limit?: number;
    search?: string;
    status?: 'active' | 'banned';
    role?: 'user' | 'admin';
  };
  const result = await adminService.listUsers({ page, limit, search, status, role });
  res.status(200).json(new ApiResponse(200, 'Users fetched', result));
});

export const getUser = catchAsync(async (req: Request, res: Response) => {
  const user = await adminService.getUser(req.params.id);
  res.status(200).json(new ApiResponse(200, 'User fetched', { user }));
});

export const banUser = catchAsync(async (req: Request, res: Response) => {
  const user = await adminService.banUser(SYSTEM_USER_ID.toString(), req.params.id);
  res.status(200).json(new ApiResponse(200, 'User banned', { user }));
});

export const unbanUser = catchAsync(async (req: Request, res: Response) => {
  const user = await adminService.unbanUser(SYSTEM_USER_ID.toString(), req.params.id);
  res.status(200).json(new ApiResponse(200, 'User unbanned', { user }));
});

export const deleteUser = catchAsync(async (req: Request, res: Response) => {
  await adminService.deleteUser(SYSTEM_USER_ID.toString(), req.params.id);
  res.status(200).json(new ApiResponse(200, 'User deleted'));
});

export const changeUserRole = catchAsync(async (req: Request, res: Response) => {
  const user = await adminService.changeUserRole(SYSTEM_USER_ID.toString(), req.params.id, req.body.role);
  res.status(200).json(new ApiResponse(200, 'User role updated', { user }));
});

export const listTranslations = catchAsync(async (req: Request, res: Response) => {
  const { page, limit, search, userId } = req.query as unknown as {
    page?: number;
    limit?: number;
    search?: string;
    userId?: string;
  };
  const result = await adminService.listTranslations({ page, limit, search, userId });
  res.status(200).json(new ApiResponse(200, 'Translations fetched', result));
});

export const deleteTranslation = catchAsync(async (req: Request, res: Response) => {
  await adminService.deleteTranslation(SYSTEM_USER_ID.toString(), req.params.id);
  res.status(200).json(new ApiResponse(200, 'Translation deleted'));
});

export const getPlatformAnalytics = catchAsync(async (_req: Request, res: Response) => {
  const analytics = await adminService.getPlatformAnalytics();
  res.status(200).json(new ApiResponse(200, 'Platform analytics fetched', analytics));
});

export const getAiUsageStats = catchAsync(async (_req: Request, res: Response) => {
  const stats = await adminService.getAiUsageStats();
  res.status(200).json(new ApiResponse(200, 'AI usage stats fetched', stats));
});

export const listAdminLogs = catchAsync(async (req: Request, res: Response) => {
  const { page, limit } = req.query as unknown as { page?: number; limit?: number };
  const result = await adminService.listAdminLogs(page, limit);
  res.status(200).json(new ApiResponse(200, 'Admin logs fetched', result));
});

export const exportUsers = catchAsync(async (_req: Request, res: Response) => {
  const csv = await adminService.exportUsersCsv(SYSTEM_USER_ID.toString());
  res.setHeader('Content-Type', 'text/csv');
  res.setHeader('Content-Disposition', 'attachment; filename="users-report.csv"');
  res.status(200).send(csv);
});

export const exportTranslations = catchAsync(async (_req: Request, res: Response) => {
  const csv = await adminService.exportTranslationsCsv(SYSTEM_USER_ID.toString());
  res.setHeader('Content-Type', 'text/csv');
  res.setHeader('Content-Disposition', 'attachment; filename="translations-report.csv"');
  res.status(200).send(csv);
});
