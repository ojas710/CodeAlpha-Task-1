import { TranslateParams, TranslateResult, TranslationProvider } from './types';
import { SUPPORTED_LANGUAGES } from '../../utils/languages';

/**
 * Mock provider used when no real translation API key is configured.
 * Lets the whole app run end-to-end (auth, history, favorites, dashboard)
 * without requiring paid API credentials. It does NOT perform real translation —
 * it deterministically "tags" the text with the target language so the UI/data
 * flow can be exercised and demoed honestly.
 *
 * Swap DEFAULT_TRANSLATION_PROVIDER to 'google' or 'microsoft' in .env once you
 * have real API keys to get actual translations.
 */
export const mockProvider: TranslationProvider = {
  name: 'mock',

  async translate({ text, targetLang }: TranslateParams): Promise<TranslateResult> {
    const language = SUPPORTED_LANGUAGES.find((l) => l.code === targetLang);
    const label = language?.name ?? targetLang;

    // Simulate network latency for a realistic UX during development.
    await new Promise((resolve) => setTimeout(resolve, 350));

    return {
      translatedText: `[${label}] ${text}`,
      detectedLang: 'en',
    };
  },
};
