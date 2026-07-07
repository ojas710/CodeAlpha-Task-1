import { body } from 'express-validator';

const textField = body('text')
  .trim()
  .notEmpty()
  .withMessage('Text is required')
  .isLength({ max: 3000 })
  .withMessage('Text must be under 3000 characters');

export const grammarValidation = [textField];
export const improveValidation = [textField];

export const toneValidation = [
  textField,
  body('tone')
    .isIn(['formal', 'casual', 'professional'])
    .withMessage('Tone must be formal, casual, or professional'),
];

export const summarizeValidation = [textField];

export const explainValidation = [
  textField,
  body('context').optional().isString().trim().isLength({ max: 500 }),
];

export const paraphraseValidation = [textField];

export const vocabularyValidation = [
  body('word').trim().notEmpty().withMessage('Word is required').isLength({ max: 200 }),
  body('language').optional().isString().trim(),
];

export const emailRewriteValidation = [
  textField,
  body('tone')
    .isIn(['formal', 'casual', 'professional'])
    .withMessage('Tone must be formal, casual, or professional'),
];

export const suggestionsValidation = [textField];

export const learningModeValidation = [
  body('sourceText').trim().notEmpty().withMessage('Source text is required'),
  body('translatedText').trim().notEmpty().withMessage('Translated text is required'),
  body('sourceLang').trim().notEmpty().withMessage('Source language is required'),
  body('targetLang').trim().notEmpty().withMessage('Target language is required'),
];
