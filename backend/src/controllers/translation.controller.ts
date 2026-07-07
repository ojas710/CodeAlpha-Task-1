import { Request, Response } from 'express';
import { translationService } from '../services/translation.service';
import { catchAsync } from '../utils/catchAsync';
import { ApiResponse } from '../utils/ApiResponse';
import { SUPPORTED_LANGUAGES } from '../utils/languages';
import { SYSTEM_USER_ID } from '../utils/systemUser';

export const getLanguages = catchAsync(async (_req: Request, res: Response) => {
  res.status(200).json(new ApiResponse(200, 'Supported languages fetched', SUPPORTED_LANGUAGES));
});

export const translateText = catchAsync(async (req: Request, res: Response) => {
  const { text, sourceLang, targetLang, provider } = req.body;

  const translation = await translationService.translate({
    userId: SYSTEM_USER_ID.toString(),
    text,
    sourceLang,
    targetLang,
    provider,
  });

  res.status(201).json(new ApiResponse(201, 'Translation successful', { translation }));
});

export const getHistory = catchAsync(async (req: Request, res: Response) => {
  const { page, limit, favoritesOnly, search } = req.query as unknown as {
    page?: number;
    limit?: number;
    favoritesOnly?: boolean;
    search?: string;
  };

  const result = await translationService.getHistory(SYSTEM_USER_ID.toString(), {
    page,
    limit,
    favoritesOnly,
    search,
  });

  res.status(200).json(new ApiResponse(200, 'History fetched', result));
});

export const toggleFavorite = catchAsync(async (req: Request, res: Response) => {
  const translation = await translationService.toggleFavorite(SYSTEM_USER_ID.toString(), req.params.id);
  res.status(200).json(new ApiResponse(200, 'Favorite toggled', { translation }));
});

export const deleteTranslation = catchAsync(async (req: Request, res: Response) => {
  await translationService.deleteTranslation(SYSTEM_USER_ID.toString(), req.params.id);
  res.status(200).json(new ApiResponse(200, 'Translation deleted'));
});

export const getAnalytics = catchAsync(async (_req: Request, res: Response) => {
  const analytics = await translationService.getAnalytics(SYSTEM_USER_ID.toString());
  res.status(200).json(new ApiResponse(200, 'Analytics fetched', analytics));
});
