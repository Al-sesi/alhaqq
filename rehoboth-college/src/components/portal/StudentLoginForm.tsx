"use client";

import { useState, useTransition } from "react";

export function StudentLoginForm({
  action,
}: {
  action: (formData: FormData) => Promise<{ error?: string }>;
}) {
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    const fd = new FormData(e.currentTarget);
    startTransition(async () => {
      const result = await action(fd);
      if (result?.error) setError(result.error);
    });
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4 rounded-2xl bg-white p-6 shadow-xl">
      <div>
        <label htmlFor="student-admission" className="label">
          Admission number
        </label>
        <input
          id="student-admission"
          name="admission_no"
          type="text"
          required
          autoComplete="username"
          placeholder="e.g. AHS/2026/001"
          className="input"
        />
      </div>
      <div>
        <label htmlFor="student-pin" className="label">
          Portal PIN
        </label>
        <input
          id="student-pin"
          name="pin"
          type="password"
          inputMode="numeric"
          pattern="[0-9]*"
          required
          autoComplete="current-password"
          className="input"
        />
        <p className="mt-1 text-xs text-primary/50">
          Your PIN is issued by the school office. It is not your date of birth.
        </p>
      </div>
      {error ? (
        <p className="rounded-lg bg-red-50 px-4 py-2 text-sm text-red-700" role="alert">
          {error}
        </p>
      ) : null}
      <button type="submit" disabled={pending} className="btn-primary w-full disabled:opacity-60">
        {pending ? "Signing in…" : "Open my ID card"}
      </button>
    </form>
  );
}
