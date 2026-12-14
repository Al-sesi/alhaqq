import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { requireTeacher } from "@/lib/portal";
import { TERMS, termLabel } from "@/lib/results";
import { getCurrentSessionName } from "@/lib/academic";
import { TermPicker } from "@/components/portal/TermPicker";
import { ResultEntryGrid } from "@/components/portal/ResultEntryGrid";
import { ResultSheetForm } from "@/components/portal/ResultSheetForm";
import { saveResultScores, saveResultSheet } from "@/app/results-actions";

export const dynamic = "force-dynamic";

const SESSION_RE = /^\d{4}\/\d{4}$/;

export default async function TeacherStudentResultsPage({
  params,
  searchParams,
}: {
  params: { studentId: string };
  searchParams: { session?: string; term?: string };
}) {
  const { supabase, teacher, classes } = await requireTeacher();
  if (!teacher) redirect("/teacher/login");

  const session = SESSION_RE.test(searchParams.session ?? "")
    ? searchParams.session!
    : await getCurrentSessionName();
  const term = TERMS.some((t) => t.value === searchParams.term)
    ? searchParams.term!
    : "first";

  const { data: student } = await supabase
    .from("students")
    .select("id, full_name, admission_no, class_level, photo_path, status")
    .eq("id", params.studentId)
    .maybeSingle();
  if (!student || student.status !== "active") notFound();
  if (!classes.includes(student.class_level)) notFound();

  const [{ data: resultRows }, { data: sheet }] = await Promise.all([
    supabase
      .from("results")
      .select("subject, ca1, ca2, exam, status")
      .eq("student_id", student.id)
      .eq("session", session)
      .eq("term", term)
      .order("subject"),
    supabase
      .from("result_sheets")
      .select(
        "days_open, days_present, teacher_remark, principal_remark, next_term_begins, published",
      )
      .eq("student_id", student.id)
      .eq("session", session)
      .eq("term", term)
      .maybeSingle(),
  ]);

  const existing = (resultRows ?? []).map((row) => ({
    subject: row.subject as string,
    ca1: row.ca1 == null ? null : Number(row.ca1),
    ca2: row.ca2 == null ? null : Number(row.ca2),
    exam: row.exam == null ? null : Number(row.exam),
  }));

  const basePath = `/teacher/results/${student.id}`;

  return (
    <div>
      <Link
        href={`/teacher/results?class=${encodeURIComponent(student.class_level)}&session=${session}&term=${term}`}
        className="text-sm font-medium text-accent hover:underline"
      >
        ← {student.class_level} results
      </Link>
      <div className="mt-2 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-bold text-primary">{student.full_name}</h1>
          <p className="mt-1 text-sm text-primary/60">
            {student.class_level} · <span className="font-mono">{student.admission_no}</span> ·{" "}
            {termLabel(term)} {session}
          </p>
        </div>
        <Link
          href={`${basePath}/sheet?session=${session}&term=${term}`}
          className="btn-outline !px-4 !py-2"
        >
          Preview report sheet
        </Link>
      </div>

      <div className="mt-6 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-primary/10">
        <TermPicker basePath={basePath} session={session} term={term} />
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[minmax(0,1fr)_22rem]">
        <section className="min-w-0">
          <h2 className="mb-3 font-heading text-lg font-bold text-primary">
            CA1, CA2 and exam scores
          </h2>
          <ResultEntryGrid
            key={`scores-${session}-${term}`}
            studentId={student.id}
            session={session}
            term={term}
            existing={existing}
            action={saveResultScores}
          />
        </section>

        <section className="card">
          <h2 className="font-heading text-base font-bold text-primary">Report sheet</h2>
          <p className="mb-4 mt-1 text-xs text-primary/50">
            Attendance and your remark for this term. The report sheet keeps the same design
            in every term.
          </p>
          <ResultSheetForm
            key={`sheet-${session}-${term}`}
            studentId={student.id}
            session={session}
            term={term}
            values={sheet ? { ...sheet, published: Boolean(sheet.published) } : null}
            canWritePrincipalRemark={false}
            action={saveResultSheet}
          />
          {sheet?.principal_remark ? (
            <div className="mt-4 rounded-xl bg-secondary-light px-4 py-3">
              <p className="text-[10px] font-bold uppercase tracking-wide text-primary/50">
                Principal&apos;s remark (read only)
              </p>
              <p className="mt-1 text-sm text-primary/80">{sheet.principal_remark}</p>
            </div>
          ) : null}
        </section>
      </div>
    </div>
  );
}
