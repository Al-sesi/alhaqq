import Link from "next/link";
import { requireAdmin } from "@/lib/supabase/server";

export default async function AdminOverviewPage() {
  const { supabase } = await requireAdmin();

  const counts = await Promise.all(
    [
      ["news", "news"],
      ["events", "events"],
      ["calendar_entries", "calendar"],
      ["gallery_images", "gallery"],
      ["downloads", "downloads"],
      ["governors", "governors"],
      ["careers", "careers"],
      ["achievements", "achievements"],
      ["fees", "fees"],
      ["announcements", "announcements"],
    ].map(async ([table]) => {
      const { count } = await supabase
        .from(table)
        .select("id", { count: "exact", head: true });
      return [table, count ?? 0] as const;
    }),
  );

  const { count: newEnquiries } = await supabase
    .from("enquiries")
    .select("id", { count: "exact", head: true })
    .eq("status", "new");
  const { count: newAdmissions } = await supabase
    .from("admission_applications")
    .select("id", { count: "exact", head: true })
    .eq("status", "new");
  const { count: newJobs } = await supabase
    .from("job_applications")
    .select("id", { count: "exact", head: true })
    .eq("status", "new");

  const [
    { count: studentCount },
    { count: parentCount },
    { count: teacherCount },
    { count: newFeedback },
  ] = await Promise.all([
    supabase.from("students").select("id", { count: "exact", head: true }).eq("status", "active"),
    supabase.from("parents").select("user_id", { count: "exact", head: true }),
    supabase.from("teachers").select("user_id", { count: "exact", head: true }),
    supabase
      .from("parent_feedback")
      .select("id", { count: "exact", head: true })
      .eq("status", "new"),
  ]);

  return (
    <div>
      <h1 className="text-2xl font-bold text-primary">Overview</h1>

      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        {[
          { label: "New enquiries", value: newEnquiries ?? 0, href: "/admin/inbox?type=enquiries" },
          { label: "New admission applications", value: newAdmissions ?? 0, href: "/admin/inbox?type=admissions" },
          { label: "New job applications", value: newJobs ?? 0, href: "/admin/inbox?type=jobs" },
        ].map((c) => (
          <Link key={c.label} href={c.href} className="card transition-shadow hover:shadow-md">
            <p className="text-3xl font-bold text-primary">{c.value}</p>
            <p className="mt-1 text-sm text-primary/60">{c.label}</p>
          </Link>
        ))}
      </div>

      <h2 className="mt-10 text-lg font-bold text-primary">School portals</h2>
      <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: "Active students", value: studentCount ?? 0, href: "/admin/students" },
          { label: "Parent accounts", value: parentCount ?? 0, href: "/admin/parents" },
          { label: "Teacher dashboards", value: teacherCount ?? 0, href: "/admin/teachers" },
          { label: "New parent feedback", value: newFeedback ?? 0, href: "/admin/feedback?status=new" },
        ].map((c) => (
          <li key={c.label}>
            <Link href={c.href} className="card block transition-shadow hover:shadow-md">
              <p className="text-3xl font-bold text-primary">{c.value}</p>
              <p className="mt-1 text-sm text-primary/60">{c.label}</p>
            </Link>
          </li>
        ))}
      </ul>

      <h2 className="mt-10 text-lg font-bold text-primary">Content</h2>
      <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {counts.map(([table, count]) => (
          <li key={table}>
            <Link
              href={`/admin/content/${table}`}
              className="card flex items-center justify-between transition-shadow hover:shadow-md"
            >
              <span className="text-sm font-semibold capitalize text-primary">
                {table.replace(/_/g, " ")}
              </span>
              <span className="rounded-full bg-primary/5 px-3 py-1 text-xs font-bold text-primary/60">
                {count}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
