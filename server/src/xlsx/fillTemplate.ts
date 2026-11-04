import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import JSZip from "jszip";
import type { QuizRow } from "../schemas.js";

const here = path.dirname(fileURLToPath(import.meta.url));
// Works from both src/ (dev, tests) and dist/ (production build).
export const TEMPLATE_PATH = path.resolve(here, "../../templates/quiz_import_template.xlsx");
export const SHEET_PATH = "xl/worksheets/sheet1.xml";

const COLUMNS = "ABCDEFGHIJKLMNOPQ".split("");
const LAST_COLUMN = COLUMNS[COLUMNS.length - 1];
const MAX_CELL_CHARS = 32767; // Excel's limit for text in one cell

type CellValue = string | number | boolean | null | undefined;

// Allowed in XML 1.0: tab, LF, CR, U+0020–U+D7FF, U+E000–U+FFFD, U+10000–U+10FFFF.
// With the "u" flag, lone surrogates are their own code points and are removed too.
const INVALID_XML_CHARS = new RegExp("[^\\t\\n\\r\\u0020-\\uD7FF\\uE000-\\uFFFD\\u{10000}-\\u{10FFFF}]", "gu");

/** Remove characters that are not allowed in XML 1.0 (control chars, lone surrogates, U+FFFE/FFFF). */
export function stripInvalidXmlChars(text: string): string {
  return text.replace(INVALID_XML_CHARS, "");
}

export function escapeXml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function cellXml(ref: string, value: CellValue): string {
  if (value === null || value === undefined) return "";
  if (typeof value === "boolean") return `<c r="${ref}" t="b"><v>${value ? 1 : 0}</v></c>`;
  if (typeof value === "number") {
    if (!Number.isFinite(value)) return "";
    return `<c r="${ref}"><v>${value}</v></c>`;
  }
  let text = stripInvalidXmlChars(value);
  if (text.length === 0) return "";
  if (text.length > MAX_CELL_CHARS) text = text.slice(0, MAX_CELL_CHARS);
  return `<c r="${ref}" t="inlineStr"><is><t xml:space="preserve">${escapeXml(text)}</t></is></c>`;
}

export function rowToValues(row: QuizRow): CellValue[] {
  return [
    row.quizTitle,
    row.description,
    row.category,
    row.examType,
    row.difficulty,
    row.duration,
    row.isPremium,
    row.negativeMarking,
    row.questionText,
    row.optionA,
    row.optionB,
    row.optionC,
    row.optionD,
    row.correctAnswer,
    row.explanation,
    row.marks,
    row.timePerQuestion,
  ];
}

function rowXml(rowNumber: number, values: CellValue[]): string {
  const cells = values.map((v, i) => cellXml(`${COLUMNS[i]}${rowNumber}`, v)).join("");
  return `<row r="${rowNumber}" spans="1:${COLUMNS.length}">${cells}</row>`;
}

/**
 * Replace every data row in the sheet XML with the given rows.
 * Row 1 (headers) and everything outside <sheetData> stay exactly as they were.
 */
export function replaceSheetRows(sheetXml: string, rows: QuizRow[]): string {
  const sheetDataMatch = sheetXml.match(/<sheetData>([\s\S]*?)<\/sheetData>/);
  if (!sheetDataMatch) throw new Error("Template sheet has no <sheetData> element");

  const headerRow = sheetDataMatch[1].match(/<row r="1"[\s>][\s\S]*?<\/row>/);
  if (!headerRow) throw new Error("Template sheet has no header row");

  const body = rows.map((row, i) => rowXml(i + 2, rowToValues(row))).join("");
  const newSheetData = `<sheetData>${headerRow[0]}${body}</sheetData>`;

  let xml = sheetXml.replace(sheetDataMatch[0], () => newSheetData);
  const lastRow = rows.length + 1;
  xml = xml.replace(/<dimension ref="[^"]*"\s*\/>/, () => `<dimension ref="A1:${LAST_COLUMN}${lastRow}"/>`);
  return xml;
}

let templateCache: Buffer | null = null;

async function loadTemplate(): Promise<Buffer> {
  if (!templateCache) templateCache = await readFile(TEMPLATE_PATH);
  return templateCache;
}

/** Fill the import template with rows and return the new xlsx file. */
export async function buildQuizWorkbook(rows: QuizRow[], template?: Buffer): Promise<Buffer> {
  const zip = await JSZip.loadAsync(template ?? (await loadTemplate()));
  const sheet = zip.file(SHEET_PATH);
  if (!sheet) throw new Error(`Template is missing ${SHEET_PATH}`);
  const xml = await sheet.async("string");
  zip.file(SHEET_PATH, replaceSheetRows(xml, rows));
  return zip.generateAsync({
    type: "nodebuffer",
    compression: "DEFLATE",
    mimeType: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  });
}
