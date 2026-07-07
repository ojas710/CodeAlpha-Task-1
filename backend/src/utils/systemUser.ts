import { Types } from 'mongoose';
import { User } from '../models/User.model';
import { logger } from './logger';

/**
 * LinguaAI Pro no longer requires authentication. All translations, AI usage,
 * and admin actions are attributed to a single well-known "system" user so
 * that existing per-user features (history, favorites, analytics, admin
 * audit logs) keep working without requiring anyone to sign in.
 */
export const SYSTEM_USER_ID = new Types.ObjectId('000000000000000000000001');

export async function ensureSystemUser(): Promise<void> {
  const existing = await User.findById(SYSTEM_USER_ID);
  if (existing) return;

  await User.create({
    _id: SYSTEM_USER_ID,
    name: 'LinguaAI User',
    email: 'system@linguaai.local',
    role: 'admin',
  });

  logger.info('Created default system user for open (no-login) access');
}
