import { Router } from "express";
import multer from "multer";
import { getProvider } from "../ai/index.js";
import { ProviderError } from "../ai/provider.js";
import { extractPageBodySchema, normalizeQuestion } from "../schemas.js";

export const MAX_REQUEST_BYTES = 25 * 1024 * 1024;
const ALLOWED_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);

// Memory storage only: images are never written to disk.
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_REQUEST_BYTES, files: 3, fields: 10, fieldSize: 1024 },
  fileFilter: (_req, file, cb) => {
    if (ALLOWED_TYPES.has(file.mimetype)) cb(null, true);
    else cb(Object.assign(new Error("Only JPEG, PNG or WebP images are allowed."), { status: 415 }));
  },
});

export const extractRouter = Router();

extractRouter.post("/extract-page", (req, res, next) => {
  const contentLength = Number(req.headers["content-length"] ?? 0);
  if (contentLength > MAX_REQUEST_BYTES) {
    res.status(413).json({ error: "This page is too big (limit 25 MB)." });
    return;
  }
  upload.array("images", 3)(req, res, (err: unknown) => {
    if (err) return next(err);
    void handleExtract(req, res).catch(next);
  });
});

async function handleExtract(req: import("express").Request, res: import("express").Response) {
  const body = extractPageBodySchema.safeParse(req.body ?? {});
  if (!body.success) {
    res.status(400).json({ error: "Invalid request", details: body.error.issues });
    return;
  }
  const files = (req.files as Express.Multer.File[] | undefined) ?? [];
  if (files.length === 0) {
    res.status(400).json({ error: "No images were sent." });
    return;
  }
  const total = files.reduce((sum, f) => sum + f.size, 0);
  if (total > MAX_REQUEST_BYTES) {
    res.status(413).json({ error: "This page is too big (limit 25 MB)." });
    return;
  }

  // Stop the AI call if the browser cancels the request.
  const controller = new AbortController();
  res.on("close", () => {
    if (!res.writableEnded) controller.abort();
  });

  try {
    const raw = await getProvider().extractQuestions(
      files.map((f) => ({ mimeType: f.mimetype, data: f.buffer })),
      { explanations: body.data.explanations, signal: controller.signal },
    );
    const questions = raw.map((q) => normalizeQuestion(q, body.data.explanations)).filter((q) => q.question);
    res.json({ page: body.data.page, questions });
  } catch (err) {
    if (controller.signal.aborted) return;
    if (err instanceof ProviderError) {
      console.warn(`[extract-page] page ${body.data.page ?? "?"}: ${err.message}`);
      const status = err.status === 429 ? 429 : 502;
      res.status(status).json({ error: err.message });
      return;
    }
    throw err;
  } finally {
    // Drop references to the image buffers right away.
    for (const f of files) (f as { buffer?: Buffer }).buffer = undefined;
  }
}
