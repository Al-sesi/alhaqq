import { redirect } from "next/navigation";
import { getStudentSession, createServiceClient, getTermSummary } from "@/lib/portal";
import { TERMS, currentSession, termLabel } from "@/lib/results";
import { ResultSheet } from "@/components/portal/ResultSheet";
import { PrintButton } from "@/components/portal/PrintButton";

export const dynamic = "force-dynamic";

const TERM_RANK: Record<string, number> = { first: 1, second: 2, third: 3 };

export default async function StudentResultsPage({
  searchParams,
}: {
  searchParams: { session?: string; term?: string };
}) {
  const student = await getStudentSession();
  if (!student) redirect("/student/login");

  let service: ReturnType<typeof createServiceClient>;
  try {
    service = createServiceClient();
  } catch {
    return (
      <div className="card">
        <p className="text-sm text-primary/70">Results are not available right now.</p>
      </div>
    );
  }

  const { data: termRows } = await service
    .from("results")
    .select("session, term")
    .eq("student_id", student.id)
    .eq("status", "published");

  const available = new Map<string, Set<string>>();
  for (const row of termRows ?? []) {
    const set = available.get(row.session) ?? new Set<string>();
    set.add(row.term);
    available.set(row.session, set);
  }
  const sessions = Array.from(available.keys()).sort((a, b) => (a < b ? 1 : -1));
  const session = sessions.includes(searchParams.session ?? "")
    ? searchParams.session!
    : sessions[0] ?? currentSession();

  const termsForSession = available.get(session);
  const defaultTerm = termsForSession
    ? (Array.from(termsForSession).sort(
        (a, b) => (TERM_RANK[b] ?? 0) - (TERM_RANK[a] ?? 0),
      )[0] ?? "third")
    : "third";
  const term = TERMS.some((t) => t.value === searchParams.term)
    ? searchParams.term!
    : defaultTerm;

  const [{ data: resultRows }, { data: sheet }] = await Promise.all([
    service
      .from("results")
      .select("subject, ca1, ca2, exam, total")
      .eq("student_id", student.id)
      .eq("session", session)
      .eq("term", term)
      .eq("status", "published")
      .order("subject"),
    service
      .from("result_sheets")
      .select(
        "days_open, days_present, teacher_remark, principal_remark, next_term_begins, published_at",
      )
      .eq("student_id", student.id)
      .eq("session", session)
      .eq("term", term)
      .eq("published", true)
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
      <div className="print:hidden">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="font-heading text-2xl font-bold text-primary">My results</h1>
            <p className="mt-1 text-sm text-primary/60">
              {student.class_level} · <span className="font-mono">{student.admission_no}</span>.
              Only results published by the school appear here.
            </p>
          </div>
          {results.length > 0 ? <PrintButton label="Print / save PDF" /> : null}
        </div>

        <form
          method="get"
          className="mt-5 grid gap-3 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-primary/10 sm:grid-cols-[150px_150px_auto]"
        >
          <div>
            <label htmlFor="sr-session" className="label">
              Session
            </label>
            <select id="sr-session" name="session" defaultValue={session} className="input !py-2.5">
              {(sessions.includes(session) ? sessions : [session, ...sessions]).map((value) => (
                <option key={value} value={value}>
                  {value}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="sr-term" className="label">
              Term
            </label>
            <select id="sr-term" name="term" defaultValue={term} className="input !py-2.5">
              {TERMS.map((t) => (
                <option key={t.value} value={t.value}>
                  {t.label}
                </option>
              ))}
            </select>
          </div>
          <div className="flex items-end">
            <button type="submit" className="btn-primary !px-4 !py-2.5">
              Show
            </button>
          </div>
        </form>

        {results.length === 0 ? (
          <div className="mt-5 rounded-2xl bg-white p-5 text-sm text-primary/70 shadow-sm ring-1 ring-primary/10">
            <p className="font-semibold text-primary">
              No published result for {termLabel(term)} {session}.
            </p>
            <p className="mt-1">
              Choose another session or term above. If you expected a result, ask your class
              teacher.
            </p>
          </div>
        ) : null}
      </div>

      <div className="mt-6">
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
    </div>
  );
}
