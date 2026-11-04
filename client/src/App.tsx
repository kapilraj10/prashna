import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { PageChips } from "./components/PageChips";
import { ReviewTable } from "./components/ReviewTable";
import { SettingsPanel } from "./components/SettingsPanel";
import { SummaryTiles, type Summary } from "./components/SummaryTiles";
import { Button, Card } from "./components/ui";
import { UploadZone } from "./components/UploadZone";
import { buildXlsx, downloadBlob, extractPage } from "./lib/api";
import { apiUrl } from "./lib/config";
import { openPdf, renderPageImages, type PdfDoc } from "./lib/pdf";
import { isFixable, isIncluded, mergeResults, rowStatus, toQuizRows } from "./lib/rows";
import { loadSettings, prefixWithYearFrom, saveSettings } from "./lib/settings";
import type { ExtractedQuestion, PageStatus, ReviewRow, Settings } from "./lib/types";

const CONCURRENCY = 2;

function useTheme() {
  const [dark, setDark] = useState(() => document.documentElement.classList.contains("dark"));
  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
    localStorage.setItem("theme", dark ? "dark" : "light");
  }, [dark]);
  return [dark, setDark] as const;
}

export default function App() {
  const [dark, setDark] = useTheme();
  const [settings, setSettings] = useState<Settings>(loadSettings);
  const [file, setFile] = useState<File | null>(null);
  const [pages, setPages] = useState<PageStatus[]>([]);
  const [rows, setRows] = useState<ReviewRow[]>([]);
  const [running, setRunning] = useState(false);
  const [loadError, setLoadError] = useState("");
  const [downloading, setDownloading] = useState(false);
  const [downloadError, setDownloadError] = useState("");
  const [serverWarning, setServerWarning] = useState("");

  const docRef = useRef<PdfDoc | null>(null);
  const resultsRef = useRef(new Map<number, ExtractedQuestion[]>());
  const abortRef = useRef<AbortController | null>(null);
  const settingsRef = useRef(settings);
  settingsRef.current = settings;

  useEffect(() => saveSettings(settings), [settings]);

  useEffect(() => {
    fetch(apiUrl("/api/health"))
      .then((r) => r.json())
      .then((h: { hasKey?: boolean }) => {
        if (h.hasKey === false) setServerWarning("The server has no GEMINI_API_KEY. Add it to the .env file and restart the server.");
      })
      .catch(() => setServerWarning("Cannot reach the server. Is it running?"));
  }, []);

  const setPage = useCallback((page: number, patch: Omit<PageStatus, "page">) => {
    setPages((prev) => prev.map((p) => (p.page === page ? { page, ...patch } : p)));
  }, []);

  const runPages = useCallback(
    async (pageNumbers: number[]) => {
      const doc = docRef.current;
      if (!doc || abortRef.current || pageNumbers.length === 0) return;
      const ctrl = new AbortController();
      abortRef.current = ctrl;
      setRunning(true);
      setPages((prev) => prev.map((p) => (pageNumbers.includes(p.page) ? { page: p.page, state: "waiting" } : p)));

      const queue = [...pageNumbers];
      const worker = async () => {
        while (queue.length > 0 && !ctrl.signal.aborted) {
          const n = queue.shift()!;
          setPage(n, { state: "running" });
          try {
            const images = await renderPageImages(doc, n);
            if (ctrl.signal.aborted) throw new Error("Stopped");
            const questions = await extractPage(n, images, settingsRef.current.explanations, ctrl.signal);
            resultsRef.current.set(n, questions);
            setPage(n, { state: "done", count: questions.length });
            setRows((prev) => mergeResults(resultsRef.current, prev));
          } catch (err) {
            const message = ctrl.signal.aborted ? "Stopped" : err instanceof Error ? err.message : String(err);
            setPage(n, { state: "error", error: message });
          }
        }
      };
      await Promise.all(Array.from({ length: CONCURRENCY }, worker));
      abortRef.current = null;
      setRunning(false);
    },
    [setPage],
  );

  async function handleFile(f: File) {
    setLoadError("");
    try {
      const doc = await openPdf(f);
      await docRef.current?.loadingTask.destroy();
      docRef.current = doc;
      resultsRef.current = new Map();
      setFile(f);
      setRows([]);
      const list = Array.from({ length: doc.numPages }, (_, i) => ({ page: i + 1, state: "waiting" as const }));
      setPages(list);
      setSettings((s) => ({ ...s, titlePrefix: prefixWithYearFrom(f.name, s.titlePrefix) }));
      void runPages(list.map((p) => p.page));
    } catch (err) {
      setLoadError(`Could not open this PDF: ${err instanceof Error ? err.message : String(err)}`);
    }
  }

  function reset() {
    abortRef.current?.abort();
    void docRef.current?.loadingTask.destroy();
    docRef.current = null;
    resultsRef.current = new Map();
    setFile(null);
    setPages([]);
    setRows([]);
  }

  const updateRow = useCallback((id: string, patch: Partial<ReviewRow>) => {
    setRows((prev) => prev.map((r) => (r.id === id ? { ...r, ...patch } : r)));
  }, []);

  const includeAll = useCallback((include: boolean) => {
    setRows((prev) => prev.map((r) => ({ ...r, includeOverride: include, edited: true })));
  }, []);

  const summary: Summary = useMemo(() => {
    const s: Summary = { found: rows.length, included: 0, figures: 0, fixing: 0, mat: 0 };
    for (const r of rows) {
      const st = rowStatus(r, settings);
      const inc = isIncluded(r, settings);
      if (inc) s.included++;
      if (st === "Needs figure" && !inc) s.figures++;
      if (isFixable(st)) s.fixing++;
      if (st === "Skipped (MAT)") s.mat++;
    }
    return s;
  }, [rows, settings]);

  async function download() {
    if (!file) return;
    setDownloadError("");
    setDownloading(true);
    try {
      const { blob, name } = await buildXlsx(file.name, toQuizRows(rows, settings));
      downloadBlob(blob, name);
    } catch (err) {
      setDownloadError(err instanceof Error ? err.message : String(err));
    } finally {
      setDownloading(false);
    }
  }

  const failedPages = pages.filter((p) => p.state === "error").map((p) => p.page);
  const waitingPages = pages.filter((p) => p.state === "waiting").map((p) => p.page);
  const titleMissing = !settings.titlePrefix.trim();

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-10 border-b border-slate-200 bg-white/80 backdrop-blur dark:border-slate-800 dark:bg-slate-950/80">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3">
          <div>
            <h1 className="text-lg font-bold">PDF Quiz Extractor</h1>
            <p className="hidden text-xs text-slate-500 sm:block dark:text-slate-400">
              Turn photographed CEE question pages into an Excel quiz file
            </p>
          </div>
          <Button variant="ghost" onClick={() => setDark(!dark)} aria-label="Switch light or dark mode">
            {dark ? "☀️ Light" : "🌙 Dark"}
          </Button>
        </div>
      </header>

      <main className="mx-auto grid max-w-7xl gap-4 px-4 py-5 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="min-w-0 space-y-4">
          {serverWarning && (
            <div className="rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-900 ring-1 ring-amber-200 dark:bg-amber-950/40 dark:text-amber-200 dark:ring-amber-900">
              {serverWarning}
            </div>
          )}

          {!file ? (
            <>
              <UploadZone onFile={handleFile} />
              {loadError && <p className="text-sm text-rose-600">{loadError}</p>}
              <Card>
                <h2 className="mb-2 font-semibold">How it works</h2>
                <ol className="list-decimal space-y-1 pl-5 text-sm text-slate-600 dark:text-slate-300">
                  <li>Upload a PDF of photographed question pages.</li>
                  <li>Each page is read by the AI. You can watch the progress per page.</li>
                  <li>Check the questions in the table and fix anything marked in red.</li>
                  <li>Click "Download Excel" to get a file ready for import.</li>
                </ol>
              </Card>
            </>
          ) : (
            <>
              <PageChips
                fileName={file.name}
                pages={pages}
                running={running}
                onStop={() => abortRef.current?.abort()}
                onRetryFailed={() => runPages(failedPages)}
                onContinue={() => runPages(waitingPages)}
                onNewFile={reset}
              />
              <SummaryTiles s={summary} />
              <Card className="flex flex-wrap items-center justify-between gap-3">
                <div className="text-sm text-slate-600 dark:text-slate-300">
                  <span className="font-semibold">{summary.included}</span> questions will be written to{" "}
                  <span className="font-mono text-xs">{file.name.replace(/\.pdf$/i, "")}_quiz.xlsx</span>
                  {titleMissing && <span className="block text-rose-600">Set a quiz title prefix in Settings first.</span>}
                  {downloadError && <span className="block text-rose-600">{downloadError}</span>}
                </div>
                <Button
                  variant="primary"
                  onClick={download}
                  disabled={downloading || summary.included === 0 || titleMissing}
                >
                  {downloading ? "Building…" : "Download Excel"}
                </Button>
              </Card>
              {rows.length > 0 ? (
                <ReviewTable rows={rows} settings={settings} onUpdate={updateRow} onIncludeAll={includeAll} />
              ) : (
                <Card className="py-10 text-center text-sm text-slate-500">
                  {running ? "Reading pages… questions will show up here." : "No questions found yet."}
                </Card>
              )}
            </>
          )}
        </div>

        <aside className="lg:sticky lg:top-20 lg:self-start">
          <SettingsPanel settings={settings} onChange={setSettings} />
        </aside>
      </main>
    </div>
  );
}
