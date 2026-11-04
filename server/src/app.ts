import express, { type ErrorRequestHandler } from "express";
import multer from "multer";
import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { buildXlsxRouter } from "./routes/buildXlsx.js";
import { extractRouter } from "./routes/extract.js";

export function createApp() {
  const app = express();
  app.disable("x-powered-by");

  // Allow the React app (on another port or domain) to call the API.
  const allowedOrigins = (process.env.CORS_ORIGIN ?? "http://localhost:5173")
    .split(",")
    .map((o) => o.trim().replace(/\/+$/, ""))
    .filter(Boolean);
  app.use("/api", (req, res, next) => {
    const origin = req.headers.origin;
    if (origin && (allowedOrigins.includes("*") || allowedOrigins.includes(origin))) {
      res.setHeader("Access-Control-Allow-Origin", origin);
      res.setHeader("Vary", "Origin");
      res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
      res.setHeader("Access-Control-Allow-Headers", "Content-Type");
      res.setHeader("Access-Control-Expose-Headers", "Content-Disposition");
      res.setHeader("Access-Control-Max-Age", "600");
    }
    if (req.method === "OPTIONS") {
      res.sendStatus(204);
      return;
    }
    next();
  });

  app.use(express.json({ limit: "10mb" }));

  app.get("/api/health", (_req, res) => {
    res.json({ ok: true, provider: process.env.AI_PROVIDER ?? "gemini", hasKey: Boolean(process.env.GEMINI_API_KEY) });
  });
  app.use("/api", extractRouter);
  app.use("/api", buildXlsxRouter);
  app.use("/api", (_req, res) => {
    res.status(404).json({ error: "Not found" });
  });

  // In production, serve the built React app.
  const here = path.dirname(fileURLToPath(import.meta.url));
  const clientDist = process.env.CLIENT_DIST ?? path.resolve(here, "../../client/dist");
  if (existsSync(clientDist)) {
    app.use(express.static(clientDist));
    app.get(/^(?!\/api).*/, (_req, res) => res.sendFile(path.join(clientDist, "index.html")));
  }

  const onError: ErrorRequestHandler = (err, _req, res, _next) => {
    if (err instanceof multer.MulterError) {
      const msg = err.code === "LIMIT_FILE_SIZE" ? "This page is too big (limit 25 MB)." : `Upload error: ${err.message}`;
      res.status(err.code === "LIMIT_FILE_SIZE" ? 413 : 400).json({ error: msg });
      return;
    }
    if (err?.type === "entity.too.large") {
      res.status(413).json({ error: "Request is too big." });
      return;
    }
    if (err?.type === "entity.parse.failed") {
      res.status(400).json({ error: "Invalid JSON." });
      return;
    }
    if (typeof err?.status === "number" && err.status >= 400 && err.status < 500) {
      res.status(err.status).json({ error: err.message });
      return;
    }
    console.error(err);
    const message = err instanceof Error ? err.message : "Server error";
    res.status(500).json({ error: message });
  };
  app.use(onError);
  return app;
}
