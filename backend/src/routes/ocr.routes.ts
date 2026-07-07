import { Router } from 'express';
import { translateImage } from '../controllers/ocr.controller';
import { uploadImage } from '../middleware/upload.middleware';
import { validate } from '../middleware/validate.middleware';
import { ocrTranslateValidation } from '../validations/ocr.validation';
import { aiLimiter } from '../middleware/rateLimiter.middleware';

const router = Router();

router.post(
  '/translate',
  aiLimiter,
  uploadImage,
  validate(ocrTranslateValidation),
  translateImage,
);

export default router;
