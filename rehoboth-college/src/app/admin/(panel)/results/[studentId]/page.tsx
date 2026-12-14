import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/supabase/server";
import {
  CLASS_LEVELS,
  TERMS,
  termLabel,
} from "@/lib/results";
import { getCurrentSessionName } from "@/lib/academic";
import { TermPicker } from "@/components/portal/TermPicker";
import { ResultEntryGrid } from "@/components/portal/ResultEntryGrid";
import { ResultSheetForm } from "@/components/portal/ResultSheetForm";
import { saveResultScores, saveResultSheet } from "@/app/results-actions";

export const dynamic = "force-dynamic";

const SESSION_RE = /^\d{4}\/\d{4}$/;

export default async function AdminStudentResultsPage({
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
      .select("subject, ca1, ca2, exam, total, status")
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

  const basePath = `/admin/results/${student.id}`;
  const sheetHref = `${basePath}/sheet?session=${session}&term=${term}`;

  return (
    <div>
      <Link href={`/admin/results?class=${encodeURIComponent(student.class_level)}`} className="text-sm font-medium text-accent hover:underline">
        ← Results
      </Link>
      <div className="mt-2 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-primary">{student.full_name}</h1>
          <p className="mt-1 text-sm text-primary/60">
            {student.class_level} · <span className="font-mono">{student.admission_no}</span> ·{" "}
            {termLabel(term)} {session}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href={sheetHref} className="btn-outline !px-4 !py-2">
            Preview report sheet
          </Link>
          <Link href={`/admin/students/${student.id}`} className="btn-outline !px-4 !py-2">
            Student record
          </Link>
        </div>
      </div>

      <div className="mt-6 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-primary/10">
        <TermPicker basePath={basePath} session={session} term={term} />
        {!(CLASS_LEVELS as readonly string[]).includes(student.class_level) ? (
          <p className="mt-2 text-xs text-amber-700">
            This student&apos;s class is not in the standard list, so grading still works but
            class-wide publishing may skip them.
          </p>
        ) : null}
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

        <section className="space-y-6">
          <div className="card">
            <h2 className="font-heading text-base font-bold text-primary">Report sheet</h2>
            <p className="mb-4 mt-1 text-xs text-primary/50">
              Attendance and remarks for this term. The principal&apos;s remark is visible on
              the printed sheet.
            </p>
            <ResultSheetForm
              key={`sheet-${session}-${term}`}
              studentId={student.id}
              session={session}
              term={term}
              values={sheet ? { ...sheet, published: Boolean(sheet.published) } : null}
              canWritePrincipalRemark
              action={saveResultSheet}
            />
          </div>

          <div className="rounded-2xl bg-secondary-light p-4 text-xs text-primary/70">
            <p className="font-semibold text-primary">Grading scale</p>
            <ul className="mt-2 space-y-1">
              <li>A — 70 to 100 · Excellent</li>
              <li>B — 60 to 69 · Very good</li>
              <li>C — 50 to 59 · Good</li>
              <li>D — 45 to 49 · Credit</li>
              <li>E — 40 to 44 · Pass</li>
              <li>F — below 40 · Needs support</li>
            </ul>
          </div>
        </section>
      </div>
    </div>
  );
}
