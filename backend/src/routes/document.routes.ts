import { Router } from 'express';
import { translateDocument } from '../controllers/document.controller';
import { uploadDocument } from '../middleware/upload.middleware';
import { validate } from '../middleware/validate.middleware';
import { documentTranslateValidation } from '../validations/document.validation';
import { aiLimiter } from '../middleware/rateLimiter.middleware';

const router = Router();

router.post(
  '/translate',
  aiLimiter,
  uploadDocument,
  validate(documentTranslateValidation),
  translateDocument,
);

export default router;
