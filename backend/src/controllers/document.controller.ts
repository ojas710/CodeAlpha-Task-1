import { Request, Response } from 'express';
import { catchAsync } from '../utils/catchAsync';
import { ApiResponse } from '../utils/ApiResponse';
import { documentService } from '../services/document.service';
import { resolveProvider } from '../services/translation';

const MAX_CHUNK_SIZE = 4000;

function chunkText(text: string, maxSize = MAX_CHUNK_SIZE): string[] {
  const paragraphs = text.split(/\n{2,}/);
  const chunks: string[] = [];
  let current = '';

  for (const paragraph of paragraphs) {
    const candidate = current ? `${current}\n\n${paragraph}` : paragraph;
    if (candidate.length > maxSize && current) {
      chunks.push(current);
      current = paragraph;
    } else {
      current = candidate;
    }
  }
  if (current) chunks.push(current);

  return chunks.length > 0 ? chunks : [text];
}

export const translateDocument = catchAsync(async (req: Request, res: Response) => {
  const { targetLang, sourceLang, provider: providerName } = req.body;

  const originalText = await documentService.extractText(req.file!.buffer, req.file!.mimetype);
  const chunks = chunkText(originalText);
  const provider = resolveProvider(providerName);

  const translatedChunks: string[] = [];
  let detectedLang: string | undefined;

  for (const chunk of chunks) {
    // eslint-disable-next-line no-await-in-loop
    const result = await provider.translate({
      text: chunk,
      sourceLang: sourceLang ?? 'auto',
      targetLang,
    });
    translatedChunks.push(result.translatedText);
    detectedLang = detectedLang ?? result.detectedLang;
  }

  res.status(200).json(
    new ApiResponse(200, 'Document translated', {
      filename: req.file!.originalname,
      originalText,
      translatedText: translatedChunks.join('\n\n'),
      detectedLang,
      targetLang,
      provider: provider.name,
    }),
  );
});
