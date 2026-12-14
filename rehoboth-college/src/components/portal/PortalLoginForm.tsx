"use client";

import { useState, useTransition } from "react";

export function PortalLoginForm({
  action,
  buttonLabel = "Sign in",
  passwordLabel = "Password",
  passwordAutoComplete = "current-password",
}: {
  action: (formData: FormData) => Promise<{ error?: string }>;
  buttonLabel?: string;
  passwordLabel?: string;
  passwordAutoComplete?: string;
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
        <label htmlFor="portal-email" className="label">
          Email
        </label>
        <input
          id="portal-email"
          name="email"
          type="email"
          required
          autoComplete="email"
          className="input"
        />
      </div>
      <div>
        <label htmlFor="portal-password" className="label">
          {passwordLabel}
        </label>
        <input
          id="portal-password"
          name="password"
          type="password"
          required
          autoComplete={passwordAutoComplete}
          className="input"
        />
      </div>
      {error ? (
        <p className="rounded-lg bg-red-50 px-4 py-2 text-sm text-red-700" role="alert">
          {error}
        </p>
      ) : null}
      <button type="submit" disabled={pending} className="btn-primary w-full disabled:opacity-60">
        {pending ? "Signing in…" : buttonLabel}
      </button>
    </form>
  );
}
