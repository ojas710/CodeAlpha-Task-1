import { body, query } from 'express-validator';
import { isSupportedLanguage } from '../utils/languages';

export const translateValidation = [
  body('text')
    .trim()
    .notEmpty()
    .withMessage('Text is required')
    .isLength({ max: 5000 })
    .withMessage('Text must be under 5000 characters'),
  body('sourceLang')
    .notEmpty()
    .withMessage('Source language is required')
    .custom((value) => isSupportedLanguage(value))
    .withMessage('Unsupported source language'),
  body('targetLang')
    .notEmpty()
    .withMessage('Target language is required')
    .custom((value) => isSupportedLanguage(value) && value !== 'auto')
    .withMessage('Unsupported target language'),
  body('provider').optional().isIn(['google', 'microsoft']),
];

export const historyQueryValidation = [
  query('page').optional().isInt({ min: 1 }).toInt(),
  query('limit').optional().isInt({ min: 1, max: 100 }).toInt(),
  query('favoritesOnly').optional().isBoolean().toBoolean(),
  query('search').optional().isString().trim(),
];
