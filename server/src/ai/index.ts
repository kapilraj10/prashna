import { GeminiProvider } from "./gemini.js";
import type { AIProvider } from "./provider.js";

export const DEFAULT_GEMINI_MODEL = "gemini-3.8-flash";
export const DEFAULT_GEMINI_FALLBACKS = "gemini-3.5-flash,gemini-3.5-flash-lite";

let cached: AIProvider | null = null;

/** Pick the AI provider from env. Add new providers (e.g. Anthropic) here. */
export function getProvider(): AIProvider {
  if (cached) return cached;
  const name = (process.env.AI_PROVIDER ?? "gemini").toLowerCase();
  switch (name) {
    case "gemini": {
      const key = process.env.GEMINI_API_KEY;
      if (!key) throw new Error("GEMINI_API_KEY is not set. Add it to the .env file.");
      const main = process.env.GEMINI_MODEL?.trim() || DEFAULT_GEMINI_MODEL;
      const backups = (process.env.GEMINI_FALLBACK_MODELS ?? DEFAULT_GEMINI_FALLBACKS)
        .split(",")
        .map((m) => m.trim())
        .filter((m) => m && m !== main);
      cached = new GeminiProvider(key, [main, ...backups]);
      return cached;
    }
    default:
      throw new Error(`Unknown AI_PROVIDER "${name}"`);
  }
}

export type { AIProvider, PageImage } from "./provider.js";
