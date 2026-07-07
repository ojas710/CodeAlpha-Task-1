import multer from 'multer';
import { NextFunction, Request, Response } from 'express';
import { ApiError } from '../utils/ApiError';

const ALLOWED_MIME_TYPES = new Set([
  'application/pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document', // .docx
  'text/plain',
]);

const ALLOWED_IMAGE_MIME_TYPES = new Set(['image/png', 'image/jpeg', 'image/webp']);

const storage = multer.memoryStorage();

const documentUpload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB
  fileFilter: (_req, file, cb) => {
    if (!ALLOWED_MIME_TYPES.has(file.mimetype)) {
      cb(new Error('Only PDF, DOCX, and plain text files are supported'));
      return;
    }
    cb(null, true);
  },
}).single('file');

const imageUpload = multer({
  storage,
  limits: { fileSize: 8 * 1024 * 1024 }, // 8MB
  fileFilter: (_req, file, cb) => {
    if (!ALLOWED_IMAGE_MIME_TYPES.has(file.mimetype)) {
      cb(new Error('Only PNG, JPEG, and WEBP images are supported'));
      return;
    }
    cb(null, true);
  },
}).single('image');

export function uploadDocument(req: Request, res: Response, next: NextFunction): void {
  documentUpload(req, res, (error: unknown) => {
    if (error) {
      next(ApiError.badRequest(error instanceof Error ? error.message : 'File upload failed'));
      return;
    }
    if (!req.file) {
      next(ApiError.badRequest('No file uploaded'));
      return;
    }
    next();
  });
}

export function uploadImage(req: Request, res: Response, next: NextFunction): void {
  imageUpload(req, res, (error: unknown) => {
    if (error) {
      next(ApiError.badRequest(error instanceof Error ? error.message : 'Image upload failed'));
      return;
    }
    if (!req.file) {
      next(ApiError.badRequest('No image uploaded'));
      return;
    }
    next();
  });
}

