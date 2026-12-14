import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { requireTeacher, getTermSummary } from "@/lib/portal";
import { TERMS } from "@/lib/results";
import { getCurrentSessionName } from "@/lib/academic";
import { ResultSheet } from "@/components/portal/ResultSheet";
import { PrintButton } from "@/components/portal/PrintButton";

export const dynamic = "force-dynamic";

const SESSION_RE = /^\d{4}\/\d{4}$/;

export default async function TeacherSheetPreviewPage({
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
  if (!student || student.status !== "active" || !classes.includes(student.class_level))
    notFound();

  const [{ data: resultRows }, { data: sheet }] = await Promise.all([
    supabase
      .from("results")
      .select("subject, ca1, ca2, exam, total")
      .eq("student_id", student.id)
      .eq("session", session)
      .eq("term", term)
      .order("subject"),
    supabase
      .from("result_sheets")
      .select(
        "days_open, days_present, teacher_remark, principal_remark, next_term_begins, published_at, published",
      )
      .eq("student_id", student.id)
      .eq("session", session)
      .eq("term", term)
      .maybeSingle(),
  ]);

  const results = (resultRows ?? []).map((row) => ({
    subject: row.subject as string,
    ca1: Number(row.ca1 ?? 0),
    ca2: Number(row.ca2 ?? 0),
    exam: Number(row.exam ?? 0),
    total: Number(row.total ?? 0),
  }));

  const summary = await getTermSummary(student.id, session, term, student.class_level);

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-start justify-between gap-4 print:hidden">
        <div>
          <Link
            href={`/teacher/results/${student.id}?session=${session}&term=${term}`}
            className="text-sm font-medium text-accent hover:underline"
          >
            ← Back to score entry
          </Link>
          <h1 className="mt-2 text-2xl font-bold text-primary">Report sheet preview</h1>
          <p className="mt-1 text-sm text-primary/60">
            {sheet?.published
              ? "Published — parents and the student see this sheet."
              : "Draft preview. Publish from the score entry page when the marks are final."}
          </p>
        </div>
        <PrintButton />
      </div>

      <ResultSheet
        student={student}
        session={session}
        term={term}
        results={results}
        summary={summary}
        sheet={
          sheet
            ? {
                days_open: sheet.days_open,
                days_present: sheet.days_present,
                teacher_remark: sheet.teacher_remark,
                principal_remark: sheet.principal_remark,
                next_term_begins: sheet.next_term_begins,
                published_at: sheet.published_at,
              }
            : null
        }
      />
    </div>
  );
}
