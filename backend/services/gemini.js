
import "dotenv/config";
import { GoogleGenAI } from "@google/genai";

const apiKey = process.env.GEMINI_API_KEY;

if (!apiKey) {
  throw new Error("Missing GEMINI_API_KEY in backend/.env");
}

export const gemini = new GoogleGenAI({ apiKey });

export const geminiModel =
  process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";

export async function generateWithRetry(contents, config = {}) {
  const maxAttempts = 3;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await gemini.models.generateContent({
        model: geminiModel,
        contents,
        config: {
          maxOutputTokens: 1000,
          ...config
        }
      });
    } catch (error) {
      const status = error.status || error.code;

      const temporary = [
        429, 500, 502, 503, 504
      ].includes(Number(status));

      if (!temporary || attempt === maxAttempts) {
        throw error;
      }

      const delay = attempt * 3000;

      console.log(
        `Gemini temporarily unavailable. Retrying in ${delay / 1000} seconds...`
      );

      await new Promise(resolve => setTimeout(resolve, delay));
    }
  }
}
