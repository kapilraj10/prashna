export interface Summary {
  found: number;
  included: number;
  figures: number;
  fixing: number;
  mat: number;
}

export function SummaryTiles({ s }: { s: Summary }) {
  const tiles = [
    { label: "Questions found", value: s.found, cls: "text-slate-900 dark:text-white" },
    { label: "Going to Excel", value: s.included, cls: "text-emerald-600 dark:text-emerald-400" },
    { label: "Skipped for figures", value: s.figures, cls: "text-sky-600 dark:text-sky-400" },
    { label: "Need fixing", value: s.fixing, cls: "text-rose-600 dark:text-rose-400" },
  ];
  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      {tiles.map((t) => (
        <div key={t.label} className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200 dark:bg-slate-900 dark:ring-slate-800">
          <div className={`text-2xl font-bold tabular-nums ${t.cls}`}>{t.value}</div>
          <div className="text-xs text-slate-500 dark:text-slate-400">{t.label}</div>
        </div>
      ))}
      {s.mat > 0 && (
        <p className="col-span-full text-xs text-slate-500 dark:text-slate-400">
          {s.mat} MAT question{s.mat === 1 ? "" : "s"} skipped. Change "MAT questions" in Settings or pick a category in the table to keep them.
        </p>
      )}
    </div>
  );
}
