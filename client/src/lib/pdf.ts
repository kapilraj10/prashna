import * as pdfjs from "pdfjs-dist";
import workerUrl from "pdfjs-dist/build/pdf.worker.min.mjs?url";

pdfjs.GlobalWorkerOptions.workerSrc = workerUrl;

export type PdfDoc = pdfjs.PDFDocumentProxy;

const LONG_SIDE = 2600;
const JPEG_QUALITY = 0.88;

export async function openPdf(file: File): Promise<PdfDoc> {
  const data = new Uint8Array(await file.arrayBuffer());
  // Font, cmap, wasm and colour files are copied to public/pdfjs by scripts/copy-pdfjs-assets.mjs.
  const assets = `${import.meta.env.BASE_URL}pdfjs/`;
  return pdfjs.getDocument({
    data,
    cMapUrl: `${assets}cmaps/`,
    cMapPacked: true,
    standardFontDataUrl: `${assets}standard_fonts/`,
    wasmUrl: `${assets}wasm/`,
    iccUrl: `${assets}iccs/`,
  }).promise;
}

function toJpeg(canvas: HTMLCanvasElement): Promise<Blob> {
  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("Could not make a JPEG"))), "image/jpeg", JPEG_QUALITY),
  );
}

function crop(src: HTMLCanvasElement, fromFrac: number, toFrac: number): HTMLCanvasElement {
  const y = Math.round(src.height * fromFrac);
  const h = Math.round(src.height * toFrac) - y;
  const c = document.createElement("canvas");
  c.width = src.width;
  c.height = h;
  const ctx = c.getContext("2d")!;
  ctx.drawImage(src, 0, y, src.width, h, 0, 0, src.width, h);
  return c;
}

function release(...canvases: HTMLCanvasElement[]) {
  for (const c of canvases) {
    c.width = 0;
    c.height = 0;
  }
}

/**
 * Render one page at ~2600px on the long side and return 3 JPEGs:
 * the whole page, the top 0–56% and the bottom 44–100%.
 * Everything stays in browser memory.
 */
export async function renderPageImages(doc: PdfDoc, pageNumber: number): Promise<[Blob, Blob, Blob]> {
  const page = await doc.getPage(pageNumber);
  try {
    const base = page.getViewport({ scale: 1 });
    const scale = LONG_SIDE / Math.max(base.width, base.height);
    const viewport = page.getViewport({ scale });

    const canvas = document.createElement("canvas");
    canvas.width = Math.round(viewport.width);
    canvas.height = Math.round(viewport.height);
    const ctx = canvas.getContext("2d")!;
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    await page.render({ canvas, canvasContext: ctx, viewport }).promise;

    const top = crop(canvas, 0, 0.56);
    const bottom = crop(canvas, 0.44, 1);
    const blobs = await Promise.all([toJpeg(canvas), toJpeg(top), toJpeg(bottom)]);
    release(canvas, top, bottom);
    return blobs as [Blob, Blob, Blob];
  } finally {
    page.cleanup();
  }
}
