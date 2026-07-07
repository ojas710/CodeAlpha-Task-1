import { Router } from 'express';
import * as aiController from '../controllers/ai.controller';
import { validate } from '../middleware/validate.middleware';
import { aiLimiter } from '../middleware/rateLimiter.middleware';
import {
  grammarValidation,
  improveValidation,
  toneValidation,
  summarizeValidation,
  explainValidation,
  paraphraseValidation,
  vocabularyValidation,
  emailRewriteValidation,
  suggestionsValidation,
  learningModeValidation,
} from '../validations/ai.validation';

const router = Router();

router.use(aiLimiter);

router.post('/grammar', validate(grammarValidation), aiController.grammarCorrect);
router.post('/improve', validate(improveValidation), aiController.improveSentence);
router.post('/tone', validate(toneValidation), aiController.convertTone);
router.post('/summarize', validate(summarizeValidation), aiController.summarize);
router.post('/explain', validate(explainValidation), aiController.explain);
router.post('/paraphrase', validate(paraphraseValidation), aiController.paraphrase);
router.post('/vocabulary', validate(vocabularyValidation), aiController.vocabulary);
router.post('/email-rewrite', validate(emailRewriteValidation), aiController.emailRewrite);
router.post('/suggestions', validate(suggestionsValidation), aiController.suggestions);
router.post('/learning-mode', validate(learningModeValidation), aiController.learningMode);

export default router;
