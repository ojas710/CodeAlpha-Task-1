import { ToneStyle } from './types';

const JSON_ONLY_INSTRUCTION =
  'Respond with ONLY valid JSON matching the schema described. Do not include markdown fences, commentary, or any text outside the JSON object.';

export const prompts = {
  grammar: (text: string) => `
You are a professional English/multilingual grammar editor.
Correct grammar, spelling, and punctuation mistakes in the text below without changing its meaning or tone.

Text: """${text}"""

Schema: { "corrected": string, "changesSummary": string, "hasChanges": boolean }
${JSON_ONLY_INSTRUCTION}
`,

  improve: (text: string) => `
You are an expert writing coach. Rewrite the text below to be clearer, more natural, and better structured, while preserving its original meaning and language.

Text: """${text}"""

Schema: { "improved": string, "notes": string }
${JSON_ONLY_INSTRUCTION}
`,

  tone: (text: string, tone: ToneStyle) => `
Rewrite the text below in a ${tone} tone. Keep the same language and core meaning.

Text: """${text}"""

Schema: { "rewritten": string, "tone": "${tone}" }
${JSON_ONLY_INSTRUCTION}
`,

  summarize: (text: string) => `
Summarize the text below in 1-3 concise sentences, capturing only the key point(s).

Text: """${text}"""

Schema: { "summary": string }
${JSON_ONLY_INSTRUCTION}
`,

  explain: (text: string, context?: string) => `
Explain the meaning, nuance, and any idiomatic or cultural context of the text below in simple terms.
${context ? `Additional context: ${context}` : ''}

Text: """${text}"""

Schema: { "explanation": string, "keyPhrases": string[] }
${JSON_ONLY_INSTRUCTION}
`,

  paraphrase: (text: string) => `
Provide 3 distinct paraphrased versions of the text below. Preserve meaning and language, vary sentence structure and word choice.

Text: """${text}"""

Schema: { "paraphrases": string[] }
${JSON_ONLY_INSTRUCTION}
`,

  vocabulary: (word: string, language: string) => `
Provide a learner-friendly explanation of the word/phrase "${word}" in ${language}.

Schema: { "word": string, "partOfSpeech": string, "definition": string, "examples": string[], "synonyms": string[] }
${JSON_ONLY_INSTRUCTION}
`,

  emailRewrite: (text: string, tone: ToneStyle) => `
Rewrite the text below as a well-structured, ${tone} email. Include a suitable subject line.

Text: """${text}"""

Schema: { "subject": string, "body": string }
${JSON_ONLY_INSTRUCTION}
`,

  suggestions: (text: string) => `
Suggest 3 alternative ways to phrase the sentence below, each with a one-line reason why it might be preferred (e.g. more concise, more formal, friendlier).

Text: """${text}"""

Schema: { "suggestions": Array<{ "text": string, "reason": string }> }
${JSON_ONLY_INSTRUCTION}
`,

  learningMode: (sourceText: string, translatedText: string, sourceLang: string, targetLang: string) => `
You are a language tutor. A learner translated this text from ${sourceLang} to ${targetLang}:
Source: """${sourceText}"""
Translation: """${translatedText}"""

Break the translation into 3-6 key phrases or words, explain what each means and why it was translated that way, and add 1-2 short grammar notes useful for a learner.

Schema: { "breakdown": Array<{ "phrase": string, "meaning": string, "note": string }>, "grammarNotes": string[] }
${JSON_ONLY_INSTRUCTION}
`,
};
