"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { CLASS_LEVELS } from "@/lib/results";

type ActionResult = { ok: boolean; message: string; id?: string };

function ClassPicker({
  idPrefix,
  selected,
}: {
  idPrefix: string;
  selected?: string[];
}) {
  return (
    <fieldset>
      <legend className="label">Classes they teach</legend>
      <div className="flex flex-wrap gap-2">
        {CLASS_LEVELS.map((level) => (
          <label
            key={level}
            className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-primary/15 bg-white px-3 py-2 text-sm font-medium text-primary has-[:checked]:border-primary has-[:checked]:bg-primary has-[:checked]:text-white"
          >
            <input
              id={`${idPrefix}-${level}`}
              type="checkbox"
              name="classes"
              value={level}
              defaultChecked={selected?.includes(level)}
              className="h-4 w-4 accent-primary"
            />
            {level}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export function CreateTeacherForm({
  action,
}: {
  action: (formData: FormData) => Promise<ActionResult>;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [pending, startTransition] = useTransition();

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setMessage("");
    const form = e.currentTarget;
    const fd = new FormData(form);
    startTransition(async () => {
      const result = await action(fd);
      if (result.ok) {
        setMessage(result.message);
        form.reset();
        router.refresh();
      } else {
        setError(result.message);
      }
    });
  }

  if (!open) {
    return (
      <button type="button" onClick={() => setOpen(true)} className="btn-primary">
        + Create teacher account
      </button>
    );
  }

  return (
    <form onSubmit={onSubmit} className="card w-full space-y-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="font-heading text-lg font-bold text-primary">New class teacher</h2>
          <p className="mt-1 text-xs text-primary/50">
            Teachers sign in at /admin/login or /teacher/login and only see the classes
            assigned here.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setOpen(false)}
          className="text-sm font-semibold text-primary/50 hover:text-primary"
        >
          Close
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="t-full_name" className="label">
            Full name *
          </label>
          <input id="t-full_name" name="full_name" required className="input" />
        </div>
        <div>
          <label htmlFor="t-email" className="label">
            Email *
          </label>
          <input id="t-email" name="email" type="email" required className="input" />
        </div>
        <div>
          <label htmlFor="t-password" className="label">
            Temporary password *
          </label>
          <input
            id="t-password"
            name="password"
            type="text"
            minLength={8}
            required
            autoComplete="new-password"
            className="input"
            placeholder="At least 8 characters"
          />
        </div>
        <div>
          <label htmlFor="t-phone" className="label">
            Phone
          </label>
          <input id="t-phone" name="phone" type="tel" className="input" />
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="t-title" className="label">
            Title (optional)
          </label>
          <input
            id="t-title"
            name="title"
            className="input"
            placeholder="e.g. Class Teacher, JSS 2 — Mathematics"
          />
        </div>
      </div>

      <ClassPicker idPrefix="new-teacher" />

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

      <button type="submit" disabled={pending} className="btn-primary disabled:opacity-60">
        {pending ? "Creating…" : "Create teacher account"}
      </button>
    </form>
  );
}

export function TeacherRowActions({
  teacherId,
  teacherName,
  status,
  classes,
  saveClasses,
  promoteClasses,
  resetAction,
  statusAction,
  deleteAction,
}: {
  teacherId: string;
  teacherName: string;
  status: string;
  classes: string[];
  saveClasses: (formData: FormData) => Promise<ActionResult>;
  promoteClasses: () => Promise<ActionResult>;
  resetAction: (formData: FormData) => Promise<ActionResult>;
  statusAction: (status: "active" | "suspended" | "withdrawn") => Promise<ActionResult>;
  deleteAction: () => Promise<ActionResult>;
}) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [pending, startTransition] = useTransition();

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

  function onClasses(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    run(() => saveClasses(fd));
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

  return (
    <details className="mt-3 border-t border-primary/10 pt-3">
      <summary className="cursor-pointer text-xs font-semibold text-accent">Manage access</summary>
      <div className="mt-3 space-y-4">
        <form onSubmit={onClasses} className="space-y-3">
          <ClassPicker idPrefix={`teacher-${teacherId}`} selected={classes} />
          <div className="flex flex-wrap gap-2">
            <button type="submit" disabled={pending} className="btn-outline !px-3 !py-2 disabled:opacity-60">
              Save classes
            </button>
            <button
              type="button"
              disabled={pending}
              onClick={() => {
                if (
                  !window.confirm(
                    `Move ${teacherName}'s classes up one level? For example, Basic 1 becomes Basic 2.`,
                  )
                ) {
                  return;
                }
                run(promoteClasses);
              }}
              className="btn-outline !px-3 !py-2 text-xs disabled:opacity-60"
            >
              Move classes up one
            </button>
          </div>
        </form>

        <form onSubmit={onReset} className="flex flex-wrap items-end gap-2">
          <div className="min-w-[180px] flex-1">
            <label htmlFor={`tpw-${teacherId}`} className="label">
              Reset password
            </label>
            <input
              id={`tpw-${teacherId}`}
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
          {status === "active" ? (
            <>
              <button
                type="button"
                disabled={pending}
                onClick={() => {
                  if (
                    !window.confirm(
                      `Suspend ${teacherName}? They lose access to the portal until you restore them. Their classes stay assigned.`,
                    )
                  ) {
                    return;
                  }
                  run(() => statusAction("suspended"));
                }}
                className="text-xs font-semibold text-amber-800 hover:underline disabled:opacity-50"
              >
                Suspend teacher
              </button>
              <button
                type="button"
                disabled={pending}
                onClick={() => {
                  if (!window.confirm(`Mark ${teacherName} as withdrawn?`)) return;
                  run(() => statusAction("withdrawn"));
                }}
                className="text-xs font-semibold text-primary hover:underline disabled:opacity-50"
              >
                Mark withdrawn
              </button>
            </>
          ) : (
            <button
              type="button"
              disabled={pending}
              onClick={() => run(() => statusAction("active"))}
              className="text-xs font-semibold text-green-800 hover:underline disabled:opacity-50"
            >
              Restore access
            </button>
          )}
          <button
            type="button"
            disabled={pending}
            onClick={() => {
              if (!window.confirm(`Delete ${teacherName}'s teacher account?`)) return;
              run(deleteAction);
            }}
            className="text-xs font-semibold text-red-700 hover:underline disabled:opacity-50"
          >
            Delete this teacher account
          </button>
        </div>
      </div>
    </details>
  );
}
