import { Request, Response } from 'express';
import { catchAsync } from '../utils/catchAsync';
import { ApiResponse } from '../utils/ApiResponse';
import { ocrService } from '../services/ocr.service';
import { resolveProvider } from '../services/translation';

export const translateImage = catchAsync(async (req: Request, res: Response) => {
  const { targetLang, sourceLang, provider: providerName } = req.body;

  const extractedText = await ocrService.extractText(req.file!.buffer, sourceLang);
  const provider = resolveProvider(providerName);

  const result = await provider.translate({
    text: extractedText,
    sourceLang: sourceLang ?? 'auto',
    targetLang,
  });

  res.status(200).json(
    new ApiResponse(200, 'Image translated', {
      extractedText,
      translatedText: result.translatedText,
      detectedLang: result.detectedLang,
      targetLang,
      provider: provider.name,
    }),
  );
});
