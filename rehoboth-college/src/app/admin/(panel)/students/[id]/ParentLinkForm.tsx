"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";

type ActionResult = { ok: boolean; message: string };
type ParentOption = { user_id: string; full_name: string; email: string | null };

export function ParentLinkForm({
  parents,
  action,
}: {
  parents: ParentOption[];
  action: (formData: FormData) => Promise<ActionResult>;
}) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    const fd = new FormData(e.currentTarget);
    startTransition(async () => {
      const result = await action(fd);
      if (result.ok) router.refresh();
      else setError(result.message);
    });
  }

  if (parents.length === 0) {
    return (
      <p className="text-sm text-primary/60">
        No unlinked parent accounts yet. Create one in{" "}
        <a href="/admin/parents" className="font-semibold underline">
          Parents
        </a>{" "}
        first.
      </p>
    );
  }

  return (
    <form onSubmit={onSubmit} className="space-y-3">
      <div className="grid gap-3 sm:grid-cols-[1fr_140px_auto]">
        <div>
          <label htmlFor="parent_id" className="label">
            Parent account
          </label>
          <select id="parent_id" name="parent_id" className="input" required>
            {parents.map((parent) => (
              <option key={parent.user_id} value={parent.user_id}>
                {parent.full_name}
                {parent.email ? ` — ${parent.email}` : ""}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="relationship" className="label">
            Relationship
          </label>
          <select id="relationship" name="relationship" className="input" defaultValue="Parent">
            <option value="Parent">Parent</option>
            <option value="Mother">Mother</option>
            <option value="Father">Father</option>
            <option value="Guardian">Guardian</option>
            <option value="Other">Other</option>
          </select>
        </div>
        <div className="flex items-end">
          <button type="submit" disabled={pending} className="btn-primary !px-4 !py-2.5 disabled:opacity-60">
            {pending ? "Linking…" : "Link parent"}
          </button>
        </div>
      </div>
      {error ? (
        <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700" role="alert">
          {error}
        </p>
      ) : null}
    </form>
  );
}

export function UnlinkParentButton({
  action,
  name,
}: {
  action: () => Promise<ActionResult>;
  name: string;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState("");

  function onClick() {
    if (!window.confirm(`Unlink ${name} from this student?`)) return;
    setError("");
    startTransition(async () => {
      const result = await action();
      if (result.ok) router.refresh();
      else setError(result.message);
    });
  }

  return (
    <span className="inline-flex flex-col items-end">
      <button
        type="button"
        onClick={onClick}
        disabled={pending}
        className="text-xs font-semibold text-red-700 hover:underline disabled:opacity-60"
      >
        {pending ? "Unlinking…" : "Unlink"}
      </button>
      {error ? <span className="text-[10px] text-red-700">{error}</span> : null}
    </span>
  );
}
