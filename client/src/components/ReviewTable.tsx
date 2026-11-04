import { memo, useMemo, useState } from "react";
import { canInclude, isIncluded, rowCategory, rowStatus } from "../lib/rows";
import { CATEGORIES, LETTERS, type Answer, type Category, type ReviewRow, type RowStatus, type Settings } from "../lib/types";
import { Button, Card, inputClass, selectClass } from "./ui";

const statusStyle: Record<RowStatus, string> = {
  OK: "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-200",
  "Needs figure": "bg-sky-100 text-sky-800 dark:bg-sky-900/40 dark:text-sky-200",
  "Missing answer": "bg-rose-100 text-rose-800 dark:bg-rose-900/40 dark:text-rose-200",
  "Missing category": "bg-rose-100 text-rose-800 dark:bg-rose-900/40 dark:text-rose-200",
  "Not enough options": "bg-rose-100 text-rose-800 dark:bg-rose-900/40 dark:text-rose-200",
  "Skipped (MAT)": "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300",
};

type Filter = "all" | "included" | "fix" | "figure" | "excluded";

const FILTERS: { key: Filter; label: string }[] = [
  { key: "all", label: "All" },
  { key: "included", label: "Going to Excel" },
  { key: "fix", label: "Need fixing" },
  { key: "figure", label: "Figures" },
  { key: "excluded", label: "Not included" },
];

type Patch = Partial<Omit<ReviewRow, "id">>;

interface Props {
  rows: ReviewRow[];
  settings: Settings;
  onUpdate: (id: string, patch: Patch) => void;
  onIncludeAll: (include: boolean) => void;
}

export function ReviewTable({ rows, settings, onUpdate, onIncludeAll }: Props) {
  const [filter, setFilter] = useState<Filter>("all");
  const [query, setQuery] = useState("");

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return rows.filter((r) => {
      const st = rowStatus(r, settings);
      const inc = isIncluded(r, settings);
      if (filter === "included" && !inc) return false;
      if (filter === "fix" && canInclude(st)) return false;
      if (filter === "fix" && st === "Skipped (MAT)") return false;
      if (filter === "figure" && !r.needsFigure) return false;
      if (filter === "excluded" && inc) return false;
      if (q && !`${r.number} ${r.question} ${r.options.join(" ")}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [rows, settings, filter, query]);

  return (
    <Card className="p-0 sm:p-0">
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 p-3 dark:border-slate-800">
        <div className="flex flex-wrap gap-1">
          {FILTERS.map((f) => (
            <button
              key={f.key}
              type="button"
              onClick={() => setFilter(f.key)}
              className={`rounded-full px-3 py-1 text-xs font-medium transition ${
                filter === f.key
                  ? "bg-indigo-600 text-white"
                  : "bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
        <input
          className={`${inputClass} ml-auto max-w-56 py-1.5`}
          placeholder="Search questions…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <Button variant="ghost" className="px-2 py-1 text-xs" onClick={() => onIncludeAll(true)}>
          Tick all
        </Button>
        <Button variant="ghost" className="px-2 py-1 text-xs" onClick={() => onIncludeAll(false)}>
          Untick all
        </Button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[860px] text-sm">
          <thead className="bg-slate-50 text-left text-xs text-slate-500 uppercase dark:bg-slate-900/60 dark:text-slate-400">
            <tr>
              <th className="w-20 px-3 py-2">No.</th>
              <th className="w-12 px-2 py-2">Use</th>
              <th className="w-40 px-2 py-2">Category</th>
              <th className="px-2 py-2">Question</th>
              <th className="w-20 px-2 py-2">Answer</th>
              <th className="w-36 px-3 py-2">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {visible.map((r) => (
              <Row key={r.id} row={r} settings={settings} onUpdate={onUpdate} />
            ))}
            {visible.length === 0 && (
              <tr>
                <td colSpan={6} className="px-3 py-10 text-center text-slate-500">
                  No questions here.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </Card>
  );
}

const Row = memo(function Row({
  row,
  settings,
  onUpdate,
}: {
  row: ReviewRow;
  settings: Settings;
  onUpdate: (id: string, patch: Patch) => void;
}) {
  const [editing, setEditing] = useState(false);
  const status = rowStatus(row, settings);
  const included = isIncluded(row, settings);
  const cat = rowCategory(row, settings);
  const answerIdx = row.answer ? "ABCD".indexOf(row.answer) : -1;
  const update = (patch: Patch) => onUpdate(row.id, { ...patch, edited: true });

  return (
    <tr className={`align-top ${included ? "" : "bg-slate-50/70 dark:bg-slate-900/40"}`}>
      <td className="px-3 py-3">
        <div className="font-semibold tabular-nums">{row.number}</div>
        <div className="text-xs text-slate-500">page {row.page}</div>
      </td>
      <td className="px-2 py-3">
        <input
          type="checkbox"
          className="h-4 w-4 accent-indigo-600"
          checked={included}
          disabled={!canInclude(status)}
          title={canInclude(status) ? "Include in Excel" : "Fix this row first"}
          onChange={(e) => update({ includeOverride: e.target.checked })}
        />
      </td>
      <td className="px-2 py-3">
        <select
          className={`${selectClass} w-full`}
          value={cat === "skip" ? "" : cat}
          onChange={(e) => update({ categoryOverride: e.target.value as Category | "" })}
        >
          <option value="">{cat === "skip" ? "— MAT (skip) —" : "— choose —"}</option>
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
        <div className="mt-1 text-xs text-slate-500">{row.section || "no section"}</div>
      </td>
      <td className="px-2 py-3">
        {editing ? (
          <div className="space-y-1.5">
            <textarea
              className={`${inputClass} min-h-20`}
              value={row.question}
              onChange={(e) => update({ question: e.target.value })}
            />
            {row.options.map((o, i) => (
              <div key={i} className="flex items-center gap-2">
                <span className="w-4 text-xs font-semibold text-slate-500">{LETTERS[i]}</span>
                <input
                  className={`${inputClass} py-1`}
                  value={o}
                  onChange={(e) => {
                    const options = [...row.options] as ReviewRow["options"];
                    options[i] = e.target.value;
                    update({ options });
                  }}
                />
              </div>
            ))}
            {settings.explanations && (
              <input
                className={`${inputClass} py-1`}
                placeholder="Explanation"
                value={row.explanation}
                onChange={(e) => update({ explanation: e.target.value })}
              />
            )}
            <label className="flex items-center gap-2 text-xs">
              <input
                type="checkbox"
                className="accent-indigo-600"
                checked={row.needsFigure}
                onChange={(e) => update({ needsFigure: e.target.checked, includeOverride: undefined })}
              />
              Needs a figure
            </label>
            <Button className="px-2 py-1 text-xs" onClick={() => setEditing(false)}>
              Done
            </Button>
          </div>
        ) : (
          <div className="group">
            <p className="whitespace-pre-wrap">{row.question || <em className="text-slate-400">No question text</em>}</p>
            <ol className="mt-1.5 grid gap-1 sm:grid-cols-2">
              {row.options.map((o, i) => (
                <li
                  key={i}
                  className={`rounded-md px-2 py-1 text-[13px] ${
                    i === answerIdx
                      ? "bg-emerald-100 font-medium text-emerald-900 ring-1 ring-emerald-300 dark:bg-emerald-900/40 dark:text-emerald-100 dark:ring-emerald-700"
                      : "bg-slate-50 dark:bg-slate-800/60"
                  }`}
                >
                  <span className="mr-1 font-semibold text-slate-500">{LETTERS[i]}.</span>
                  {o || <em className="text-slate-400">empty</em>}
                </li>
              ))}
            </ol>
            {settings.explanations && row.explanation && (
              <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">💡 {row.explanation}</p>
            )}
            <button
              type="button"
              onClick={() => setEditing(true)}
              className="mt-1 text-xs font-medium text-indigo-600 hover:underline dark:text-indigo-400"
            >
              Edit
            </button>
          </div>
        )}
      </td>
      <td className="px-2 py-3">
        <select
          className={selectClass}
          value={row.answer}
          onChange={(e) => update({ answer: e.target.value as Answer })}
        >
          <option value="">—</option>
          {LETTERS.map((l) => (
            <option key={l}>{l}</option>
          ))}
        </select>
      </td>
      <td className="px-3 py-3">
        <span className={`inline-block rounded-full px-2 py-0.5 text-xs font-medium ${statusStyle[status]}`}>{status}</span>
      </td>
    </tr>
  );
});
