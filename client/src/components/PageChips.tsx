import type { PageStatus } from "../lib/types";
import { Button, Card } from "./ui";

const chipStyle: Record<PageStatus["state"], string> = {
  waiting: "bg-slate-100 text-slate-600 ring-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:ring-slate-700",
  running: "bg-amber-100 text-amber-800 ring-amber-200 dark:bg-amber-900/40 dark:text-amber-200 dark:ring-amber-800",
  done: "bg-emerald-100 text-emerald-800 ring-emerald-200 dark:bg-emerald-900/40 dark:text-emerald-200 dark:ring-emerald-800",
  error: "bg-rose-100 text-rose-800 ring-rose-200 dark:bg-rose-900/40 dark:text-rose-200 dark:ring-rose-800",
};

interface Props {
  fileName: string;
  pages: PageStatus[];
  running: boolean;
  onStop: () => void;
  onRetryFailed: () => void;
  onContinue: () => void;
  onNewFile: () => void;
}

export function PageChips({ fileName, pages, running, onStop, onRetryFailed, onContinue, onNewFile }: Props) {
  const done = pages.filter((p) => p.state === "done").length;
  const failed = pages.filter((p) => p.state === "error").length;
  const waiting = pages.filter((p) => p.state === "waiting").length;
  const pct = pages.length ? Math.round((done / pages.length) * 100) : 0;

  return (
    <Card>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <h2 className="truncate font-semibold" title={fileName}>
            {fileName}
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            {done} of {pages.length} pages done{failed ? ` · ${failed} failed` : ""}
            {running ? " · working…" : ""}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {running && (
            <Button variant="danger" onClick={onStop}>
              Stop
            </Button>
          )}
          {!running && waiting > 0 && (
            <Button variant="primary" onClick={onContinue}>
              Continue ({waiting})
            </Button>
          )}
          {!running && failed > 0 && (
            <Button variant="primary" onClick={onRetryFailed}>
              Retry failed pages ({failed})
            </Button>
          )}
          <Button variant="ghost" onClick={onNewFile} disabled={running}>
            New PDF
          </Button>
        </div>
      </div>
      <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
        <div className="h-full bg-indigo-500 transition-all" style={{ width: `${pct}%` }} />
      </div>
      <div className="mt-3 flex max-h-40 flex-wrap gap-1.5 overflow-y-auto">
        {pages.map((p) => (
          <span
            key={p.page}
            title={p.error ?? (p.state === "done" ? `${p.count ?? 0} questions` : p.state)}
            className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium ring-1 ${chipStyle[p.state]}`}
          >
            {p.state === "running" && <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-current" />}
            P{p.page}
            <span className="opacity-70">
              {p.state === "done" ? `· ${p.count ?? 0}` : p.state === "error" ? "· error" : p.state === "running" ? "· running" : "· waiting"}
            </span>
          </span>
        ))}
      </div>
    </Card>
  );
}
