import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/supabase/server";
import { TERMS } from "@/lib/results";
import { getCurrentSessionName } from "@/lib/academic";
import { getTermSummary } from "@/lib/portal";
import { ResultSheet } from "@/components/portal/ResultSheet";
import { PrintButton } from "@/components/portal/PrintButton";

export const dynamic = "force-dynamic";

const SESSION_RE = /^\d{4}\/\d{4}$/;

export default async function AdminResultSheetPage({
  params,
  searchParams,
}: {
  params: { studentId: string };
  searchParams: { session?: string; term?: string };
}) {
  const session = SESSION_RE.test(searchParams.session ?? "")
    ? searchParams.session!
    : await getCurrentSessionName();
  const term = TERMS.some((t) => t.value === searchParams.term)
    ? searchParams.term!
    : "first";

  const { supabase } = await requireAdmin();

  const { data: student } = await supabase
    .from("students")
    .select("id, full_name, admission_no, class_level, photo_path")
    .eq("id", params.studentId)
    .maybeSingle();
  if (!student) notFound();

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
            href={`/admin/results/${student.id}?session=${session}&term=${term}`}
            className="text-sm font-medium text-accent hover:underline"
          >
            ← Back to score entry
          </Link>
          <h1 className="mt-2 text-2xl font-bold text-primary">Report sheet preview</h1>
          <p className="mt-1 text-sm text-primary/60">
            {sheet?.published
              ? "This sheet is published. Parents and the student can see this version."
              : "This is a draft preview. Publish it from the score entry page when it is ready."}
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
