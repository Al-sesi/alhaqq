import Link from "next/link";
import { redirect } from "next/navigation";
import { requireTeacher } from "@/lib/portal";
import { getCurrentSessionName } from "@/lib/academic";

export const dynamic = "force-dynamic";

export default async function TeacherOverviewPage() {
  const { supabase, teacher, classes } = await requireTeacher();
  if (!teacher) redirect("/teacher/login");

  const session = await getCurrentSessionName();

  const [{ data: students }, { data: resultRows }, { count: newFeedback }] =
    await Promise.all([
      classes.length > 0
        ? supabase
            .from("students")
            .select("id, class_level")
            .in("class_level", classes)
            .eq("status", "active")
        : Promise.resolve({ data: [] as { id: string; class_level: string }[] }),
      classes.length > 0
        ? supabase
            .from("results")
            .select("class_level, status")
            .in("class_level", classes)
            .eq("session", session)
        : Promise.resolve({ data: [] as { class_level: string; status: string }[] }),
      supabase
        .from("parent_feedback")
        .select("id", { count: "exact", head: true })
        .eq("status", "new"),
    ]);

  const studentsByClass = new Map<string, number>();
  for (const row of students ?? []) {
    studentsByClass.set(row.class_level, (studentsByClass.get(row.class_level) ?? 0) + 1);
  }

  const drafts = (resultRows ?? []).filter((r) => r.status === "draft").length;
  const published = (resultRows ?? []).filter((r) => r.status === "published").length;

  return (
    <div>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-bold text-primary">
            Welcome, {teacher.full_name.split(" ")[0]}
          </h1>
          <p className="mt-1 max-w-2xl text-sm text-primary/60">
            {classes.length > 0
              ? `You are the class teacher for ${classes.join(", ")}.`
              : "No class has been assigned to you yet."}{" "}
            Session {session}.
          </p>
        </div>
        <Link href="/teacher/results" className="btn-primary">
          Enter results
        </Link>
      </div>

      <div className="mt-6 grid gap-3 sm:grid-cols-3">
        {[
          { label: "Active students", value: students?.length ?? 0 },
          { label: "Draft scores this session", value: drafts },
          { label: "Published scores this session", value: published },
        ].map((stat) => (
          <div key={stat.label} className="card">
            <p className="text-3xl font-bold text-primary">{stat.value}</p>
            <p className="mt-1 text-xs text-primary/60">{stat.label}</p>
          </div>
        ))}
      </div>

      {classes.length === 0 ? (
        <div className="card mt-6">
          <h2 className="font-heading text-lg font-bold text-primary">Waiting for a class</h2>
          <p className="mt-1 max-w-xl text-sm text-primary/60">
            The school office has not assigned a class to this account yet. Once a class is
            assigned you will be able to enter CA1, CA2 and exam scores here.
          </p>
        </div>
      ) : (
        <section className="mt-8">
          <h2 className="font-heading text-lg font-bold text-primary">My classes</h2>
          <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {classes.map((level) => {
              const classRows = (resultRows ?? []).filter((r) => r.class_level === level);
              const classDrafts = classRows.filter((r) => r.status === "draft").length;
              return (
                <li key={level}>
                  <Link
                    href={`/teacher/results?class=${encodeURIComponent(level)}&session=${session}&term=first`}
                    className="card block transition-shadow hover:shadow-md"
                  >
                    <div className="flex items-center justify-between">
                      <p className="font-heading text-lg font-bold text-primary">{level}</p>
                      <span className="rounded-full bg-secondary-light px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-primary/70">
                        {studentsByClass.get(level) ?? 0} students
                      </span>
                    </div>
                    <p className="mt-2 text-xs text-primary/60">
                      {classDrafts > 0
                        ? `${classDrafts} draft score${classDrafts === 1 ? "" : "s"} waiting to be published`
                        : "No unpublished scores"}
                    </p>
                    <p className="mt-3 text-xs font-semibold text-accent">Open results →</p>
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      <div className="mt-8 grid gap-4 lg:grid-cols-2">
        <section className="card">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="font-heading text-base font-bold text-primary">Parent feedback</h2>
              <p className="mt-1 text-sm text-primary/60">
                Read complaints and reviews sent by parents of your students.
              </p>
            </div>
            <span className="rounded-full bg-primary px-2.5 py-1 text-xs font-bold text-white">
              {newFeedback ?? 0}
            </span>
          </div>
          <Link
            href="/teacher/feedback"
            className="mt-4 inline-block text-sm font-semibold text-accent hover:underline"
          >
            Open parent feedback →
          </Link>
        </section>

        <section className="card">
          <h2 className="font-heading text-base font-bold text-primary">How result entry works</h2>
          <ol className="mt-3 space-y-2 text-sm text-primary/70">
            <li>
              <span className="font-semibold text-primary">1.</span> Pick the session and term,
              then open a student.
            </li>
            <li>
              <span className="font-semibold text-primary">2.</span> Type CA1 (max 20), CA2
              (max 20) and the exam score (max 60) for each subject.
            </li>
            <li>
              <span className="font-semibold text-primary">3.</span> Add the attendance and your
              remark, then publish. The report sheet is generated in the same design every term.
            </li>
          </ol>
        </section>
      </div>
    </div>
  );
}
