import { ApiError, GoogleGenAI, Type, type Schema } from "@google/genai";
import { z } from "zod";
import { rawQuestionSchema, type RawQuestion } from "../schemas.js";
import { buildPagePrompt } from "./prompt.js";
import { ProviderError, withRetry, type AIProvider, type ExtractOptions, type PageImage } from "./provider.js";

const responseSchema: Schema = {
  type: Type.ARRAY,
  items: {
    type: Type.OBJECT,
    properties: {
      number: { type: Type.INTEGER },
      section: { type: Type.STRING, enum: ["PHYSICS", "CHEMISTRY", "BOTANY", "ZOOLOGY", "MAT", "OTHER"] },
      question: { type: Type.STRING },
      options: { type: Type.ARRAY, items: { type: Type.STRING } },
      answer: { type: Type.STRING, description: "A, B, C or D; empty string if unknown" },
      needs_figure: { type: Type.BOOLEAN },
      explanation: { type: Type.STRING },
    },
    required: ["number", "section", "question", "options", "answer", "needs_figure", "explanation"],
    propertyOrdering: ["number", "section", "question", "options", "answer", "needs_figure", "explanation"],
  },
};

export class GeminiProvider implements AIProvider {
  readonly name = "gemini";
  private client: GoogleGenAI;

  /**
   * @param models Main model first, then backups. Each retry moves to the next model,
   * so a busy (503), rate-limited (429) or retired (404) model does not stop the page.
   */
  constructor(
    apiKey: string,
    private readonly models: string[],
  ) {
    this.client = new GoogleGenAI({ apiKey });
  }

  async extractQuestions(images: PageImage[], { explanations, signal }: ExtractOptions): Promise<RawQuestion[]> {
    const parts = [
      { text: buildPagePrompt(explanations) },
      ...images.map((img) => ({ inlineData: { mimeType: img.mimeType, data: img.data.toString("base64") } })),
    ];

    const pickModel = (attempt: number) => this.models[Math.min(attempt - 1, this.models.length - 1)];
    let lastModel = this.models[0];
    const response = await withRetry(
      (attempt) => {
        lastModel = pickModel(attempt);
        const started = Date.now();
        const model = lastModel;
        return this.client.models
          .generateContent({
            model,
            contents: [{ role: "user", parts }],
            config: {
              responseMimeType: "application/json",
              responseSchema,
              temperature: 0,
              abortSignal: signal,
            },
          })
          .then(
            (res) => {
              console.log(`[gemini] try ${attempt} ${model}: ok in ${Date.now() - started} ms`);
              return res;
            },
            (err: unknown) => {
              const status = err instanceof ApiError ? err.status : "?";
              console.warn(`[gemini] try ${attempt} ${model}: failed (${status}) after ${Date.now() - started} ms`);
              throw err;
            },
          );
      },
      (err) => (err instanceof ApiError ? err.status : undefined),
      { maxTries: 3, retryOn404: this.models.length > 1, signal },
    ).catch((err: unknown) => {
      if (err instanceof ApiError) throw new ProviderError(`Gemini (${lastModel}) error ${err.status}: ${shortMessage(err.message)}`, err.status);
      throw err;
    });

    const text = response.text ?? "";
    let json: unknown;
    try {
      json = JSON.parse(text || "[]");
    } catch {
      throw new ProviderError("The AI returned invalid JSON", 502);
    }
    const parsed = z.array(rawQuestionSchema).safeParse(json);
    if (!parsed.success) throw new ProviderError("The AI returned data in an unexpected shape", 502);
    return parsed.data;
  }
}

/** Pull the readable message out of Gemini's JSON error text. */
function shortMessage(raw: string): string {
  try {
    const parsed = JSON.parse(raw) as { error?: { message?: string } };
    if (parsed.error?.message) return parsed.error.message;
  } catch {
    /* not JSON */
  }
  return raw.slice(0, 300);
}
