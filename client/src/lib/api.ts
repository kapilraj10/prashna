import { apiUrl } from "./config";
import type { ExtractedQuestion, QuizRow } from "./types";

async function errorMessage(res: Response): Promise<string> {
  try {
    const body = await res.json();
    if (body?.error) return String(body.error);
  } catch {
    /* not JSON */
  }
  return `Server error (${res.status})`;
}

export async function extractPage(
  page: number,
  images: Blob[],
  explanations: boolean,
  signal?: AbortSignal,
): Promise<ExtractedQuestion[]> {
  const form = new FormData();
  form.append("page", String(page));
  form.append("explanations", String(explanations));
  images.forEach((img, i) => form.append("images", img, `page-${page}-${i + 1}.jpg`));
  const res = await fetch(apiUrl("/api/extract-page"), { method: "POST", body: form, signal });
  if (!res.ok) throw new Error(await errorMessage(res));
  const data = (await res.json()) as { questions: ExtractedQuestion[] };
  return data.questions;
}

export async function buildXlsx(fileName: string, rows: QuizRow[]): Promise<{ blob: Blob; name: string }> {
  const res = await fetch(apiUrl("/api/build-xlsx"), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ fileName, rows }),
  });
  if (!res.ok) throw new Error(await errorMessage(res));
  const cd = res.headers.get("Content-Disposition") ?? "";
  const star = cd.match(/filename\*=UTF-8''([^;]+)/i)?.[1];
  const plain = cd.match(/filename="([^"]+)"/i)?.[1];
  const name = star ? decodeURIComponent(star) : (plain ?? "quiz.xlsx");
  return { blob: await res.blob(), name };
}

export function downloadBlob(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
