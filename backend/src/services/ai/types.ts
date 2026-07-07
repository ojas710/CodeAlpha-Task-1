export type AIAction =
  | 'grammar'
  | 'improve'
  | 'tone'
  | 'summarize'
  | 'explain'
  | 'paraphrase'
  | 'vocabulary'
  | 'email_rewrite'
  | 'suggestions'
  | 'learning_mode';

export type ToneStyle = 'formal' | 'casual' | 'professional';

export interface AIProvider {
  name: 'gemini' | 'mock';
  generate<T>(prompt: string): Promise<T>;
}
