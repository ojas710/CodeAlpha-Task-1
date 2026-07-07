export interface TranslateParams {
  text: string;
  sourceLang: string;
  targetLang: string;
}

export interface TranslateResult {
  translatedText: string;
  detectedLang?: string;
}

export interface TranslationProvider {
  name: 'google' |'mock';
  translate(params: TranslateParams): Promise<TranslateResult>;
}
