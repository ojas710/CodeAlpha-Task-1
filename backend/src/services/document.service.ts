import mammoth from 'mammoth';
// eslint-disable-next-line @typescript-eslint/no-var-requires
const pdfParse = require('pdf-parse');
import { ApiError } from '../utils/ApiError';

const MAX_EXTRACTED_CHARS = 20000;

export const documentService = {
  async extractText(buffer: Buffer, mimetype: string): Promise<string> {
    let text: string;

    switch (mimetype) {
      case 'application/pdf': {
        const result = await pdfParse(buffer);
        text = result.text;
        break;
      }
      case 'application/vnd.openxmlformats-officedocument.wordprocessingml.document': {
        const result = await mammoth.extractRawText({ buffer });
        text = result.value;
        break;
      }
      case 'text/plain': {
        text = buffer.toString('utf-8');
        break;
      }
      default:
        throw ApiError.badRequest('Unsupported document type');
    }

    const trimmed = text.trim();
    if (!trimmed) {
      throw ApiError.badRequest('No readable text could be extracted from this document');
    }

    return trimmed.length > MAX_EXTRACTED_CHARS ? trimmed.slice(0, MAX_EXTRACTED_CHARS) : trimmed;
  },
};
