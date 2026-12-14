"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";

type ActionResult = { ok: boolean; message: string };

export type SheetValues = {
  days_open: number | null;
  days_present: number | null;
  teacher_remark: string | null;
  principal_remark: string | null;
  next_term_begins: string | null;
  published: boolean;
};

/** Attendance, remarks and publication for one student's term report. */
export function ResultSheetForm({
  studentId,
  session,
  term,
  values,
  canWritePrincipalRemark,
  action,
}: {
  studentId: string;
  session: string;
  term: string;
  values: SheetValues | null;
  canWritePrincipalRemark: boolean;
  action: (formData: FormData) => Promise<ActionResult>;
}) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [pending, startTransition] = useTransition();

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setMessage("");
    const fd = new FormData(e.currentTarget);
    fd.set("student_id", studentId);
    fd.set("session", session);
    fd.set("term", term);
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
    <form onSubmit={onSubmit} className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label htmlFor="days_open" className="label">
            Days opened
          </label>
          <input
            id="days_open"
            name="days_open"
            type="number"
            min={0}
            max={400}
            inputMode="numeric"
            placeholder="e.g. 60"
            defaultValue={values?.days_open ?? ""}
            className="input !px-3"
          />
        </div>
        <div>
          <label htmlFor="days_present" className="label">
            Days present
          </label>
          <input
            id="days_present"
            name="days_present"
            type="number"
            min={0}
            max={400}
            inputMode="numeric"
            placeholder="e.g. 58"
            defaultValue={values?.days_present ?? ""}
            className="input !px-3"
          />
        </div>
        <div className="col-span-2">
          <label htmlFor="next_term_begins" className="label">
            Next term begins
          </label>
          <input
            id="next_term_begins"
            name="next_term_begins"
            type="date"
            defaultValue={values?.next_term_begins ?? ""}
            className="input"
          />
        </div>
      </div>

      <div>
        <label htmlFor="teacher_remark" className="label">
          Class teacher&apos;s remark
        </label>
        <textarea
          id="teacher_remark"
          name="teacher_remark"
          rows={3}
          maxLength={600}
          defaultValue={values?.teacher_remark ?? ""}
          placeholder="Leave blank to use an automatic remark based on the average."
          className="input"
        />
      </div>

      {canWritePrincipalRemark ? (
        <div>
          <label htmlFor="principal_remark" className="label">
            Principal&apos;s remark
          </label>
          <textarea
            id="principal_remark"
            name="principal_remark"
            rows={2}
            maxLength={600}
            defaultValue={values?.principal_remark ?? ""}
            className="input"
          />
        </div>
      ) : null}

      <label className="flex items-start gap-3 rounded-xl bg-secondary-light px-4 py-3">
        <input
          type="checkbox"
          name="publish"
          value="yes"
          defaultChecked={values?.published ?? false}
          className="mt-0.5 h-4 w-4 accent-primary"
        />
        <span className="text-sm">
          <span className="font-semibold text-primary">Publish this report sheet</span>
          <span className="mt-0.5 block text-xs text-primary/60">
            Linked parents and the student portal can view and print it. Leave unticked to keep
            the sheet as a draft.
          </span>
        </span>
      </label>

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

      <button type="submit" disabled={pending} className="btn-primary w-full disabled:opacity-60 sm:w-auto">
        {pending ? "Saving…" : "Save report sheet"}
      </button>
    </form>
  );
}
