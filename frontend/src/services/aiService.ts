import { api } from './api';

export type ToneStyle = 'formal' | 'casual' | 'professional';

export const aiService = {
  async grammar(text: string): Promise<{ corrected: string; changesSummary: string; hasChanges: boolean }> {
    const { data } = await api.post('/ai/grammar', { text });
    return data.data;
  },

  async improve(text: string): Promise<{ improved: string; notes: string }> {
    const { data } = await api.post('/ai/improve', { text });
    return data.data;
  },

  async tone(text: string, tone: ToneStyle): Promise<{ rewritten: string; tone: ToneStyle }> {
    const { data } = await api.post('/ai/tone', { text, tone });
    return data.data;
  },

  async summarize(text: string): Promise<{ summary: string }> {
    const { data } = await api.post('/ai/summarize', { text });
    return data.data;
  },

  async explain(text: string, context?: string): Promise<{ explanation: string; keyPhrases: string[] }> {
    const { data } = await api.post('/ai/explain', { text, context });
    return data.data;
  },

  async paraphrase(text: string): Promise<{ paraphrases: string[] }> {
    const { data } = await api.post('/ai/paraphrase', { text });
    return data.data;
  },

  async vocabulary(
    word: string,
    language = 'English',
  ): Promise<{ word: string; partOfSpeech: string; definition: string; examples: string[]; synonyms: string[] }> {
    const { data } = await api.post('/ai/vocabulary', { word, language });
    return data.data;
  },

  async emailRewrite(text: string, tone: ToneStyle): Promise<{ subject: string; body: string }> {
    const { data } = await api.post('/ai/email-rewrite', { text, tone });
    return data.data;
  },

  async suggestions(text: string): Promise<{ suggestions: Array<{ text: string; reason: string }> }> {
    const { data } = await api.post('/ai/suggestions', { text });
    return data.data;
  },

  async learningMode(
    sourceText: string,
    translatedText: string,
    sourceLang: string,
    targetLang: string,
  ): Promise<{ breakdown: Array<{ phrase: string; meaning: string; note: string }>; grammarNotes: string[] }> {
    const { data } = await api.post('/ai/learning-mode', {
      sourceText,
      translatedText,
      sourceLang,
      targetLang,
    });
    return data.data;
  },
};
