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

describe('Document Translation API', () => {
  it('should reject requests without a file', async () => {
    const res = await request(app)
      .post('/api/v1/documents/translate')
      .field('targetLang', 'es');
    expect(res.status).toBe(400);
  });

  it('should translate a plain text file without requiring auth', async () => {
    const res = await request(app)
      .post('/api/v1/documents/translate')
      .attach('file', Buffer.from('Hello world, this is a test document.'), {
        filename: 'test.txt',
        contentType: 'text/plain',
      })
      .field('targetLang', 'es');

    expect(res.status).toBe(200);
    expect(res.body.data).toHaveProperty('translatedText');
    expect(res.body.data.filename).toBe('test.txt');
  });

  it('should reject unsupported file types', async () => {
    const res = await request(app)
      .post('/api/v1/documents/translate')
      .attach('file', Buffer.from('fake exe content'), {
        filename: 'malware.exe',
        contentType: 'application/x-msdownload',
      })
      .field('targetLang', 'es');

    expect(res.status).toBe(400);
  });

  it('should reject invalid target language', async () => {
    const res = await request(app)
      .post('/api/v1/documents/translate')
      .attach('file', Buffer.from('Hello world'), { filename: 'test.txt', contentType: 'text/plain' })
      .field('targetLang', 'not-a-real-language');

    expect(res.status).toBe(400);
  });
});
