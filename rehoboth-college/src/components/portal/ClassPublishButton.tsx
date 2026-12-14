"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";

type ActionResult = { ok: boolean; message: string };

export function ClassPublishButton({
  className,
  label = "Publish all",
  action,
}: {
  className?: string;
  label?: string;
  action: () => Promise<ActionResult>;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  function onClick() {
    if (
      !window.confirm(
        "Publish all scores and report sheets for this class and term? Parents will see them immediately.",
      )
    ) {
      return;
    }
    setError("");
    setMessage("");
    startTransition(async () => {
      const result = await action();
      if (result.ok) {
        setMessage(result.message);
        router.refresh();
      } else {
        setError(result.message);
      }
    });
  }

  return (
    <div className={className}>
      <button
        type="button"
        onClick={onClick}
        disabled={pending}
        className="btn-primary !px-4 !py-2 disabled:opacity-60"
      >
        {pending ? "Publishing…" : label}
      </button>
      {error ? <p className="mt-1 text-xs text-red-700">{error}</p> : null}
      {message ? <p className="mt-1 text-xs text-green-700">{message}</p> : null}
    </div>
  );
}
