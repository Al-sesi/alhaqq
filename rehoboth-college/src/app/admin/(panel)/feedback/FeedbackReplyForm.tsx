"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";

type ActionResult = { ok: boolean; message: string };

const STATUS_LABEL: Record<string, string> = {
  new: "New",
  reviewing: "Reviewing",
  resolved: "Resolved",
};

export function FeedbackReplyForm({
  id,
  status,
  reply,
  action,
}: {
  id: string;
  status: string;
  reply: string | null;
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
    <form onSubmit={onSubmit} className="mt-4 space-y-3 border-t border-primary/10 pt-4">
      <div className="grid gap-3 sm:grid-cols-[160px_1fr]">
        <div>
          <label htmlFor={`status-${id}`} className="label">
            Status
          </label>
          <select id={`status-${id}`} name="status" defaultValue={status} className="input !py-2">
            {Object.entries(STATUS_LABEL).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor={`reply-${id}`} className="label">
            Reply to the parent
          </label>
          <textarea
            id={`reply-${id}`}
            name="reply"
            rows={3}
            maxLength={2000}
            defaultValue={reply ?? ""}
            placeholder="Explain what the school has done or will do."
            className="input"
          />
        </div>
      </div>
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
      <button type="submit" disabled={pending} className="btn-primary !px-4 !py-2 text-xs disabled:opacity-60">
        {pending ? "Saving…" : "Save reply"}
      </button>
    </form>
  );
}
