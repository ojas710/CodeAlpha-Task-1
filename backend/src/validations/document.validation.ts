import { body } from 'express-validator';
import { isSupportedLanguage } from '../utils/languages';

export const documentTranslateValidation = [
  body('targetLang')
    .notEmpty()
    .withMessage('Target language is required')
    .custom((value: string) => value !== 'auto' && isSupportedLanguage(value))
    .withMessage('Unsupported target language'),
  body('sourceLang')
    .optional()
    .custom((value: string) => isSupportedLanguage(value))
    .withMessage('Unsupported source language'),
];
