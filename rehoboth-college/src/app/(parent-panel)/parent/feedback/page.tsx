import { redirect } from "next/navigation";
import { requireParent, getParentChildren } from "@/lib/portal";
import { submitParentFeedback } from "@/app/parent-actions";
import { FeedbackForm } from "@/components/portal/FeedbackForm";
import { formatDate } from "@/lib/utils";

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
  students: { full_name: string; class_level: string } | null;
};

const STATUS_STYLES: Record<string, string> = {
  new: "bg-amber-100 text-amber-800",
  reviewing: "bg-sky-100 text-sky-800",
  resolved: "bg-green-100 text-green-800",
};

export default async function ParentFeedbackPage({
  searchParams,
}: {
  searchParams: { child?: string };
}) {
  const { supabase, parent } = await requireParent();
  if (!parent) redirect("/parent/login");

  const children = await getParentChildren(supabase, parent.user_id);

  const { data } = await supabase
    .from("parent_feedback")
    .select(
      "id, kind, category, subject, message, rating, status, reply, replied_at, created_at, students(full_name, class_level)",
    )
    .eq("parent_id", parent.user_id)
    .order("created_at", { ascending: false })
    .limit(100);

  const items = (data ?? []) as unknown as FeedbackRow[];
  const defaultChild = children.find((c) => c.id === searchParams.child) ?? children[0];

  return (
    <div>
      <h1 className="font-heading text-2xl font-bold text-primary">Complaints &amp; reviews</h1>
      <p className="mt-1 max-w-2xl text-sm text-primary/60">
        Tell the school about your child&apos;s progress, or raise anything that needs
        attention. Replies appear in this page.
      </p>

      {children.length === 0 ? (
        <div className="card mt-6">
          <p className="text-sm text-primary/70">
            No child is linked to this account yet, so feedback cannot be sent. Contact the
            school office.
          </p>
        </div>
      ) : (
        <section className="card mt-6">
          <h2 className="mb-4 font-heading text-lg font-bold text-primary">Send a message</h2>
          <FeedbackForm
            students={children.map((c) => ({
              id: c.id,
              full_name: c.full_name,
              class_level: c.class_level,
            }))}
            action={submitParentFeedback}
            defaultStudentId={defaultChild?.id}
          />
        </section>
      )}

      <section className="mt-8">
        <h2 className="font-heading text-lg font-bold text-primary">Your history</h2>
        {items.length === 0 ? (
          <p className="mt-3 text-sm text-primary/60">
            Nothing sent yet. Your complaints and reviews, and the school&apos;s replies, will
            be listed here.
          </p>
        ) : (
          <ul className="mt-4 space-y-4">
            {items.map((item) => (
              <li key={item.id} className="card">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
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
                        <span className="text-[11px] font-medium text-primary/50">
                          {item.category}
                        </span>
                      ) : null}
                      <span className="text-[11px] text-primary/40">
                        {formatDate(item.created_at)}
                      </span>
                    </div>
                    <p className="mt-2 font-heading text-base font-bold text-primary">
                      {item.subject}
                    </p>
                    <p className="mt-0.5 text-xs text-primary/60">
                      {item.students
                        ? `${item.students.full_name} (${item.students.class_level})`
                        : "Your child"}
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

                <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-primary/80">
                  {item.message}
                </p>

                {item.reply ? (
                  <div className="mt-3 rounded-xl bg-secondary-light px-4 py-3 text-sm text-primary/80">
                    <p className="text-[10px] font-bold uppercase tracking-wide text-primary/50">
                      Reply from the school
                      {item.replied_at ? ` · ${formatDate(item.replied_at)}` : ""}
                    </p>
                    <p className="mt-1 whitespace-pre-line">{item.reply}</p>
                  </div>
                ) : (
                  <p className="mt-3 rounded-xl bg-cream px-4 py-2 text-xs text-primary/50">
                    Awaiting a reply from the school.
                  </p>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
