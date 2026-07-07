import dotenv from 'dotenv';

dotenv.config();

interface EnvConfig {
  nodeEnv: string;
  port: number;
  clientUrl: string;
  mongoUri: string;
  google: {
    translateApiKey: string;
  };
  microsoft: {
    translatorKey: string;
    translatorRegion: string;
  };
  translation: {
    defaultProvider: 'google' | 'microsoft' | 'mock';
  };
  gemini: {
    apiKey: string;
    model: string;
  };
  rateLimit: {
    windowMs: number;
    max: number;
  };
}

function required(name: string, fallback = ''): string {
  const value = process.env[name] ?? fallback;
  if (!value && process.env.NODE_ENV === 'production') {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}

export const env: EnvConfig = {
  nodeEnv: process.env.NODE_ENV ?? 'development',
  port: Number(process.env.PORT ?? 5000),
  clientUrl: process.env.CLIENT_URL ?? 'http://localhost:5173',
  mongoUri: required('MONGO_URI', 'mongodb://localhost:27017/linguaai'),
  google: {
    translateApiKey: process.env.GOOGLE_TRANSLATE_API_KEY ?? '',
  },
  microsoft: {
    translatorKey: process.env.MICROSOFT_TRANSLATOR_KEY ?? '',
    translatorRegion: process.env.MICROSOFT_TRANSLATOR_REGION ?? '',
  },
  translation: {
    defaultProvider:
      (process.env.DEFAULT_TRANSLATION_PROVIDER as 'google' | 'microsoft' | 'mock') ?? 'mock',
  },
  gemini: {
    apiKey: process.env.GEMINI_API_KEY ?? '',
    model: process.env.GEMINI_MODEL ?? 'gemini-1.5-flash',
  },
  rateLimit: {
    windowMs: Number(process.env.RATE_LIMIT_WINDOW_MS ?? 900000),
    max: Number(process.env.RATE_LIMIT_MAX ?? 200),
  },
};
