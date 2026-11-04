export const CATEGORIES = ["Biology", "Chemistry", "Physics", "BOTANY", "ZOOLOGY", "CEE DETAIL BATCH"] as const;
export type Category = (typeof CATEGORIES)[number];

export const LETTERS = ["A", "B", "C", "D"] as const;
export type Letter = (typeof LETTERS)[number];
export type Answer = Letter | "";

export const DIFFICULTIES = ["easy", "medium", "hard"] as const;
export type Difficulty = (typeof DIFFICULTIES)[number];

/** One question as returned by the server. */
export interface ExtractedQuestion {
  number: number;
  section: string;
  question: string;
  options: [string, string, string, string];
  answer: Answer;
  needs_figure: boolean;
  explanation: string;
}

export type PageState = "waiting" | "running" | "done" | "error";

export interface PageStatus {
  page: number;
  state: PageState;
  error?: string;
  count?: number;
}

/** One row of the review table. */
export interface ReviewRow {
  id: string;
  number: number;
  page: number;
  section: string;
  question: string;
  options: [string, string, string, string];
  answer: Answer;
  needsFigure: boolean;
  explanation: string;
  /** Category picked by hand; undefined = use the section mapping. */
  categoryOverride?: Category | "";
  /** Include ticked by hand; undefined = use the default for the status. */
  includeOverride?: boolean;
  /** True once the user changed this row; kept when pages are re-run. */
  edited?: boolean;
}

export type RowStatus = "OK" | "Needs figure" | "Missing answer" | "Missing category" | "Not enough options" | "Skipped (MAT)";

export interface Settings {
  titlePrefix: string;
  description: string;
  examType: string;
  difficulty: Difficulty;
  duration: number;
  marks: number;
  timePerQuestion: number;
  isPremium: boolean;
  negativeMarking: boolean;
  explanations: boolean;
  skipFigures: boolean;
  matMapping: Category | "skip";
}

/** Row shape sent to the server for the Excel file. */
export interface QuizRow {
  quizTitle: string;
  description: string;
  category: Category;
  examType: string;
  difficulty: Difficulty;
  duration: number;
  isPremium: boolean;
  negativeMarking: boolean;
  questionText: string;
  optionA: string;
  optionB: string;
  optionC: string;
  optionD: string;
  correctAnswer: Letter;
  explanation: string;
  marks: number;
  timePerQuestion: number;
}
