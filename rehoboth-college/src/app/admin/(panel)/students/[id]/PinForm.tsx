"use client";

import { useState, useTransition } from "react";

type ActionResult = { ok: boolean; message: string };

export function PinForm({
  hasPin,
  setAction,
  clearAction,
}: {
  hasPin: boolean;
  setAction: (formData: FormData) => Promise<ActionResult>;
  clearAction: () => Promise<ActionResult>;
}) {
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
      const result = await setAction(fd);
      if (result.ok) {
        setMessage(result.message);
        form.reset();
      } else {
        setError(result.message);
      }
    });
  }

  function clear() {
    if (!window.confirm("Clear this student's PIN? They will not be able to sign in until a new PIN is set.")) {
      return;
    }
    setError("");
    setMessage("");
    startTransition(async () => {
      const result = await clearAction();
      if (result.ok) setMessage(result.message);
      else setError(result.message);
    });
  }

  return (
    <form onSubmit={onSubmit} className="space-y-3">
      <p className="text-xs text-primary/60">
        {hasPin
          ? "A PIN is set. Setting a new one replaces it immediately."
          : "No PIN yet — this student cannot use the student portal."}
      </p>
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label htmlFor="pin" className="label">
            New PIN
          </label>
          <input
            id="pin"
            name="pin"
            type="password"
            inputMode="numeric"
            pattern="[0-9]*"
            minLength={4}
            maxLength={12}
            required
            autoComplete="new-password"
            className="input"
          />
        </div>
        <div>
          <label htmlFor="pin_confirm" className="label">
            Repeat PIN
          </label>
          <input
            id="pin_confirm"
            name="pin_confirm"
            type="password"
            inputMode="numeric"
            pattern="[0-9]*"
            minLength={4}
            maxLength={12}
            required
            autoComplete="new-password"
            className="input"
          />
        </div>
      </div>
      <p className="text-xs text-primary/50">
        4 to 12 digits. Give it to the student privately — do not write it on the ID card.
      </p>
      {error ? (
        <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700" role="alert">
          {error}
        </p>
      ) : null}
      {message ? (
        <p className="rounded-lg bg-green-50 px-3 py-2 text-sm text-green-700" role="status">
          {message}
        </p>
      ) : null}
      <div className="flex flex-wrap gap-3">
        <button type="submit" disabled={pending} className="btn-primary !px-4 !py-2 disabled:opacity-60">
          {pending ? "Working…" : hasPin ? "Replace PIN" : "Set PIN"}
        </button>
        {hasPin ? (
          <button
            type="button"
            onClick={clear}
            disabled={pending}
            className="rounded-lg px-4 py-2 text-sm font-semibold text-red-700 hover:bg-red-50 disabled:opacity-60"
          >
            Clear PIN
          </button>
        ) : null}
      </div>
    </form>
  );
}
