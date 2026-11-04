import { z } from "zod";

export const CATEGORIES = ["Biology", "Chemistry", "Physics", "BOTANY", "ZOOLOGY", "CEE DETAIL BATCH"] as const;
export const DIFFICULTIES = ["easy", "medium", "hard"] as const;
export const ANSWERS = ["A", "B", "C", "D"] as const;

const text = (max: number) => z.string().max(max);

export const quizRowSchema = z.object({
  quizTitle: text(255).trim().min(1),
  description: text(2000).trim().min(1),
  category: z.enum(CATEGORIES),
  examType: text(100).default(""),
  difficulty: z.enum(DIFFICULTIES),
  duration: z.number().int().min(1).max(1000),
  isPremium: z.boolean(),
  negativeMarking: z.boolean(),
  questionText: text(10000).trim().min(1),
  optionA: text(2000).trim().min(1),
  optionB: text(2000).trim().min(1),
  optionC: text(2000).default(""),
  optionD: text(2000).default(""),
  correctAnswer: z.enum(ANSWERS),
  explanation: text(5000).default(""),
  marks: z.number().min(0).max(100),
  timePerQuestion: z.number().int().min(1).max(3600),
});

export type QuizRow = z.infer<typeof quizRowSchema>;

export const buildXlsxBodySchema = z.object({
  fileName: z.string().max(255).default("quiz"),
  rows: z.array(quizRowSchema).min(1).max(5000),
});

export const extractPageBodySchema = z.object({
  page: z.coerce.number().int().min(1).max(10000).optional(),
  explanations: z
    .enum(["true", "false"])
    .default("true")
    .transform((v) => v === "true"),
});

/** Shape the AI must return. Kept lenient, then cleaned up in normalizeQuestion. */
export const rawQuestionSchema = z.object({
  number: z.coerce.number().int().catch(0),
  section: z.string().catch(""),
  question: z.string().catch(""),
  options: z.array(z.coerce.string()).catch([]),
  answer: z.string().catch(""),
  needs_figure: z.boolean().catch(false),
  explanation: z.string().catch(""),
});

export type RawQuestion = z.infer<typeof rawQuestionSchema>;

export interface ExtractedQuestion {
  number: number;
  section: string;
  question: string;
  options: [string, string, string, string];
  answer: "" | "A" | "B" | "C" | "D";
  needs_figure: boolean;
  explanation: string;
}

const LABEL_RE = /^\s*(?:\(?[a-dA-D1-4][.)]|\([a-dA-D1-4]\))\s+/;

export function normalizeQuestion(raw: RawQuestion, explanations: boolean): ExtractedQuestion {
  const opts = raw.options.map((o) => o.replace(LABEL_RE, "").trim()).slice(0, 4);
  while (opts.length < 4) opts.push("");
  const letter = raw.answer.trim().replace(/[()\s.]/g, "").toUpperCase();
  const answer = (["A", "B", "C", "D"] as const).find((a) => a === letter) ?? "";
  return {
    number: raw.number,
    section: raw.section.trim().toUpperCase(),
    question: raw.question.trim(),
    options: opts as ExtractedQuestion["options"],
    answer,
    needs_figure: raw.needs_figure,
    explanation: explanations ? raw.explanation.trim() : "",
  };
}
