"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";

type ActionResult = { ok: boolean; message: string; id?: string };
type StudentOption = { id: string; full_name: string; class_level: string };

export function CreateParentForm({
  students,
  action,
}: {
  students: StudentOption[];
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
        + Create parent account
      </button>
    );
  }

  return (
    <form onSubmit={onSubmit} className="card w-full space-y-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="font-heading text-lg font-bold text-primary">New parent account</h2>
          <p className="mt-1 text-xs text-primary/50">
            Parents sign in at /parent/login with this email and temporary password.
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
          <label htmlFor="p-full_name" className="label">
            Parent&apos;s full name *
          </label>
          <input id="p-full_name" name="full_name" required className="input" />
        </div>
        <div>
          <label htmlFor="p-email" className="label">
            Email *
          </label>
          <input id="p-email" name="email" type="email" required className="input" />
        </div>
        <div>
          <label htmlFor="p-password" className="label">
            Temporary password *
          </label>
          <input
            id="p-password"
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
          <label htmlFor="p-phone" className="label">
            Phone
          </label>
          <input id="p-phone" name="phone" type="tel" className="input" />
        </div>
        <div>
          <label htmlFor="p-student" className="label">
            Link a child (optional)
          </label>
          <select id="p-student" name="student_id" className="input" defaultValue="">
            <option value="">Link later</option>
            {students.map((student) => (
              <option key={student.id} value={student.id}>
                {student.full_name} — {student.class_level}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="p-relationship" className="label">
            Relationship
          </label>
          <select id="p-relationship" name="relationship" className="input" defaultValue="Parent">
            <option value="Parent">Parent</option>
            <option value="Mother">Mother</option>
            <option value="Father">Father</option>
            <option value="Guardian">Guardian</option>
            <option value="Other">Other</option>
          </select>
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

      <button type="submit" disabled={pending} className="btn-primary disabled:opacity-60">
        {pending ? "Creating…" : "Create parent account"}
      </button>
    </form>
  );
}
