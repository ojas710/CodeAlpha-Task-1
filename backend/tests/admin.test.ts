import request from 'supertest';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { createApp } from '../src/app';
import { User } from '../src/models/User.model';
import { Translation } from '../src/models/Translation.model';
import { ensureSystemUser } from '../src/utils/systemUser';

const app = createApp();
let mongoServer: MongoMemoryServer;
let regularUserId: string;
let translationId: string;

beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();
  await mongoose.connect(mongoServer.getUri());
  await ensureSystemUser();

  const admin = await User.create({
    name: 'Admin User',
    email: 'admin@example.com',
    role: 'admin',
  });

  const regularUser = await User.create({
    name: 'Regular User',
    email: 'regular@example.com',
  });
  regularUserId = regularUser._id.toString();

  const translation = await Translation.create({
    user: regularUserId,
    sourceText: 'Hello',
    translatedText: '[Spanish] Hello',
    sourceLang: 'en',
    targetLang: 'es',
    provider: 'google',
  });
  translationId = translation._id.toString();

  void admin;
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongoServer.stop();
});

describe('Admin API (publicly accessible — no login required)', () => {
  it('should list users without requiring auth', async () => {
    const res = await request(app).get('/api/v1/admin/users');
    expect(res.status).toBe(200);
    expect(res.body.data.items.length).toBeGreaterThanOrEqual(2);
  });

  it('should filter users by search', async () => {
    const res = await request(app).get('/api/v1/admin/users?search=regular');
    expect(res.status).toBe(200);
    expect(res.body.data.items.length).toBe(1);
  });

  it('should ban a user', async () => {
    const res = await request(app).patch(`/api/v1/admin/users/${regularUserId}/ban`);
    expect(res.status).toBe(200);
    expect(res.body.data.user.isBanned).toBe(true);
  });

  it('should unban a user', async () => {
    const res = await request(app).patch(`/api/v1/admin/users/${regularUserId}/unban`);
    expect(res.status).toBe(200);
    expect(res.body.data.user.isBanned).toBe(false);
  });

  it('should list translations', async () => {
    const res = await request(app).get('/api/v1/admin/translations');
    expect(res.status).toBe(200);
    expect(res.body.data.items.length).toBeGreaterThanOrEqual(1);
  });

  it('should delete a translation', async () => {
    const res = await request(app).delete(`/api/v1/admin/translations/${translationId}`);
    expect(res.status).toBe(200);
  });

  it('should fetch platform analytics', async () => {
    const res = await request(app).get('/api/v1/admin/analytics');
    expect(res.status).toBe(200);
    expect(res.body.data).toHaveProperty('totalUsers');
  });

  it('should fetch AI usage stats', async () => {
    const res = await request(app).get('/api/v1/admin/ai-usage');
    expect(res.status).toBe(200);
    expect(res.body.data).toHaveProperty('totalCalls');
  });

  it('should fetch admin logs', async () => {
    const res = await request(app).get('/api/v1/admin/logs');
    expect(res.status).toBe(200);
    expect(res.body.data.items.length).toBeGreaterThan(0);
  });

  it('should export users as CSV', async () => {
    const res = await request(app).get('/api/v1/admin/users/export');
    expect(res.status).toBe(200);
    expect(res.headers['content-type']).toContain('text/csv');
    expect(res.text).toContain('Name,Email,Role');
  });

  it('should prevent deleting an admin account', async () => {
    const admin = await User.findOne({ email: 'admin@example.com' });
    const res = await request(app).delete(`/api/v1/admin/users/${admin!._id}`);
    expect(res.status).toBe(403);
  });
});
