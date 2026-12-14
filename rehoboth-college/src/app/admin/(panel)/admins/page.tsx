import { requireAdmin } from "@/lib/supabase/server";
import { describeAuthUsers } from "@/lib/admin-users";
import { removeAdmin } from "@/app/admin/actions";
import { formatDate } from "@/lib/utils";
import { AddAdminForm } from "./AddAdminForm";
import { RemoveAdminButton } from "./RemoveAdminButton";

export const dynamic = "force-dynamic";

export default async function AdminUsersPage() {
  const { supabase, user } = await requireAdmin();
  const { data: adminRows } = await supabase
    .from("admins")
    .select("user_id, added_at")
    .order("added_at", { ascending: true });

  const admins = adminRows ?? [];
  const profiles = await describeAuthUsers(admins.map((a) => a.user_id));

  return (
    <div>
      <h1 className="text-2xl font-bold text-primary">Admin Users</h1>
      <p className="mt-1 max-w-2xl text-sm text-primary/60">
        Administrators can sign in at{" "}
        <code className="rounded bg-primary/5 px-1">/admin/login</code> and manage
        the whole site, including staff and parent accounts.
      </p>

      <div className="card mt-6">
        <h2 className="mb-1 text-lg font-bold text-primary">Current administrators</h2>
        <p className="mb-3 text-sm text-primary/60">
          {admins.length} administrator{admins.length === 1 ? "" : "s"}.
        </p>
        {admins.length > 0 ? (
          <ul className="divide-y divide-primary/10">
            {admins.map((admin) => {
              const profile = profiles.get(admin.user_id);
              const email = profile?.email ?? null;
              const name = profile?.name ?? null;
              const label = name ?? email ?? admin.user_id;
              const isSelf = admin.user_id === user?.id;
              return (
                <li
                  key={admin.user_id}
                  className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm"
                >
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-primary">
                      {label}
                      {isSelf ? (
                        <span className="ml-2 rounded-full bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary/70">
                          You
                        </span>
                      ) : null}
                    </p>
                    <p className="truncate text-xs text-primary/50">
                      {name && email ? `${email} · ` : null}
                      added {formatDate(admin.added_at)}
                    </p>
                  </div>
                  {isSelf || admins.length <= 1 ? null : (
                    <RemoveAdminButton
                      name={email ?? label}
                      action={removeAdmin.bind(null, admin.user_id)}
                    />
                  )}
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="text-sm text-primary/60">No admins found.</p>
        )}
      </div>

      <div className="card mt-6">
        <h2 className="mb-1 text-lg font-bold text-primary">Invite an admin</h2>
        <p className="mb-4 max-w-2xl text-sm text-primary/60">
          Enter the email of the person who should manage the site. If they do not
          have an account yet, set a temporary password and one will be created.
        </p>
        <AddAdminForm />
      </div>
    </div>
  );
}
