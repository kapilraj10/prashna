import { readFile } from "node:fs/promises";
import ExcelJS from "exceljs";
import JSZip from "jszip";
import { describe, expect, it } from "vitest";
import type { QuizRow } from "../src/schemas.js";
import { buildQuizWorkbook, SHEET_PATH, TEMPLATE_PATH } from "../src/xlsx/fillTemplate.js";

const HEADERS = [
  "Quiz Title*", "Description*", "Category*", "Exam Type", "Difficulty", "Duration (min)", "Is Premium",
  "Negative Marking", "Question Text*", "Option A*", "Option B*", "Option C", "Option D", "Correct Answer*",
  "Explanation", "Marks", "Time per Question (sec)",
];

const base: QuizRow = {
  quizTitle: "CEE 2023 - Physics",
  description: "CEE past questions",
  category: "Physics",
  examType: "CEE",
  difficulty: "medium",
  duration: 15,
  isPremium: false,
  negativeMarking: true,
  questionText: "",
  optionA: "",
  optionB: "",
  optionC: "",
  optionD: "",
  correctAnswer: "A",
  explanation: "",
  marks: 1,
  timePerQuestion: 30,
};

const rows: QuizRow[] = [
  {
    ...base,
    questionText: "A force F = 2x² N acts on a body. If x < 3 & y > 2, the work done is",
    optionA: "18 J",
    optionB: "9 J",
    optionC: "6 J",
    optionD: "\"none\" of these",
    correctAnswer: "A",
    explanation: "W = ∫F dx = 2x³/3 → 18 J at x = 3.",
  },
  {
    ...base,
    quizTitle: "CEE 2023 - Chemistry",
    category: "Chemistry",
    isPremium: true,
    negativeMarking: false,
    questionText: "Bad\u0001control\u0008chars\u000Bremoved: H₂O <tag>",
    optionA: "H₂",
    optionB: "O₂",
    optionC: "",
    optionD: "",
    correctAnswer: "B",
  },
];

async function readValidationCount(file: Buffer): Promise<string[]> {
  const zip = await JSZip.loadAsync(file);
  const xml = await zip.file(SHEET_PATH)!.async("string");
  return xml.match(/<dataValidation\s[\s\S]*?<\/dataValidation>/g) ?? [];
}

describe("buildQuizWorkbook", () => {
  it("fills the template and keeps headers, rows and all data validations", async () => {
    const template = await readFile(TEMPLATE_PATH);
    const out = await buildQuizWorkbook(rows, template);

    // Raw XML: all 8 validations exactly as in the template.
    const before = await readValidationCount(template);
    const after = await readValidationCount(out);
    expect(before).toHaveLength(8);
    expect(after).toEqual(before);

    // Everything except sheet1.xml is byte-for-byte the same.
    const [tZip, oZip] = await Promise.all([JSZip.loadAsync(template), JSZip.loadAsync(out)]);
    const names = Object.keys(tZip.files).filter((n) => !tZip.files[n].dir);
    expect(Object.keys(oZip.files).filter((n) => !oZip.files[n].dir).sort()).toEqual([...names].sort());
    for (const name of names) {
      if (name === SHEET_PATH) continue;
      expect(await oZip.file(name)!.async("string"), name).toBe(await tZip.file(name)!.async("string"));
    }
    const sheetXml = await oZip.file(SHEET_PATH)!.async("string");
    expect(sheetXml).toContain('<dimension ref="A1:Q3"/>');

    // Open with a real reader.
    const wb = new ExcelJS.Workbook();
    await wb.xlsx.load(out as unknown as ArrayBuffer);
    expect(wb.worksheets.map((w) => w.name)).toEqual(["Quiz Import", "Instructions"]);

    const ws = wb.getWorksheet("Quiz Import")!;
    const header = HEADERS.map((_, i) => ws.getRow(1).getCell(i + 1).value);
    expect(header).toEqual(HEADERS);
    expect(ws.actualRowCount).toBe(3); // header + 2 rows, sample row removed

    const r2 = ws.getRow(2);
    expect(r2.getCell(1).value).toBe("CEE 2023 - Physics");
    expect(r2.getCell(3).value).toBe("Physics");
    expect(r2.getCell(6).value).toBe(15);
    expect(r2.getCell(7).value).toBe(false);
    expect(r2.getCell(8).value).toBe(true);
    expect(r2.getCell(9).value).toBe(rows[0].questionText);
    expect(r2.getCell(13).value).toBe('"none" of these');
    expect(r2.getCell(14).value).toBe("A");
    expect(r2.getCell(15).value).toBe(rows[0].explanation);
    expect(r2.getCell(16).value).toBe(1);
    expect(r2.getCell(17).value).toBe(30);

    const r3 = ws.getRow(3);
    expect(r3.getCell(3).value).toBe("Chemistry");
    expect(r3.getCell(7).value).toBe(true);
    expect(r3.getCell(8).value).toBe(false);
    expect(r3.getCell(9).value).toBe("Badcontrolcharsremoved: H₂O <tag>");
    expect(r3.getCell(12).value).toBeNull();
    expect(r3.getCell(14).value).toBe("B");

    // The reader still sees the dropdowns on the data cells.
    const dv = (ws as unknown as { dataValidations: unknown }).dataValidations as { find(addr: string): { type: string; formulae: string[] } | undefined };
    expect(dv.find("C2")?.formulae[0]).toBe('"Biology,Chemistry,Physics,BOTANY,ZOOLOGY,CEE DETAIL BATCH"');
    expect(dv.find("E2")?.formulae[0]).toBe('"easy,medium,hard"');
    expect(dv.find("G2")?.formulae[0]).toBe('"TRUE,FALSE"');
    expect(dv.find("H3")?.formulae[0]).toBe('"TRUE,FALSE"');
    expect(dv.find("N2")?.formulae[0]).toBe('"A,B,C,D"');

    // Instructions sheet is untouched.
    expect(wb.getWorksheet("Instructions")!.actualRowCount).toBeGreaterThan(1);
  });

  it("removes the sample row when there are no rows", async () => {
    const out = await buildQuizWorkbook([]);
    const wb = new ExcelJS.Workbook();
    await wb.xlsx.load(out as unknown as ArrayBuffer);
    expect(wb.getWorksheet("Quiz Import")!.actualRowCount).toBe(1);
    expect(await readValidationCount(out)).toHaveLength(8);
  });
});

describe("stripInvalidXmlChars", () => {
  it("keeps valid text and emoji but drops control chars and lone surrogates", async () => {
    const { stripInvalidXmlChars } = await import("../src/xlsx/fillTemplate.js");
    expect(stripInvalidXmlChars("a\u0000b\uD800c😀\tH₂O￿")).toBe("abc😀\tH₂O");
  });
});
