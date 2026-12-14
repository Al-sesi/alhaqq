import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/supabase/server";
import { TABLES } from "@/lib/admin-schema";
import { DeleteButton } from "./DeleteButton";
import { TogglePublish } from "./TogglePublish";
import { formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function ContentListPage({
  params,
}: {
  params: { table: string };
}) {
  const def = TABLES[params.table];
  if (!def) notFound();
  const { supabase } = await requireAdmin();

  const { data: rows } = await supabase
    .from(def.table)
    .select("*")
    .order("updated_at", { ascending: false })
    .limit(200);

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-primary">{def.label}</h1>
        <Link
          href={`/admin/content/${params.table}/edit/new`}
          className="btn-primary"
        >
          + New
        </Link>
      </div>

      {rows && rows.length > 0 ? (
        <ul className="mt-6 space-y-3">
          {rows.map((row) => {
            const title = String(row[def.titleColumn] ?? row.id);
            return (
              <li
                key={row.id}
                className="card flex flex-wrap items-center gap-3 !p-4"
              >
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold text-primary">
                    {title || "(untitled)"}
                  </p>
                  <p className="text-xs text-primary/50">
                    Updated {formatDate(row.updated_at)}
                  </p>
                </div>
                <TogglePublish
                  tableKey={params.table}
                  id={row.id}
                  status={row.status ?? "draft"}
                />
                <Link
                  href={`/admin/content/${params.table}/edit/${row.id}`}
                  className="btn-outline !px-4 !py-2"
                >
                  Edit
                </Link>
                <DeleteButton tableKey={params.table} id={row.id} />
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="card mt-6 text-sm text-primary/60">
          Nothing here yet. Create your first {def.label.toLowerCase()} entry
          with the “New” button.
        </p>
      )}
    </div>
  );
}
