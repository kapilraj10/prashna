// Copy pdf.js font/cmap/wasm/icc files into public/pdfjs so they are served locally.
import { cpSync, existsSync, mkdirSync } from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const pdfjsRoot = path.dirname(require.resolve("pdfjs-dist/package.json"));
const outDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../public/pdfjs");

mkdirSync(outDir, { recursive: true });
for (const dir of ["cmaps", "standard_fonts", "wasm", "iccs"]) {
  const src = path.join(pdfjsRoot, dir);
  if (existsSync(src)) cpSync(src, path.join(outDir, dir), { recursive: true });
}
console.log(`pdf.js assets copied to ${path.relative(process.cwd(), outDir)}`);
