import { GeminiProvider } from "./gemini.js";
let cached = null;
/** Pick the AI provider from env. Add new providers (e.g. Anthropic) here. */
export function getProvider() {
    if (cached)
        return cached;
    const name = (process.env.AI_PROVIDER ?? "gemini").toLowerCase();
    switch (name) {
        case "gemini": {
            const key = process.env.GEMINI_API_KEY;
            if (!key)
                throw new Error("GEMINI_API_KEY is not set. Add it to the .env file.");
            cached = new GeminiProvider(key, process.env.GEMINI_MODEL || "gemini-2.5-flash");
            return cached;
        }
        default:
            throw new Error(`Unknown AI_PROVIDER "${name}"`);
    }
}
