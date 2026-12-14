"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";

type ActionResult = { ok: boolean; message: string };
type StudentOption = { id: string; full_name: string; class_level: string };

export function ParentRowActions({
  parentId,
  parentName,
  status,
  linked,
  students,
  linkAction,
  unlinkAction,
  resetAction,
  statusAction,
  deleteAction,
}: {
  parentId: string;
  parentName: string;
  status: string;
  linked: { student_id: string; full_name: string; class_level: string; relationship: string }[];
  students: StudentOption[];
  linkAction: (formData: FormData) => Promise<ActionResult>;
  unlinkAction: (studentId: string) => Promise<ActionResult>;
  resetAction: (formData: FormData) => Promise<ActionResult>;
  statusAction: (status: "active" | "blocked") => Promise<ActionResult>;
  deleteAction: () => Promise<ActionResult>;
}) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [pending, startTransition] = useTransition();

  const linkedIds = new Set(linked.map((l) => l.student_id));
  const available = students.filter((s) => !linkedIds.has(s.id));

  function run(fn: () => Promise<ActionResult>) {
    setError("");
    setMessage("");
    startTransition(async () => {
      const result = await fn();
      if (result.ok) {
        setMessage(result.message);
        router.refresh();
      } else {
        setError(result.message);
      }
    });
  }

  function onLink(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    run(() => linkAction(fd));
  }

  function onReset(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const fd = new FormData(form);
    startTransition(async () => {
      const result = await resetAction(fd);
      if (result.ok) {
        setMessage(result.message);
        form.reset();
      } else {
        setError(result.message);
      }
    });
  }

  function onDelete() {
    if (!window.confirm(`Delete ${parentName}'s parent account? Their login and linked children are removed.`)) {
      return;
    }
    run(deleteAction);
  }

  return (
    <details className="mt-3 border-t border-primary/10 pt-3">
      <summary className="cursor-pointer text-xs font-semibold text-accent">
        Manage access
      </summary>
      <div className="mt-3 space-y-4">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-wide text-primary/50">
            Linked children
          </p>
          {linked.length === 0 ? (
            <p className="mt-1 text-xs text-primary/50">No child linked yet.</p>
          ) : (
            <ul className="mt-1 space-y-1">
              {linked.map((child) => (
                <li key={child.student_id} className="flex items-center justify-between gap-2 text-sm">
                  <span className="text-primary/80">
                    {child.full_name} · {child.class_level}
                  </span>
                  <button
                    type="button"
                    disabled={pending}
                    onClick={() => run(() => unlinkAction(child.student_id))}
                    className="text-xs font-semibold text-red-700 hover:underline disabled:opacity-50"
                  >
                    Unlink
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        {available.length > 0 ? (
          <form onSubmit={onLink} className="flex flex-wrap items-end gap-2">
            <div className="min-w-[180px] flex-1">
              <label htmlFor={`link-${parentId}`} className="label">
                Link another child
              </label>
              <select id={`link-${parentId}`} name="student_id" className="input !py-2" required>
                {available.map((student) => (
                  <option key={student.id} value={student.id}>
                    {student.full_name} — {student.class_level}
                  </option>
                ))}
              </select>
            </div>
            <button type="submit" disabled={pending} className="btn-outline !px-3 !py-2 disabled:opacity-60">
              Link
            </button>
          </form>
        ) : null}

        <form onSubmit={onReset} className="flex flex-wrap items-end gap-2">
          <div className="min-w-[180px] flex-1">
            <label htmlFor={`pw-${parentId}`} className="label">
              Reset password
            </label>
            <input
              id={`pw-${parentId}`}
              name="password"
              type="text"
              minLength={8}
              required
              autoComplete="new-password"
              placeholder="New temporary password"
              className="input !py-2"
            />
          </div>
          <button type="submit" disabled={pending} className="btn-outline !px-3 !py-2 disabled:opacity-60">
            Reset
          </button>
        </form>

        {error ? (
          <p className="rounded-lg bg-red-50 px-3 py-2 text-xs text-red-700" role="alert">
            {error}
          </p>
        ) : null}
        {message ? (
          <p className="rounded-lg bg-green-50 px-3 py-2 text-xs text-green-700" role="status">
            {message}
          </p>
        ) : null}

        <div className="flex flex-wrap items-center gap-4 border-t border-primary/10 pt-3">
          <button
            type="button"
            disabled={pending}
            onClick={() => {
              const blocked = status === "blocked";
              if (
                !blocked &&
                !window.confirm(
                  `Block ${parentName}? They will not be able to sign in or send complaints until you restore access.`,
                )
              ) {
                return;
              }
              run(() => statusAction(blocked ? "active" : "blocked"));
            }}
            className="text-xs font-semibold text-primary hover:underline disabled:opacity-50"
          >
            {status === "blocked" ? "Restore parent access" : "Block this parent"}
          </button>
          <button
            type="button"
            onClick={onDelete}
            disabled={pending}
            className="text-xs font-semibold text-red-700 hover:underline disabled:opacity-50"
          >
            Delete this parent account
          </button>
        </div>
      </div>
    </details>
  );
}
