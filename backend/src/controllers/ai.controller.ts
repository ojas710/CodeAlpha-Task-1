import { Request, Response } from 'express';
import { catchAsync } from '../utils/catchAsync';
import { ApiResponse } from '../utils/ApiResponse';
import { aiService } from '../services/ai.service';
import { SYSTEM_USER_ID } from '../utils/systemUser';

export const grammarCorrect = catchAsync(async (req: Request, res: Response) => {
  const result = await aiService.grammarCorrect(SYSTEM_USER_ID.toString(), req.body.text);
  res.status(200).json(new ApiResponse(200, 'Grammar check complete', result));
});

export const improveSentence = catchAsync(async (req: Request, res: Response) => {
  const result = await aiService.improveSentence(SYSTEM_USER_ID.toString(), req.body.text);
  res.status(200).json(new ApiResponse(200, 'Sentence improved', result));
});

export const convertTone = catchAsync(async (req: Request, res: Response) => {
  const { text, tone } = req.body;
  const result = await aiService.convertTone(SYSTEM_USER_ID.toString(), text, tone);
  res.status(200).json(new ApiResponse(200, 'Tone converted', result));
});

export const summarize = catchAsync(async (req: Request, res: Response) => {
  const result = await aiService.summarize(SYSTEM_USER_ID.toString(), req.body.text);
  res.status(200).json(new ApiResponse(200, 'Summary generated', result));
});

export const explain = catchAsync(async (req: Request, res: Response) => {
  const { text, context } = req.body;
  const result = await aiService.explain(SYSTEM_USER_ID.toString(), text, context);
  res.status(200).json(new ApiResponse(200, 'Explanation generated', result));
});

export const paraphrase = catchAsync(async (req: Request, res: Response) => {
  const result = await aiService.paraphrase(SYSTEM_USER_ID.toString(), req.body.text);
  res.status(200).json(new ApiResponse(200, 'Paraphrases generated', result));
});

export const vocabulary = catchAsync(async (req: Request, res: Response) => {
  const { word, language } = req.body;
  const result = await aiService.vocabulary(SYSTEM_USER_ID.toString(), word, language ?? 'English');
  res.status(200).json(new ApiResponse(200, 'Vocabulary explained', result));
});

export const emailRewrite = catchAsync(async (req: Request, res: Response) => {
  const { text, tone } = req.body;
  const result = await aiService.emailRewrite(SYSTEM_USER_ID.toString(), text, tone);
  res.status(200).json(new ApiResponse(200, 'Email rewritten', result));
});

export const suggestions = catchAsync(async (req: Request, res: Response) => {
  const result = await aiService.suggestions(SYSTEM_USER_ID.toString(), req.body.text);
  res.status(200).json(new ApiResponse(200, 'Suggestions generated', result));
});

export const learningMode = catchAsync(async (req: Request, res: Response) => {
  const { sourceText, translatedText, sourceLang, targetLang } = req.body;
  const result = await aiService.learningMode(
    SYSTEM_USER_ID.toString(),
    sourceText,
    translatedText,
    sourceLang,
    targetLang,
  );
  res.status(200).json(new ApiResponse(200, 'Learning breakdown generated', result));
});
