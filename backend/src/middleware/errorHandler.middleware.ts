import { NextFunction, Request, Response } from 'express';
import { ApiError } from '../utils/ApiError';
import { logger } from '../utils/logger';
import { env } from '../config/env';

export function notFoundHandler(req: Request, _res: Response, next: NextFunction): void {
  next(ApiError.notFound(`Route ${req.originalUrl} not found`));
}

export function errorHandler(
  err: Error | ApiError,
  req: Request,
  res: Response,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  _next: NextFunction,
): void {
  let error = err;

  if (!(error instanceof ApiError)) {
    const statusCode = 500;
    error = new ApiError(statusCode, error.message || 'Internal Server Error', undefined, err.stack);
  }

  const apiError = error as ApiError;

  if (apiError.statusCode >= 500) {
    logger.error(`${req.method} ${req.originalUrl} - ${apiError.message}`, { stack: apiError.stack });
  } else {
    logger.warn(`${req.method} ${req.originalUrl} - ${apiError.message}`);
  }

  res.status(apiError.statusCode).json({
    success: false,
    message: apiError.message,
    errors: apiError.errors ?? undefined,
    stack: env.nodeEnv === 'development' ? apiError.stack : undefined,
  });
}
