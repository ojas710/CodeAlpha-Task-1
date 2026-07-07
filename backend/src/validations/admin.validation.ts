import { body, param, query } from 'express-validator';

export const listUsersValidation = [
  query('page').optional().isInt({ min: 1 }).toInt(),
  query('limit').optional().isInt({ min: 1, max: 100 }).toInt(),
  query('search').optional().isString().trim(),
  query('status').optional().isIn(['active', 'banned']),
  query('role').optional().isIn(['user', 'admin']),
];

export const userIdParamValidation = [param('id').isMongoId().withMessage('Invalid user id')];

export const changeRoleValidation = [
  param('id').isMongoId(),
  body('role').isIn(['user', 'admin']).withMessage('Role must be user or admin'),
];

export const listTranslationsValidation = [
  query('page').optional().isInt({ min: 1 }).toInt(),
  query('limit').optional().isInt({ min: 1, max: 100 }).toInt(),
  query('search').optional().isString().trim(),
  query('userId').optional().isMongoId(),
];

export const translationIdParamValidation = [
  param('id').isMongoId().withMessage('Invalid translation id'),
];
