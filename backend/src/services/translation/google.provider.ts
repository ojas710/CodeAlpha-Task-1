console.log("🔥 GEMINI GOOGLE PROVIDER LOADED");

import { GoogleGenerativeAI } from "@google/generative-ai";
import { env } from "../../config/env";
import {
  TranslateParams,
  TranslateResult,
  TranslationProvider,
} from "./types";
import { ApiError } from "../../utils/ApiError";

const genAI = new GoogleGenerativeAI(env.gemini.apiKey);

export const googleProvider: TranslationProvider = {
  name: "google",

  async translate({
    text,
    sourceLang,
    targetLang,
  }: TranslateParams): Promise<TranslateResult> {
    console.log("🚀 GOOGLE PROVIDER translate() CALLED");
    console.log({
      text,
      sourceLang,
      targetLang,
      model: env.gemini.model,
    });

    if (!env.gemini.apiKey) {
      throw ApiError.internal("Gemini API key is not configured");
    }

    try {
      const model = genAI.getGenerativeModel({
        model: env.gemini.model || "gemini-1.5-flash",
      });

      const prompt = `
Translate the following text.

Source Language:
${sourceLang === "auto" ? "Auto Detect" : sourceLang}

Target Language:
${targetLang}

Rules:
- Return ONLY the translated text.
- Do not explain.
- Do not add quotes.
- Do not add language names.

Text:
${text}
`;

      console.log("📤 Sending request to Gemini...");

      const result = await model.generateContent(prompt);

      const translatedText = result.response.text().trim();

      console.log("📥 Gemini Response:");
      console.log(translatedText);

      if (!translatedText) {
        throw new Error("Gemini returned an empty response.");
      }

      return {
        translatedText,
        detectedLang: sourceLang === "auto" ? "en" : sourceLang,
      };
    } catch (error: unknown) {
      console.error("❌ GEMINI ERROR");
      console.error(error);

      if (error instanceof Error) {
        throw ApiError.internal(
          `Gemini Translation Error: ${error.message}`
        );
      }

      throw ApiError.internal("Unknown Gemini Translation Error");
    }
  },
};