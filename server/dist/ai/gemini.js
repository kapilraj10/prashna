import { ApiError, GoogleGenAI, Type } from "@google/genai";
import { z } from "zod";
import { rawQuestionSchema } from "../schemas.js";
import { buildPagePrompt } from "./prompt.js";
import { ProviderError, withRetry } from "./provider.js";
const responseSchema = {
    type: Type.ARRAY,
    items: {
        type: Type.OBJECT,
        properties: {
            number: { type: Type.INTEGER },
            section: { type: Type.STRING, enum: ["PHYSICS", "CHEMISTRY", "BOTANY", "ZOOLOGY", "MAT", "OTHER"] },
            question: { type: Type.STRING },
            options: { type: Type.ARRAY, items: { type: Type.STRING } },
            answer: { type: Type.STRING, enum: ["A", "B", "C", "D", ""] },
            needs_figure: { type: Type.BOOLEAN },
            explanation: { type: Type.STRING },
        },
        required: ["number", "section", "question", "options", "answer", "needs_figure", "explanation"],
        propertyOrdering: ["number", "section", "question", "options", "answer", "needs_figure", "explanation"],
    },
};
export class GeminiProvider {
    model;
    name = "gemini";
    client;
    constructor(apiKey, model) {
        this.model = model;
        this.client = new GoogleGenAI({ apiKey });
    }
    async extractQuestions(images, { explanations, signal }) {
        const parts = [
            { text: buildPagePrompt(explanations) },
            ...images.map((img) => ({ inlineData: { mimeType: img.mimeType, data: img.data.toString("base64") } })),
        ];
        const response = await withRetry(() => this.client.models.generateContent({
            model: this.model,
            contents: [{ role: "user", parts }],
            config: {
                responseMimeType: "application/json",
                responseSchema,
                temperature: 0,
                abortSignal: signal,
            },
        }), (err) => (err instanceof ApiError ? err.status : undefined), { maxTries: 3, signal }).catch((err) => {
            if (err instanceof ApiError)
                throw new ProviderError(`Gemini error: ${err.message}`, err.status);
            throw err;
        });
        const text = response.text ?? "";
        let json;
        try {
            json = JSON.parse(text || "[]");
        }
        catch {
            throw new ProviderError("The AI returned invalid JSON", 502);
        }
        const parsed = z.array(rawQuestionSchema).safeParse(json);
        if (!parsed.success)
            throw new ProviderError("The AI returned data in an unexpected shape", 502);
        return parsed.data;
    }
}
