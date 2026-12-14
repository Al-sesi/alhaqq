"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { inviteAdmin } from "@/app/admin/actions";

export function AddAdminForm() {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setMessage("");
    setError("");
    const form = e.currentTarget;
    const fd = new FormData(form);
    startTransition(async () => {
      const result = await inviteAdmin(fd);
      if (result.ok) {
        setMessage(result.message);
        form.reset();
        router.refresh();
      } else {
        setError(result.message);
      }
    });
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <label>
          <span className="label">Email</span>
          <input
            type="email"
            name="email"
            required
            autoComplete="off"
            className="input"
            placeholder="name@example.com"
          />
        </label>
        <label>
          <span className="label">Temporary password</span>
          <input
            type="text"
            name="password"
            minLength={8}
            autoComplete="new-password"
            className="input"
            placeholder="Only needed for a new account"
          />
        </label>
      </div>
      <p className="text-xs text-primary/50">
        If the email already has an account, it is promoted. Otherwise an account
        is created with this temporary password — share it with them privately.
      </p>
      <button type="submit" disabled={pending} className="btn-primary disabled:opacity-60">
        {pending ? "Adding…" : "Make Admin"}
      </button>
      {message ? (
        <p className="rounded-lg bg-green-50 px-4 py-2 text-sm text-green-700" role="status">
          {message}
        </p>
      ) : null}
      {error ? (
        <p className="rounded-lg bg-red-50 px-4 py-2 text-sm text-red-700" role="alert">
          {error}
        </p>
      ) : null}
    </form>
  );
}
