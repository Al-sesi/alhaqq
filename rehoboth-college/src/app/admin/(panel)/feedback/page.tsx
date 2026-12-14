import Link from "next/link";
import { requireAdmin } from "@/lib/supabase/server";
import { replyToFeedback } from "@/app/admin/portal-actions";
import { formatDate } from "@/lib/utils";
import { FeedbackReplyForm } from "./FeedbackReplyForm";

export const dynamic = "force-dynamic";

type FeedbackRow = {
  id: string;
  kind: string;
  category: string | null;
  subject: string;
  message: string;
  rating: number | null;
  status: string;
  reply: string | null;
  replied_at: string | null;
  created_at: string;
  parent: { full_name: string; email: string | null } | null;
  student: { full_name: string; class_level: string } | null;
};

const STATUS_STYLES: Record<string, string> = {
  new: "bg-amber-100 text-amber-800",
  reviewing: "bg-sky-100 text-sky-800",
  resolved: "bg-green-100 text-green-800",
};

export default async function AdminFeedbackPage({
  searchParams,
}: {
  searchParams: { status?: string; kind?: string };
}) {
  const { supabase } = await requireAdmin();
  const status = ["new", "reviewing", "resolved"].includes(searchParams.status ?? "")
    ? searchParams.status!
    : "";
  const kind = ["complaint", "review"].includes(searchParams.kind ?? "")
    ? searchParams.kind!
    : "";

  let query = supabase
    .from("parent_feedback")
    .select(
      "id, kind, category, subject, message, rating, status, reply, replied_at, created_at, parent:parents(full_name, email), student:students(full_name, class_level)",
    )
    .order("created_at", { ascending: false })
    .limit(200);
  if (status) query = query.eq("status", status);
  if (kind) query = query.eq("kind", kind);

  const [{ data, error }, newCount, reviewingCount, resolvedCount] = await Promise.all([
    query,
    supabase
      .from("parent_feedback")
      .select("id", { count: "exact", head: true })
      .eq("status", "new"),
    supabase
      .from("parent_feedback")
      .select("id", { count: "exact", head: true })
      .eq("status", "reviewing"),
    supabase
      .from("parent_feedback")
      .select("id", { count: "exact", head: true })
      .eq("status", "resolved"),
  ]);

  const items = (data ?? []) as unknown as FeedbackRow[];

  return (
    <div>
      <h1 className="text-2xl font-bold text-primary">Parent feedback</h1>
      <p className="mt-1 max-w-2xl text-sm text-primary/60">
        Complaints and reviews sent from the parent portal. Replies appear on the
        parent&apos;s dashboard; class teachers can also read feedback about their students.
      </p>

      <div className="mt-6 grid gap-3 sm:grid-cols-3">
        {[
          { label: "New", value: newCount.count ?? 0, href: "/admin/feedback?status=new" },
          { label: "Reviewing", value: reviewingCount.count ?? 0, href: "/admin/feedback?status=reviewing" },
          { label: "Resolved", value: resolvedCount.count ?? 0, href: "/admin/feedback?status=resolved" },
        ].map((stat) => (
          <Link key={stat.label} href={stat.href} className="card !p-4 transition-shadow hover:shadow-md">
            <p className="text-2xl font-bold text-primary">{stat.value}</p>
            <p className="mt-0.5 text-xs text-primary/60">{stat.label}</p>
          </Link>
        ))}
      </div>

      <div className="mt-5 flex flex-wrap gap-2 text-xs font-semibold">
        <FilterLink href="/admin/feedback" active={!status && !kind}>
          All
        </FilterLink>
        <FilterLink href="/admin/feedback?status=new" active={status === "new"}>
          New
        </FilterLink>
        <FilterLink href="/admin/feedback?status=reviewing" active={status === "reviewing"}>
          Reviewing
        </FilterLink>
        <FilterLink href="/admin/feedback?status=resolved" active={status === "resolved"}>
          Resolved
        </FilterLink>
        <span className="mx-2 text-primary/20">|</span>
        <FilterLink href="/admin/feedback?kind=complaint" active={kind === "complaint"}>
          Complaints
        </FilterLink>
        <FilterLink href="/admin/feedback?kind=review" active={kind === "review"}>
          Reviews
        </FilterLink>
      </div>

      {error ? (
        <p className="mt-6 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">
          Could not load feedback: {error.message}
        </p>
      ) : null}

      {items.length === 0 ? (
        <div className="card mt-4 text-center">
          <p className="font-heading text-lg font-bold text-primary">Nothing here yet</p>
          <p className="mx-auto mt-1 max-w-md text-sm text-primary/60">
            When a parent sends a complaint or review it appears here, with their child and
            class attached.
          </p>
        </div>
      ) : (
        <ul className="mt-4 space-y-4">
          {items.map((item) => (
            <li key={item.id} className="card">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide ${
                        item.kind === "complaint"
                          ? "bg-red-100 text-red-700"
                          : "bg-sky-100 text-sky-800"
                      }`}
                    >
                      {item.kind}
                    </span>
                    {item.category ? (
                      <span className="text-[11px] font-medium text-primary/50">{item.category}</span>
                    ) : null}
                    <span className="text-[11px] text-primary/40">·</span>
                    <span className="text-[11px] text-primary/50">{formatDate(item.created_at)}</span>
                  </div>
                  <p className="mt-2 font-heading text-base font-bold text-primary">{item.subject}</p>
                  <p className="mt-0.5 text-xs text-primary/60">
                    {item.parent?.full_name ?? "Parent"}
                    {item.student ? ` · ${item.student.full_name} (${item.student.class_level})` : ""}
                  </p>
                </div>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide ${
                    STATUS_STYLES[item.status] ?? "bg-primary/10 text-primary/70"
                  }`}
                >
                  {item.status}
                </span>
              </div>

              {item.rating ? (
                <p className="mt-3 text-xs font-semibold text-primary/70">
                  Rating: {item.rating} of 5
                </p>
              ) : null}

              <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-primary/80">
                {item.message}
              </p>

              {item.reply ? (
                <div className="mt-3 rounded-xl bg-secondary-light px-4 py-3 text-sm text-primary/80">
                  <p className="text-[10px] font-bold uppercase tracking-wide text-primary/50">
                    School reply · {item.replied_at ? formatDate(item.replied_at) : ""}
                  </p>
                  <p className="mt-1 whitespace-pre-line">{item.reply}</p>
                </div>
              ) : null}

              <FeedbackReplyForm
                id={item.id}
                status={item.status}
                reply={item.reply}
                action={replyToFeedback.bind(null, item.id)}
              />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function FilterLink({
  href,
  active,
  children,
}: {
  href: string;
  active: boolean;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      className={`rounded-full px-3 py-1.5 ${
        active ? "bg-primary text-white" : "bg-white text-primary/70 ring-1 ring-primary/10 hover:text-primary"
      }`}
    >
      {children}
    </Link>
  );
}
