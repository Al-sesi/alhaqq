import { requireAdmin } from "@/lib/supabase/server";
import {
  createParentAccount,
  linkChildToParent,
  unlinkChildFromParent,
  resetAccountPassword,
  deletePortalAccount,
  setParentStatus,
} from "@/app/admin/accounts-actions";
import { CreateParentForm } from "./CreateParentForm";
import { ParentRowActions } from "./ParentRowActions";
import { formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

type LinkRow = {
  parent_id: string;
  student_id: string;
  relationship: string;
  students: { full_name: string; class_level: string } | null;
};

export default async function AdminParentsPage({
  searchParams,
}: {
  searchParams: { q?: string };
}) {
  const { supabase } = await requireAdmin();
  const q = (searchParams.q ?? "").trim().slice(0, 80);

  let parentQuery = supabase
    .from("parents")
    .select("user_id, full_name, email, phone, status, created_at")
    .order("full_name")
    .limit(300);
  if (q) {
    const safe = q.replace(/[%,()*]/g, " ").trim();
    if (safe) parentQuery = parentQuery.or(`full_name.ilike.%${safe}%,email.ilike.%${safe}%`);
  }

  const [{ data: parentRows, error }, { data: linkRows }, { data: studentRows }] =
    await Promise.all([
      parentQuery,
      supabase
        .from("student_parents")
        .select("parent_id, student_id, relationship, students(full_name, class_level)"),
      supabase
        .from("students")
        .select("id, full_name, class_level")
        .eq("status", "active")
        .order("class_level")
        .order("last_name"),
    ]);

  const parents = parentRows ?? [];
  const students = studentRows ?? [];

  const linksByParent = new Map<
    string,
    { student_id: string; full_name: string; class_level: string; relationship: string }[]
  >();
  for (const row of (linkRows ?? []) as unknown as LinkRow[]) {
    if (!row.students) continue;
    const list = linksByParent.get(row.parent_id) ?? [];
    list.push({
      student_id: row.student_id,
      full_name: row.students.full_name,
      class_level: row.students.class_level,
      relationship: row.relationship,
    });
    linksByParent.set(row.parent_id, list);
  }

  return (
    <div>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-primary">Parents</h1>
          <p className="mt-1 max-w-2xl text-sm text-primary/60">
            Parent accounts sign in at <span className="font-mono text-xs">/parent/login</span>.
            They can only see children linked to them, and can send complaints or reviews
            from their dashboard.
          </p>
        </div>
        <CreateParentForm
          students={students}
          action={createParentAccount}
        />
      </div>

      <form method="get" className="mt-6 flex flex-wrap items-end gap-3">
        <div className="min-w-[220px] flex-1">
          <label htmlFor="parent-q" className="label">
            Search parents
          </label>
          <input
            id="parent-q"
            name="q"
            type="search"
            defaultValue={q}
            placeholder="Name or email"
            className="input !py-2.5"
          />
        </div>
        <button type="submit" className="btn-outline !px-4 !py-2.5">
          Search
        </button>
      </form>

      {error ? (
        <p className="mt-6 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">
          Could not load parents: {error.message}
        </p>
      ) : null}

      <p className="mt-6 text-xs font-semibold uppercase tracking-wide text-primary/50">
        {parents.length} parent account{parents.length === 1 ? "" : "s"}
      </p>

      {parents.length === 0 ? (
        <div className="card mt-3 text-center">
          <p className="font-heading text-lg font-bold text-primary">No parent accounts yet</p>
          <p className="mx-auto mt-1 max-w-md text-sm text-primary/60">
            Use the button above to create one. You choose the temporary password and give
            it to the parent privately.
          </p>
        </div>
      ) : (
        <ul className="mt-3 grid gap-4 lg:grid-cols-2">
          {parents.map((parent) => {
            const linked = linksByParent.get(parent.user_id) ?? [];
            return (
              <li key={parent.user_id} className="card">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="truncate font-heading text-base font-bold text-primary">
                      {parent.full_name}
                    </p>
                    <p className="truncate text-xs text-primary/60">{parent.email || "No email"}</p>
                    {parent.phone ? (
                      <p className="text-xs text-primary/50">{parent.phone}</p>
                    ) : null}
                  </div>
                  <span className="shrink-0 rounded-full bg-primary/5 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-primary/60">
                    {linked.length} child{linked.length === 1 ? "" : "ren"}
                  </span>
                  {parent.status === "blocked" ? (
                    <span className="shrink-0 rounded-full bg-red-100 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-red-700">
                      Blocked
                    </span>
                  ) : null}
                </div>

                {linked.length > 0 ? (
                  <p className="mt-3 text-xs text-primary/70">
                    {linked.map((child) => `${child.full_name} (${child.class_level})`).join(" · ")}
                  </p>
                ) : (
                  <p className="mt-3 text-xs text-amber-700">
                    No child linked — this parent cannot see results or send feedback yet.
                  </p>
                )}

                <p className="mt-2 text-[10px] text-primary/40">
                  Created {formatDate(parent.created_at)}
                </p>

                <ParentRowActions
                  parentId={parent.user_id}
                  parentName={parent.full_name}
                  status={parent.status}
                  linked={linked}
                  students={students}
                  linkAction={linkChildToParent.bind(null, parent.user_id)}
                  unlinkAction={unlinkChildFromParent.bind(null, parent.user_id)}
                  resetAction={resetAccountPassword.bind(null, parent.user_id)}
                  statusAction={setParentStatus.bind(null, parent.user_id)}
                  deleteAction={deletePortalAccount.bind(null, parent.user_id, "parent")}
                />
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
