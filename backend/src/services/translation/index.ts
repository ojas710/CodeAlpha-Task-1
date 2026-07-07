import { env } from '../../config/env';
import { logger } from '../../utils/logger';
import { TranslationProvider } from './types';
import { googleProvider } from './google.provider';
import { mockProvider } from './mock.provider';


export function resolveProvider(requested?: string): TranslationProvider {
  const name =
    (requested as TranslationProvider['name']) ||
    env.translation.defaultProvider;

  if (name === 'google') {
    if (!env.gemini?.apiKey) {
      logger.warn(
        'Gemini API key missing, falling back to mock provider'
      );
      return mockProvider;
    }

    return googleProvider;
  }

  if (name === 'mock') {
    return mockProvider;
  }

  logger.warn(`Unknown translation provider "${name}", using Google/Gemini`);
  return googleProvider;
}

export * from './types';