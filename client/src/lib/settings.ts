import { CATEGORIES, DIFFICULTIES, type Settings } from "./types";

const KEY = "pdf-quiz-extractor:settings";

export const DEFAULT_SETTINGS: Settings = {
  titlePrefix: "CEE 2023",
  description: "CEE past questions",
  examType: "CEE",
  difficulty: "medium",
  duration: 15,
  marks: 1,
  timePerQuestion: 30,
  isPremium: false,
  negativeMarking: false,
  explanations: true,
  skipFigures: true,
  matMapping: "skip",
};

export function loadSettings(): Settings {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const saved = JSON.parse(raw) as Partial<Settings>;
    const s = { ...DEFAULT_SETTINGS, ...saved };
    if (!DIFFICULTIES.includes(s.difficulty)) s.difficulty = DEFAULT_SETTINGS.difficulty;
    if (s.matMapping !== "skip" && !CATEGORIES.includes(s.matMapping)) s.matMapping = "skip";
    return s;
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(s: Settings) {
  try {
    localStorage.setItem(KEY, JSON.stringify(s));
  } catch {
    /* storage full or blocked: ignore */
  }
}

/** If the PDF name has a year (e.g. "CEE 2019.pdf"), put it into the title prefix. */
export function prefixWithYearFrom(fileName: string, prefix: string): string {
  const year = fileName.match(/(?:^|\D)((?:19|20)\d{2})(?!\d)/)?.[1];
  if (!year) return prefix;
  if (/(?:^|\D)(?:19|20)\d{2}(?!\d)/.test(prefix)) return prefix.replace(/((?:^|\D))(?:19|20)\d{2}(?!\d)/, `$1${year}`);
  return prefix;
}
