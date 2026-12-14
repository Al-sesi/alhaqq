"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  CA1_MAX,
  CA2_MAX,
  EXAM_MAX,
  SUBJECT_SUGGESTIONS,
  SUBJECT_TOTAL,
  formatScore,
  gradeFor,
} from "@/lib/results";

export type ExistingScore = {
  subject: string;
  ca1: number | null;
  ca2: number | null;
  exam: number | null;
};

type Row = {
  key: number;
  subject: string;
  ca1: string;
  ca2: string;
  exam: string;
};

type ActionResult = { ok: boolean; message: string };

let nextKey = 1;
const newRow = (score?: ExistingScore): Row => ({
  key: nextKey++,
  subject: score?.subject ?? "",
  ca1: score?.ca1 != null ? String(score.ca1) : "",
  ca2: score?.ca2 != null ? String(score.ca2) : "",
  exam: score?.exam != null ? String(score.exam) : "",
});

function score(raw: string, max: number): { value: number; invalid: boolean } {
  if (raw.trim() === "") return { value: 0, invalid: false };
  const n = Number(raw);
  if (!Number.isFinite(n) || n < 0 || n > max) return { value: 0, invalid: true };
  return { value: n, invalid: false };
}

/**
 * Subject-by-subject score entry (CA1 / CA2 / Exam) with live totals and
 * grades. The whole grid is sent as one payload so a teacher can save a
 * complete draft or publish the term in a single step.
 */
export function ResultEntryGrid({
  studentId,
  session,
  term,
  existing,
  action,
}: {
  studentId: string;
  session: string;
  term: string;
  existing: ExistingScore[];
  action: (formData: FormData) => Promise<ActionResult>;
}) {
  const router = useRouter();
  const [rows, setRows] = useState<Row[]>(() =>
    existing.length > 0 ? existing.map((r) => newRow(r)) : [newRow()],
  );
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [pending, startTransition] = useTransition();

  function update(key: number, field: keyof Omit<Row, "key">, value: string) {
    setRows((current) =>
      current.map((row) => (row.key === key ? { ...row, [field]: value } : row)),
    );
  }

  function addRow() {
    if (rows.length >= 20) return;
    setRows((current) => [...current, newRow()]);
  }

  function removeRow(key: number) {
    setRows((current) => {
      const next = current.filter((row) => row.key !== key);
      return next.length > 0 ? next : [newRow()];
    });
  }

  const totals = useMemo(() => {
    let total = 0;
    let counted = 0;
    for (const row of rows) {
      if (!row.subject.trim()) continue;
      total +=
        score(row.ca1, CA1_MAX).value +
        score(row.ca2, CA2_MAX).value +
        score(row.exam, EXAM_MAX).value;
      counted += 1;
    }
    return {
      subjects: counted,
      total,
      average: counted > 0 ? total / counted : 0,
    };
  }, [rows]);

  function submit(intent: "draft" | "publish") {
    setError("");
    setMessage("");

    const cleaned = rows
      .map((row) => ({
        subject: row.subject.trim().replace(/\s+/g, " "),
        ca1Raw: row.ca1,
        ca2Raw: row.ca2,
        examRaw: row.exam,
      }))
      .filter((row) => row.subject || row.ca1Raw || row.ca2Raw || row.examRaw);

    if (cleaned.length === 0) {
      setError("Add at least one subject with its scores.");
      return;
    }

    const seen = new Set<string>();
    const payload = [];
    for (const row of cleaned) {
      if (!row.subject) {
        setError("Every row with a score needs a subject name.");
        return;
      }
      const key = row.subject.toLowerCase();
      if (seen.has(key)) {
        setError(`“${row.subject}” appears more than once.`);
        return;
      }
      seen.add(key);

      const ca1 = score(row.ca1Raw, CA1_MAX);
      const ca2 = score(row.ca2Raw, CA2_MAX);
      const exam = score(row.examRaw, EXAM_MAX);
      if (ca1.invalid || ca2.invalid || exam.invalid) {
        setError(
          `Scores for “${row.subject}” must be between 0 and ${CA1_MAX} for CA1, ` +
            `0 and ${CA2_MAX} for CA2, and 0 and ${EXAM_MAX} for the exam.`,
        );
        return;
      }
      payload.push({ subject: row.subject, ca1: ca1.value, ca2: ca2.value, exam: exam.value });
    }

    const fd = new FormData();
    fd.set("student_id", studentId);
    fd.set("session", session);
    fd.set("term", term);
    fd.set("rows", JSON.stringify(payload));
    fd.set("intent", intent);

    startTransition(async () => {
      const result = await action(fd);
      if (result.ok) {
        setMessage(result.message);
        router.refresh();
      } else {
        setError(result.message);
      }
    });
  }

  return (
    <form
      onSubmit={(e) => e.preventDefault()}
      className="space-y-4"
      aria-label="Result entry"
    >
      <datalist id="subject-suggestions">
        {SUBJECT_SUGGESTIONS.map((subject) => (
          <option key={subject} value={subject} />
        ))}
      </datalist>

      <div className="space-y-3">
        {rows.map((row, index) => {
          const ca1 = score(row.ca1, CA1_MAX);
          const ca2 = score(row.ca2, CA2_MAX);
          const exam = score(row.exam, EXAM_MAX);
          const total = ca1.value + ca2.value + exam.value;
          const grade = gradeFor(total);
          return (
            <div
              key={row.key}
              className="rounded-xl border border-primary/10 bg-white p-3 shadow-sm"
            >
              <div className="flex items-center gap-2">
                <div className="min-w-0 flex-1">
                  <label
                    htmlFor={`subject-${row.key}`}
                    className="text-[10px] font-semibold uppercase tracking-wide text-primary/50"
                  >
                    Subject {index + 1}
                  </label>
                  <input
                    id={`subject-${row.key}`}
                    type="text"
                    list="subject-suggestions"
                    value={row.subject}
                    onChange={(e) => update(row.key, "subject", e.target.value)}
                    placeholder="Type or pick a subject"
                    className="input !py-2"
                    maxLength={80}
                  />
                </div>
                <button
                  type="button"
                  onClick={() => removeRow(row.key)}
                  aria-label={`Remove ${row.subject || `subject ${index + 1}`}`}
                  className="mt-5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-primary/40 hover:bg-red-50 hover:text-red-600"
                >
                  ×
                </button>
              </div>

              <div className="mt-2 grid grid-cols-3 gap-2 sm:grid-cols-[repeat(3,minmax(0,1fr))_auto]">
                <ScoreInput
                  label={`CA1 / ${CA1_MAX}`}
                  value={row.ca1}
                  max={CA1_MAX}
                  invalid={ca1.invalid}
                  onChange={(v) => update(row.key, "ca1", v)}
                />
                <ScoreInput
                  label={`CA2 / ${CA2_MAX}`}
                  value={row.ca2}
                  max={CA2_MAX}
                  invalid={ca2.invalid}
                  onChange={(v) => update(row.key, "ca2", v)}
                />
                <ScoreInput
                  label={`Exam / ${EXAM_MAX}`}
                  value={row.exam}
                  max={EXAM_MAX}
                  invalid={exam.invalid}
                  onChange={(v) => update(row.key, "exam", v)}
                />
                <div className="col-span-3 flex items-center justify-between gap-3 rounded-lg bg-secondary-light px-3 py-2 sm:col-span-1 sm:min-w-[132px] sm:flex-col sm:items-end sm:justify-center sm:gap-0.5">
                  <span className="text-[10px] font-semibold uppercase tracking-wide text-primary/50">
                    Total / {SUBJECT_TOTAL}
                  </span>
                  <span className="font-heading text-lg font-bold text-primary">
                    {formatScore(total)}
                  </span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${grade.className}`}
                  >
                    {grade.grade} · {grade.remark}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <button
        type="button"
        onClick={addRow}
        disabled={rows.length >= 20}
        className="w-full rounded-xl border-2 border-dashed border-primary/20 px-4 py-3 text-sm font-semibold text-primary/70 hover:border-primary/40 hover:text-primary disabled:opacity-50"
      >
        + Add another subject
      </button>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-primary px-4 py-3 text-white">
        <div className="flex flex-wrap gap-x-5 gap-y-1 text-xs">
          <span>
            <span className="text-white/60">Subjects: </span>
            <span className="font-bold">{totals.subjects}</span>
          </span>
          <span>
            <span className="text-white/60">Total: </span>
            <span className="font-bold">{formatScore(totals.total)}</span>
          </span>
          <span>
            <span className="text-white/60">Average: </span>
            <span className="font-bold">{formatScore(totals.average)}%</span>
          </span>
          <span>
            <span className="text-white/60">Grade: </span>
            <span className="font-bold">
              {totals.subjects > 0 ? gradeFor(totals.average).grade : "—"}
            </span>
          </span>
        </div>
      </div>

      {error ? (
        <p className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">
          {error}
        </p>
      ) : null}
      {message ? (
        <p className="rounded-lg bg-green-50 px-4 py-3 text-sm text-green-700" role="status">
          {message}
        </p>
      ) : null}

      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
        <button
          type="button"
          onClick={() => submit("draft")}
          disabled={pending}
          className="btn-outline w-full disabled:opacity-60 sm:w-auto"
        >
          {pending ? "Saving…" : "Save as draft"}
        </button>
        <button
          type="button"
          onClick={() => submit("publish")}
          disabled={pending}
          className="btn-primary w-full disabled:opacity-60 sm:w-auto"
        >
          Publish to parents
        </button>
      </div>
      <p className="text-xs text-primary/50">
        Drafts stay private. Once published, the scores appear on the parent and
        student portals, and on the printed report sheet.
      </p>
    </form>
  );
}

function ScoreInput({
  label,
  value,
  max,
  invalid,
  onChange,
}: {
  label: string;
  value: string;
  max: number;
  invalid: boolean;
  onChange: (value: string) => void;
}) {
  return (
    <label className="block">
      <span className="mb-1 block text-[10px] font-semibold uppercase tracking-wide text-primary/50">
        {label}
      </span>
      <input
        type="number"
        inputMode="decimal"
        min={0}
        max={max}
        step={0.5}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="0"
        aria-invalid={invalid || undefined}
        className={`w-full rounded-lg border bg-white px-2 py-2 text-center text-sm font-semibold text-primary focus:border-accent focus:outline-none ${
          invalid ? "border-red-400 bg-red-50" : "border-primary/20"
        }`}
      />
    </label>
  );
}
