import { redirect } from "next/navigation";
import { requireTeacher } from "@/lib/portal";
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
  created_at: string;
  parent: { full_name: string } | null;
  student: { full_name: string; class_level: string } | null;
};

export default async function TeacherFeedbackPage() {
  const { supabase, teacher, classes } = await requireTeacher();
  if (!teacher) redirect("/teacher/login");

  const { data } = await supabase
    .from("parent_feedback")
    .select(
      "id, kind, category, subject, message, rating, status, reply, created_at, parent:parents(full_name), student:students(full_name, class_level)",
    )
    .order("created_at", { ascending: false })
    .limit(100);

  const items = (data ?? []) as unknown as FeedbackRow[];

  return (
    <div>
      <h1 className="font-heading text-2xl font-bold text-primary">Parent feedback</h1>
      <p className="mt-1 max-w-2xl text-sm text-primary/60">
        Complaints and reviews parents have sent about students in{" "}
        {classes.length > 0 ? classes.join(", ") : "your classes"}. The school office sends
        the reply; use this to follow up in class.
      </p>

      {items.length === 0 ? (
        <div className="card mt-6 text-center">
          <p className="font-heading text-lg font-bold text-primary">No feedback yet</p>
          <p className="mx-auto mt-1 max-w-md text-sm text-primary/60">
            When a parent of one of your students sends a complaint or review, it appears here.
          </p>
        </div>
      ) : (
        <ul className="mt-5 space-y-4">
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
                      <span className="text-[11px] font-medium text-primary/50">{item.category}</span>
                    ) : null}
                    <span className="text-[11px] text-primary/40">
                      {formatDate(item.created_at)}
                    </span>
                  </div>
                  <p className="mt-2 font-heading text-base font-bold text-primary">{item.subject}</p>
                  <p className="mt-0.5 text-xs text-primary/60">
                    {item.student ? `${item.student.full_name} (${item.student.class_level})` : "Student"}
                    {item.parent ? ` · ${item.parent.full_name}` : ""}
                  </p>
                </div>
                <span className="rounded-full bg-primary/5 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-primary/60">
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
                    School reply
                  </p>
                  <p className="mt-1 whitespace-pre-line">{item.reply}</p>
                </div>
              ) : null}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
