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

describe('Translation API', () => {
  it('should list supported languages without auth', async () => {
    const res = await request(app).get('/api/v1/translations/languages');
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body.data)).toBe(true);
    expect(res.body.data.length).toBeGreaterThan(50);
  });

  it('should translate text without requiring auth', async () => {
    const res = await request(app)
      .post('/api/v1/translations')
      .send({ text: 'Hello world', sourceLang: 'en', targetLang: 'es' });

    expect(res.status).toBe(201);
    expect(res.body.data.translation.translatedText).toContain('Hello world');
  });

  it('should reject identical source and target languages', async () => {
    const res = await request(app)
      .post('/api/v1/translations')
      .send({ text: 'Hello', sourceLang: 'en', targetLang: 'en' });
    expect(res.status).toBe(400);
  });

  it('should fetch translation history', async () => {
    const res = await request(app).get('/api/v1/translations/history');

    expect(res.status).toBe(200);
    expect(res.body.data.items.length).toBeGreaterThan(0);
    expect(res.body.data.pagination.total).toBeGreaterThan(0);
  });

  it('should toggle favorite on a translation', async () => {
    const history = await request(app).get('/api/v1/translations/history');

    const translationId = history.body.data.items[0]._id;

    const res = await request(app).patch(`/api/v1/translations/${translationId}/favorite`);

    expect(res.status).toBe(200);
    expect(res.body.data.translation.isFavorite).toBe(true);
  });

  it('should return analytics', async () => {
    const res = await request(app).get('/api/v1/translations/analytics');

    expect(res.status).toBe(200);
    expect(res.body.data.totalTranslations).toBeGreaterThan(0);
  });
});
