"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { setInboxStatus } from "@/app/admin/actions";
import type { InboxType } from "@/lib/inbox";

const STATUSES = [
  { value: "new", label: "New", cls: "bg-blue-100 text-blue-800" },
  { value: "contacted", label: "Contacted", cls: "bg-amber-100 text-amber-800" },
  { value: "admitted", label: "Admitted", cls: "bg-green-100 text-green-800" },
  { value: "closed", label: "Closed", cls: "bg-primary/10 text-primary/50" },
];

export function StatusSelect({
  type,
  id,
  status,
}: {
  type: InboxType;
  id: string;
  status: string;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState("");
  const current = STATUSES.find((s) => s.value === status) ?? STATUSES[0];

  return (
    <div className="flex flex-col gap-1">
      <label className="flex items-center gap-2">
        <span className={`rounded-full px-3 py-1 text-xs font-bold ${current.cls}`}>
          {current.label}
        </span>
        <select
          aria-label="Change status"
          defaultValue={status}
          disabled={pending}
          onChange={(e) => {
            const select = e.currentTarget;
            const next = select.value;
            setError("");
            startTransition(async () => {
              const result = await setInboxStatus(type, id, next);
              if (result.ok) {
                router.refresh();
              } else {
                setError(result.message);
                select.value = status;
              }
            });
          }}
          className="rounded-lg border border-primary/20 bg-white px-2 py-1 text-xs text-primary"
        >
          {STATUSES.map((s) => (
            <option key={s.value} value={s.value}>
              Mark: {s.label}
            </option>
          ))}
        </select>
        {pending ? <span className="text-xs text-primary/40">…</span> : null}
      </label>
      {error ? (
        <span role="alert" className="text-xs font-semibold text-red-700">
          {error}
        </span>
      ) : null}
    </div>
  );
}
