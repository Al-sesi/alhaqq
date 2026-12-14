import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/supabase/server";
import { TABLES } from "@/lib/admin-schema";
import { RecordForm } from "./RecordForm";

export const dynamic = "force-dynamic";

export default async function EditRecordPage({
  params,
}: {
  params: { table: string; id: string };
}) {
  const def = TABLES[params.table];
  if (!def) notFound();
  const isNew = params.id === "new";

  let record: Record<string, unknown> | null = null;
  if (!isNew) {
    const { supabase } = await requireAdmin();
    const { data } = await supabase
      .from(def.table)
      .select("*")
      .eq("id", params.id)
      .maybeSingle();
    if (!data) notFound();
    record = data;
  }

  return (
    <div>
      <Link
        href={`/admin/content/${params.table}`}
        className="text-sm font-semibold text-accent hover:underline"
      >
        ← Back to {def.label}
      </Link>
      <h1 className="mt-2 text-2xl font-bold text-primary">
        {isNew ? `New ${def.label.replace(/s$/, "")}` : `Edit ${def.label.replace(/s$/, "")}`}
      </h1>
      <div className="card mt-6">
        <RecordForm
          tableKey={params.table}
          id={isNew ? null : params.id}
          record={record ?? {}}
        />
      </div>
    </div>
  );
}
