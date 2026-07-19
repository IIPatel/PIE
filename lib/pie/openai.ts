import OpenAI from "openai";

export const PRODUCT_ANALYSIS_MODEL = process.env.OPENAI_MODEL || "gpt-4o-mini";

export function createOpenAIClient() {
  if (!process.env.OPENAI_API_KEY) {
    throw new Error("OPENAI_API_KEY is not configured.");
  }

  return new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
}
