"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";

type ActionResult = { ok: boolean; message: string };

export function RemoveAdminButton({
  name,
  action,
}: {
  name: string;
  action: () => Promise<ActionResult>;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState("");

  function onClick() {
    if (
      !window.confirm(
        `Remove administrator access for ${name}? Their account stays, but they will no longer be able to manage the site.`,
      )
    ) {
      return;
    }
    setError("");
    startTransition(async () => {
      const result = await action();
      if (result.ok) {
        router.refresh();
      } else {
        setError(result.message);
      }
    });
  }

  return (
    <span className="text-right">
      <button
        type="button"
        onClick={onClick}
        disabled={pending}
        className="text-xs font-semibold text-red-700 hover:underline disabled:opacity-50"
      >
        {pending ? "Removing…" : "Remove access"}
      </button>
      {error ? (
        <span className="mt-1 block text-xs text-red-700" role="alert">
          {error}
        </span>
      ) : null}
    </span>
  );
}
