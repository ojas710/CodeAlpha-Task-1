import request from 'supertest';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { createApp } from '../src/app';
import { ensureSystemUser } from '../src/utils/systemUser';

jest.mock('../src/services/ocr.service', () => ({
  ocrService: {
    extractText: jest.fn().mockResolvedValue('Hello world'),
  },
}));

const app = createApp();
let mongoServer: MongoMemoryServer;

beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();
  await mongoose.connect(mongoServer.getUri());
  await ensureSystemUser();
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongoServer.stop();
});

describe('OCR API (ocrService mocked to avoid Tesseract downloads in CI)', () => {
  it('should reject requests without an image', async () => {
    const res = await request(app)
      .post('/api/v1/ocr/translate')
      .field('targetLang', 'es');
    expect(res.status).toBe(400);
  });

  it('should reject missing targetLang', async () => {
    const res = await request(app)
      .post('/api/v1/ocr/translate')
      .attach('image', Buffer.from('fake-image-bytes'), { filename: 'test.png', contentType: 'image/png' });
    expect(res.status).toBe(400);
  });

  it('should extract text and translate the image without requiring auth (mocked OCR)', async () => {
    const res = await request(app)
      .post('/api/v1/ocr/translate')
      .field('targetLang', 'es')
      .attach('image', Buffer.from('fake-image-bytes'), { filename: 'test.png', contentType: 'image/png' });

    expect(res.status).toBe(200);
    expect(res.body.data.extractedText).toBe('Hello world');
    expect(res.body.data).toHaveProperty('translatedText');
  });
});
