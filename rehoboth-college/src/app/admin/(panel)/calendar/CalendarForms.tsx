"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { TERMS } from "@/lib/results";

type ActionResult = { ok: boolean; message: string };

function useAction() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [pending, startTransition] = useTransition();

  function run(fn: () => Promise<ActionResult>, onSuccess?: () => void) {
    setError("");
    setMessage("");
    startTransition(async () => {
      const result = await fn();
      if (result.ok) {
        setMessage(result.message);
        router.refresh();
        onSuccess?.();
      } else {
        setError(result.message);
      }
    });
  }

  return { error, message, pending, run };
}

function Feedback({ error, message }: { error: string; message: string }) {
  if (!error && !message) return null;
  return error ? (
    <p className="rounded-lg bg-red-50 px-3 py-2 text-xs text-red-700" role="alert">
      {error}
    </p>
  ) : (
    <p className="rounded-lg bg-green-50 px-3 py-2 text-xs text-green-700" role="status">
      {message}
    </p>
  );
}

export function NewSessionForm({
  action,
}: {
  action: (formData: FormData) => Promise<ActionResult>;
}) {
  const { error, message, pending, run } = useAction();

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const form = e.currentTarget;
        const fd = new FormData(form);
        run(() => action(fd), () => form.reset());
      }}
      className="card mt-6 space-y-4"
    >
      <div>
        <h2 className="font-heading text-lg font-bold text-primary">Add a session</h2>
        <p className="mt-1 text-xs text-primary/50">
          Example: 2026/2027. A session can only become current on its start date, so it
          is safe to add next year&apos;s dates ahead of time.
        </p>
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <label htmlFor="session-name" className="label">
            Session *
          </label>
          <input
            id="session-name"
            name="name"
            required
            placeholder="2026/2027"
            pattern="\d{4}/\d{4}"
            title="Two years, for example 2026/2027"
            className="input"
          />
        </div>
        <div>
          <label htmlFor="session-start" className="label">
            First day *
          </label>
          <input id="session-start" name="start_date" type="date" required className="input" />
        </div>
        <div>
          <label htmlFor="session-end" className="label">
            Last day *
          </label>
          <input id="session-end" name="end_date" type="date" required className="input" />
        </div>
      </div>
      <label className="inline-flex items-center gap-2 text-sm font-medium text-primary">
        <input type="checkbox" name="make_current" className="h-4 w-4 accent-primary" />
        Make this the current session
      </label>
      <Feedback error={error} message={message} />
      <button type="submit" disabled={pending} className="btn-primary disabled:opacity-60">
        {pending ? "Creating…" : "Create session"}
      </button>
    </form>
  );
}

export function TermForm({
  sessionId,
  termsSet,
  action,
}: {
  sessionId: string;
  termsSet: string[];
  action: (sessionId: string, formData: FormData) => Promise<ActionResult>;
}) {
  const { error, message, pending, run } = useAction();
  const missing = TERMS.filter((t) => !termsSet.includes(t.value));
  const choices = missing.length > 0 ? missing : TERMS;

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const form = e.currentTarget;
        const fd = new FormData(form);
        run(() => action(sessionId, fd), () => form.reset());
      }}
      className="mt-4 rounded-xl bg-cream/70 p-3"
    >
      <p className="text-[10px] font-bold uppercase tracking-wide text-primary/50">
        {missing.length > 0 ? "Add a term" : "Update a term"}
      </p>
      <div className="mt-2 grid gap-2 sm:grid-cols-[140px_1fr_1fr_auto]">
        <select name="term" className="input !py-2" defaultValue={choices[0]?.value}>
          {choices.map((t) => (
            <option key={t.value} value={t.value}>
              {t.label}
            </option>
          ))}
        </select>
        <input name="start_date" type="date" required aria-label="Term start date" className="input !py-2" />
        <input name="end_date" type="date" required aria-label="Term end date" className="input !py-2" />
        <button
          type="submit"
          disabled={pending}
          className="btn-outline !px-3 !py-2 text-xs disabled:opacity-60"
        >
          Save
        </button>
      </div>
      <div className="mt-2">
        <Feedback error={error} message={message} />
      </div>
    </form>
  );
}

export function DeleteTermButton({
  sessionId,
  termId,
  label,
  action,
}: {
  sessionId: string;
  termId: string;
  label: string;
  action: (sessionId: string, termId: string) => Promise<ActionResult>;
}) {
  const { pending, run } = useAction();
  return (
    <button
      type="button"
      disabled={pending}
      onClick={() => run(() => action(sessionId, termId))}
      className="text-[11px] font-semibold text-red-700 hover:underline disabled:opacity-50"
      aria-label={`Remove ${label} dates`}
    >
      Remove
    </button>
  );
}

export function SessionButtons({
  sessionId,
  sessionName,
  isCurrent,
  setCurrentAction,
  deleteAction,
}: {
  sessionId: string;
  sessionName: string;
  isCurrent: boolean;
  setCurrentAction: (sessionId: string) => Promise<ActionResult>;
  deleteAction: (sessionId: string) => Promise<ActionResult>;
}) {
  const { error, message, pending, run } = useAction();

  return (
    <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-primary/10 pt-3">
      {!isCurrent ? (
        <button
          type="button"
          disabled={pending}
          onClick={() => run(() => setCurrentAction(sessionId))}
          className="btn-primary !px-3 !py-2 text-xs disabled:opacity-60"
        >
          Make current
        </button>
      ) : null}
      <button
        type="button"
        disabled={pending}
        onClick={() => {
          if (
            !window.confirm(
              `Delete ${sessionName}? Its term dates are removed too. Students already promoted keep their new class.`,
            )
          ) {
            return;
          }
          run(() => deleteAction(sessionId));
        }}
        className="text-xs font-semibold text-red-700 hover:underline disabled:opacity-50"
      >
        Delete session
      </button>
      <div className="w-full">
        <Feedback error={error} message={message} />
      </div>
    </div>
  );
}

export function PromoteButton({
  action,
}: {
  action: () => Promise<ActionResult>;
}) {
  const { error, message, pending, run } = useAction();

  return (
    <div className="flex flex-col items-end gap-2">
      <button
        type="button"
        disabled={pending}
        onClick={() => {
          if (!window.confirm("Move every active student up one class into the current session?")) {
            return;
          }
          run(action);
        }}
        className="btn-primary !px-4 !py-2.5 disabled:opacity-60"
      >
        {pending ? "Promoting…" : "Run promotion now"}
      </button>
      {error || message ? (
        <div className="max-w-xs text-right">
          <Feedback error={error} message={message} />
        </div>
      ) : null}
    </div>
  );
}
