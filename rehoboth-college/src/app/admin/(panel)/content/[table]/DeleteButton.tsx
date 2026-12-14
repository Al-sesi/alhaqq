"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { deleteRecord } from "@/app/admin/actions";

export function DeleteButton({ tableKey, id }: { tableKey: string; id: string }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState("");

  return (
    <div className="flex flex-col items-end gap-1">
      <button
        type="button"
        disabled={pending}
        onClick={() => {
          if (!window.confirm("Delete this item? This cannot be undone.")) return;
          setError("");
          startTransition(async () => {
            const result = await deleteRecord(tableKey, id);
            if (result.ok) {
              router.refresh();
            } else {
              setError(result.message);
            }
          });
        }}
        className="rounded-lg px-3 py-2 text-sm font-semibold text-red-700 hover:bg-red-50 disabled:opacity-50"
      >
        {pending ? "…" : "Delete"}
      </button>
      {error ? (
        <span role="alert" className="text-right text-xs font-semibold text-red-700">
          {error}
        </span>
      ) : null}
    </div>
  );
}
