import { Router } from 'express';
import * as adminController from '../controllers/admin.controller';
import { validate } from '../middleware/validate.middleware';
import {
  listUsersValidation,
  userIdParamValidation,
  changeRoleValidation,
  listTranslationsValidation,
  translationIdParamValidation,
} from '../validations/admin.validation';

const router = Router();

router.get('/users', validate(listUsersValidation), adminController.listUsers);
router.get('/users/export', adminController.exportUsers);
router.get('/users/:id', validate(userIdParamValidation), adminController.getUser);
router.patch('/users/:id/ban', validate(userIdParamValidation), adminController.banUser);
router.patch('/users/:id/unban', validate(userIdParamValidation), adminController.unbanUser);
router.patch('/users/:id/role', validate(changeRoleValidation), adminController.changeUserRole);
router.delete('/users/:id', validate(userIdParamValidation), adminController.deleteUser);

router.get('/translations', validate(listTranslationsValidation), adminController.listTranslations);
router.get('/translations/export', adminController.exportTranslations);
router.delete(
  '/translations/:id',
  validate(translationIdParamValidation),
  adminController.deleteTranslation,
);

router.get('/analytics', adminController.getPlatformAnalytics);
router.get('/ai-usage', adminController.getAiUsageStats);
router.get('/logs', adminController.listAdminLogs);

export default router;
