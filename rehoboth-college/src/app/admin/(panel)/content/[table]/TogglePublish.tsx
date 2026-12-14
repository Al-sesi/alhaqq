"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { toggleStatus } from "@/app/admin/actions";
import { cn } from "@/lib/utils";

export function TogglePublish({
  tableKey,
  id,
  status,
}: {
  tableKey: string;
  id: string;
  status: string;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const published = status === "published";

  return (
    <button
      type="button"
      disabled={pending}
      onClick={() =>
        startTransition(async () => {
          await toggleStatus(tableKey, id, published ? "draft" : "published");
          router.refresh();
        })
      }
      className={cn(
        "rounded-full px-3 py-1 text-xs font-bold",
        published
          ? "bg-green-100 text-green-800 hover:bg-green-200"
          : "bg-primary/5 text-primary/50 hover:bg-primary/10",
      )}
    >
      {pending ? "…" : published ? "Published" : "Draft"}
    </button>
  );
}
