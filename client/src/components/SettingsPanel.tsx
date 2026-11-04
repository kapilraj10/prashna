import type { ReactNode } from "react";
import { CATEGORIES, DIFFICULTIES, type Settings } from "../lib/types";
import { Card, inputClass, selectClass } from "./ui";

function Field({ label, children, hint }: { label: string; children: ReactNode; hint?: string }) {
  return (
    <label className="block">
      <span className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-xs text-slate-500">{hint}</span>}
    </label>
  );
}

function Toggle({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="flex cursor-pointer items-center justify-between gap-3 rounded-lg px-1 py-1.5">
      <span className="text-sm">{label}</span>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative h-6 w-11 shrink-0 rounded-full transition ${checked ? "bg-indigo-600" : "bg-slate-300 dark:bg-slate-700"}`}
      >
        <span className={`absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white shadow transition ${checked ? "translate-x-5" : ""}`} />
      </button>
    </label>
  );
}

export function SettingsPanel({ settings, onChange }: { settings: Settings; onChange: (s: Settings) => void }) {
  const set = <K extends keyof Settings>(key: K, value: Settings[K]) => onChange({ ...settings, [key]: value });
  const num = (key: "duration" | "marks" | "timePerQuestion", v: string, min: number) => {
    const n = Number(v);
    set(key, Number.isFinite(n) && n >= min ? (key === "marks" ? n : Math.round(n)) : min);
  };

  return (
    <Card>
      <h2 className="mb-3 font-semibold">Settings</h2>
      <div className="space-y-3">
        <Field label="Quiz title prefix" hint={`Quiz title = "${settings.titlePrefix} - Physics" and so on`}>
          <input className={inputClass} value={settings.titlePrefix} onChange={(e) => set("titlePrefix", e.target.value)} />
        </Field>
        <Field label="Description">
          <input className={inputClass} value={settings.description} onChange={(e) => set("description", e.target.value)} />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Exam type">
            <input className={inputClass} value={settings.examType} onChange={(e) => set("examType", e.target.value)} />
          </Field>
          <Field label="Difficulty">
            <select
              className={`${selectClass} w-full py-2`}
              value={settings.difficulty}
              onChange={(e) => set("difficulty", e.target.value as Settings["difficulty"])}
            >
              {DIFFICULTIES.map((d) => (
                <option key={d}>{d}</option>
              ))}
            </select>
          </Field>
          <Field label="Duration (min)">
            <input type="number" min={1} className={inputClass} value={settings.duration} onChange={(e) => num("duration", e.target.value, 1)} />
          </Field>
          <Field label="Marks">
            <input type="number" min={0} step="0.25" className={inputClass} value={settings.marks} onChange={(e) => num("marks", e.target.value, 0)} />
          </Field>
          <Field label="Time per question (sec)">
            <input
              type="number"
              min={1}
              className={inputClass}
              value={settings.timePerQuestion}
              onChange={(e) => num("timePerQuestion", e.target.value, 1)}
            />
          </Field>
          <Field label="MAT questions">
            <select
              className={`${selectClass} w-full py-2`}
              value={settings.matMapping}
              onChange={(e) => set("matMapping", e.target.value as Settings["matMapping"])}
            >
              <option value="skip">Skip</option>
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  Put in {c}
                </option>
              ))}
            </select>
          </Field>
        </div>
        <div className="divide-y divide-slate-100 border-t border-slate-100 pt-1 dark:divide-slate-800 dark:border-slate-800">
          <Toggle label="Premium quiz" checked={settings.isPremium} onChange={(v) => set("isPremium", v)} />
          <Toggle label="Negative marking" checked={settings.negativeMarking} onChange={(v) => set("negativeMarking", v)} />
          <Toggle label="Write explanations" checked={settings.explanations} onChange={(v) => set("explanations", v)} />
          <Toggle label="Skip questions with figures" checked={settings.skipFigures} onChange={(v) => set("skipFigures", v)} />
        </div>
      </div>
    </Card>
  );
}
