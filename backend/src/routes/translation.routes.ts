import { Router } from 'express';
import * as translationController from '../controllers/translation.controller';
import { validate } from '../middleware/validate.middleware';
import { translateValidation, historyQueryValidation } from '../validations/translation.validation';

const router = Router();

router.get('/languages', translationController.getLanguages);

router.post('/', validate(translateValidation), translationController.translateText);
router.get('/history', validate(historyQueryValidation), translationController.getHistory);
router.patch('/:id/favorite', translationController.toggleFavorite);
router.delete('/:id', translationController.deleteTranslation);
router.get('/analytics', translationController.getAnalytics);

export default router;
