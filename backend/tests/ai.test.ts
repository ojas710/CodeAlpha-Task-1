import request from 'supertest';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { createApp } from '../src/app';
import { ensureSystemUser } from '../src/utils/systemUser';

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

describe('AI API (mock provider — no GEMINI_API_KEY in test env)', () => {
  it('should reject empty text', async () => {
    const res = await request(app)
      .post('/api/v1/ai/grammar')
      .send({ text: '' });
    expect(res.status).toBe(400);
  });

  it('should run grammar correction (mock fallback)', async () => {
    const res = await request(app)
      .post('/api/v1/ai/grammar')
      .send({ text: 'This are a test.' });
    expect(res.status).toBe(200);
    expect(res.body.data).toHaveProperty('corrected');
  });

  it('should reject invalid tone value', async () => {
    const res = await request(app)
      .post('/api/v1/ai/tone')
      .send({ text: 'Hello there', tone: 'sarcastic' });
    expect(res.status).toBe(400);
  });

  it('should convert tone (mock fallback)', async () => {
    const res = await request(app)
      .post('/api/v1/ai/tone')
      .send({ text: 'Hello there', tone: 'formal' });
    expect(res.status).toBe(200);
    expect(res.body.data).toHaveProperty('rewritten');
  });

  it('should summarize text (mock fallback)', async () => {
    const res = await request(app)
      .post('/api/v1/ai/summarize')
      .send({ text: 'A fairly long piece of text about nothing in particular.' });
    expect(res.status).toBe(200);
    expect(res.body.data).toHaveProperty('summary');
  });

  it('should generate paraphrases (mock fallback)', async () => {
    const res = await request(app)
      .post('/api/v1/ai/paraphrase')
      .send({ text: 'The weather is nice today.' });
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body.data.paraphrases)).toBe(true);
  });

  it('should explain vocabulary (mock fallback)', async () => {
    const res = await request(app)
      .post('/api/v1/ai/vocabulary')
      .send({ word: 'ubiquitous' });
    expect(res.status).toBe(200);
    expect(res.body.data.word).toBe('ubiquitous');
  });

  it('should rewrite as an email (mock fallback)', async () => {
    const res = await request(app)
      .post('/api/v1/ai/email-rewrite')
      .send({ text: 'need the report by friday', tone: 'professional' });
    expect(res.status).toBe(200);
    expect(res.body.data).toHaveProperty('subject');
    expect(res.body.data).toHaveProperty('body');
  });

  it('should generate a learning-mode breakdown (mock fallback)', async () => {
    const res = await request(app)
      .post('/api/v1/ai/learning-mode')
      .send({
        sourceText: 'Good morning',
        translatedText: 'Buenos días',
        sourceLang: 'en',
        targetLang: 'es',
      });
    expect(res.status).toBe(200);
    expect(res.body.data).toHaveProperty('grammarNotes');
  });
});
