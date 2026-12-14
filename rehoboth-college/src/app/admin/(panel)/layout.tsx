import Link from "next/link";
import { redirect } from "next/navigation";
import { requireAdmin, isSupabaseConfigured } from "@/lib/supabase/server";
import { TABLES, TABLE_KEYS } from "@/lib/admin-schema";
import { signOut } from "@/app/admin/actions";
import { school } from "@/config/school";
import { syncAcademicProgress } from "@/lib/academic";
import { AdminMobileMenu } from "./AdminMobileMenu";

export const metadata = { robots: { index: false, follow: false } };

export const dynamic = "force-dynamic";

export default async function AdminPanelLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  if (!isSupabaseConfigured()) {
    return (
      <div className="mx-auto max-w-md px-4 py-24 text-center">
        <h1 className="text-2xl font-bold text-primary">Supabase is not connected</h1>
        <p className="mt-2 text-primary/70">
          Set{" "}
          <code className="rounded bg-primary/5 px-1">NEXT_PUBLIC_SUPABASE_URL</code> and{" "}
          <code className="rounded bg-primary/5 px-1">NEXT_PUBLIC_SUPABASE_ANON_KEY</code>{" "}
          in <code className="rounded bg-primary/5 px-1">.env.local</code>, then run the
          SQL in <code className="rounded bg-primary/5 px-1">supabase/schema.sql</code>.
          See the README for the full setup steps.
        </p>
      </div>
    );
  }

  const { supabase, user, isAdmin } = await requireAdmin();

  if (!user) redirect("/admin/login");

  if (!isAdmin) {
    // Teachers and parents sometimes open a /admin URL. Send them to the
    // dashboard they actually have instead of the "not authorised" dead end.
    const [{ data: teacher }, { data: parent }] = await Promise.all([
      supabase.from("teachers").select("user_id").eq("user_id", user.id).maybeSingle(),
      supabase.from("parents").select("user_id").eq("user_id", user.id).maybeSingle(),
    ]);
    if (teacher) redirect("/teacher");
    if (parent) redirect("/parent");

    return (
      <div className="mx-auto max-w-md px-4 py-24 text-center">
        <h1 className="text-2xl font-bold text-primary">Not authorised</h1>
        <p className="mt-2 text-primary/70">
          The account {user.email} is not listed as an administrator of the{" "}
          {school.name} website.
        </p>
        <form action={signOut} className="mt-6">
          <button type="submit" className="btn-outline">
            Sign out
          </button>
        </form>
      </div>
    );
  }

  // Idempotent and throttled: promotes students once a session has started.
  await syncAcademicProgress();

  return (
    <div className="mx-auto flex max-w-site flex-col gap-5 px-4 py-6 sm:px-6 sm:py-8 lg:flex-row lg:gap-8">
      {/* Phones and tablets get the menu behind a tap, so content starts at the top. */}
      <AdminMobileMenu>
        <AdminNavContent />
      </AdminMobileMenu>

      <aside className="hidden print:hidden lg:block lg:w-64 lg:shrink-0">
        <nav
          aria-label="Admin"
          className="card sticky top-24 space-y-1 p-4"
        >
          <AdminNavContent />
        </nav>
      </aside>
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}

function AdminNavContent() {
  return (
    <>
      <p className="mb-3 px-2 text-xs font-bold uppercase tracking-wide text-primary/40">
        Dashboard
      </p>
      <AdminLink href="/admin" label="Overview" />
      <AdminLink href="/admin/inbox" label="Inbox" />
      <p className="mb-2 mt-5 px-2 text-xs font-bold uppercase tracking-wide text-primary/40">
        People
      </p>
      <AdminLink href="/admin/students" label="Students" />
      <AdminLink href="/admin/parents" label="Parents" />
      <AdminLink href="/admin/teachers" label="Teachers" />
      <p className="mb-2 mt-5 px-2 text-xs font-bold uppercase tracking-wide text-primary/40">
        Academics
      </p>
      <AdminLink href="/admin/calendar" label="Academic sessions" />
      <AdminLink href="/admin/results" label="Results" />
      <AdminLink href="/admin/feedback" label="Parent feedback" />
      <p className="mb-2 mt-5 px-2 text-xs font-bold uppercase tracking-wide text-primary/40">
        Content
      </p>
      {TABLE_KEYS.map((key) => (
        <AdminLink
          key={key}
          href={`/admin/content/${key}`}
          label={TABLES[key].label}
        />
      ))}
      <p className="mb-2 mt-5 px-2 text-xs font-bold uppercase tracking-wide text-primary/40">
        Configure
      </p>
      <AdminLink href="/admin/settings" label="Settings & Links" />
      <AdminLink href="/admin/admins" label="Admin Users" />
      <div className="mt-5 border-t border-primary/10 pt-4">
        <Link
          href="/"
          className="block rounded-lg px-3 py-2.5 text-sm text-primary/70 hover:bg-primary/5"
        >
          ← View website
        </Link>
        <form action={signOut}>
          <button
            type="submit"
            className="w-full rounded-lg px-3 py-2.5 text-left text-sm font-medium text-red-700 hover:bg-red-50"
          >
            Sign out
          </button>
        </form>
      </div>
    </>
  );
}

function AdminLink({ href, label }: { href: string; label: string }) {
  return (
    <Link
      href={href}
      className="block rounded-lg px-3 py-2.5 text-sm font-medium text-primary/80 hover:bg-primary/5 hover:text-primary"
    >
      {label}
    </Link>
  );
}