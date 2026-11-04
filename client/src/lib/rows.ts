import type { Category, ExtractedQuestion, QuizRow, ReviewRow, RowStatus, Settings } from "./types";

const SECTION_TO_CATEGORY: Record<string, Category> = {
  PHYSICS: "Physics",
  CHEMISTRY: "Chemistry",
  BOTANY: "BOTANY",
  ZOOLOGY: "ZOOLOGY",
  BIOLOGY: "Biology",
};

export function sectionCategory(section: string, settings: Settings): Category | "" | "skip" {
  const key = section.trim().toUpperCase();
  if (key === "MAT") return settings.matMapping;
  return SECTION_TO_CATEGORY[key] ?? "";
}

/** The category used for a row, or "skip" for MAT rows that are not mapped. */
export function rowCategory(row: ReviewRow, settings: Settings): Category | "" | "skip" {
  if (row.categoryOverride !== undefined) return row.categoryOverride;
  return sectionCategory(row.section, settings);
}

export function filledOptions(row: ReviewRow): number {
  return row.options.filter((o) => o.trim()).length;
}

export function rowStatus(row: ReviewRow, settings: Settings): RowStatus {
  const cat = rowCategory(row, settings);
  if (cat === "skip") return "Skipped (MAT)";
  if (!cat) return "Missing category";
  // Template needs Option A and B at least.
  if (!row.options[0].trim() || !row.options[1].trim()) return "Not enough options";
  const idx = row.answer ? "ABCD".indexOf(row.answer) : -1;
  if (idx < 0 || !row.options[idx].trim() || !row.question.trim()) return "Missing answer";
  if (row.needsFigure) return "Needs figure";
  return "OK";
}

export function isFixable(status: RowStatus) {
  return status === "Missing answer" || status === "Missing category" || status === "Not enough options";
}

export function canInclude(status: RowStatus) {
  return status === "OK" || status === "Needs figure";
}

export function isIncluded(row: ReviewRow, settings: Settings): boolean {
  const status = rowStatus(row, settings);
  if (!canInclude(status)) return false;
  if (row.includeOverride !== undefined) return row.includeOverride;
  return status === "OK" ? true : !settings.skipFigures;
}

function completeness(q: { question: string; options: string[]; answer: string; explanation: string }): number {
  return (
    q.options.filter((o) => o.trim()).length * 10 +
    (q.answer ? 20 : 0) +
    (q.explanation ? 2 : 0) +
    Math.min(q.question.length, 400) / 100
  );
}

/**
 * Merge per-page results: dedupe by question number (keep the more complete copy) and sort by number.
 * Edits the user already made to existing rows are kept.
 */
export function mergeResults(
  pages: Map<number, ExtractedQuestion[]>,
  previous: ReviewRow[],
): ReviewRow[] {
  const best = new Map<number, ReviewRow>();
  const pageNumbers = [...pages.keys()].sort((a, b) => a - b);
  for (const page of pageNumbers) {
    for (const q of pages.get(page)!) {
      const row: ReviewRow = {
        id: `q${q.number}`,
        number: q.number,
        page,
        section: q.section,
        question: q.question,
        options: q.options,
        answer: q.answer,
        needsFigure: q.needs_figure,
        explanation: q.explanation,
      };
      const current = best.get(q.number);
      if (!current || completeness(row) > completeness(current)) best.set(q.number, row);
    }
  }
  const prevById = new Map(previous.map((r) => [r.id, r]));
  return [...best.values()]
    .map((r) => {
      const prev = prevById.get(r.id);
      return prev?.edited ? prev : r;
    })
    .sort((a, b) => a.number - b.number || a.page - b.page);
}

export function toQuizRows(rows: ReviewRow[], settings: Settings): QuizRow[] {
  const out: QuizRow[] = [];
  for (const r of rows) {
    if (!isIncluded(r, settings)) continue;
    const category = rowCategory(r, settings) as Category;
    out.push({
      quizTitle: `${settings.titlePrefix.trim()} - ${category}`,
      description: settings.description.trim() || settings.titlePrefix.trim(),
      category,
      examType: settings.examType,
      difficulty: settings.difficulty,
      duration: settings.duration,
      isPremium: settings.isPremium,
      negativeMarking: settings.negativeMarking,
      questionText: r.question.trim(),
      optionA: r.options[0].trim(),
      optionB: r.options[1].trim(),
      optionC: r.options[2].trim(),
      optionD: r.options[3].trim(),
      correctAnswer: r.answer as QuizRow["correctAnswer"],
      explanation: settings.explanations ? r.explanation.trim() : "",
      marks: settings.marks,
      timePerQuestion: settings.timePerQuestion,
    });
  }
  return out;
}
