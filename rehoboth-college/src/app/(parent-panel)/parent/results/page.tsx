import Link from "next/link";
import { redirect } from "next/navigation";
import { requireParent, getParentChildren, getTermSummary } from "@/lib/portal";
import { TERMS, currentSession, termLabel } from "@/lib/results";
import { ResultSheet } from "@/components/portal/ResultSheet";
import { PrintButton } from "@/components/portal/PrintButton";

export const dynamic = "force-dynamic";

const TERM_RANK: Record<string, number> = { first: 1, second: 2, third: 3 };

type TermRow = { session: string; term: string };

export default async function ParentResultsPage({
  searchParams,
}: {
  searchParams: { child?: string; session?: string; term?: string };
}) {
  const { supabase, parent } = await requireParent();
  if (!parent) redirect("/parent/login");

  const children = await getParentChildren(supabase, parent.user_id);

  if (children.length === 0) {
    return (
      <div className="card">
        <h1 className="font-heading text-xl font-bold text-primary">No child linked</h1>
        <p className="mt-2 text-sm text-primary/60">
          Contact the school office with your child&apos;s admission number so they can link
          the record to your account.
        </p>
      </div>
    );
  }

  const child =
    children.find((c) => c.id === searchParams.child) ?? children[0];

  const { data: termRows } = await supabase
    .from("results")
    .select("session, term")
    .eq("student_id", child.id)
    .eq("status", "published");

  const available = new Map<string, Set<string>>();
  for (const row of (termRows ?? []) as TermRow[]) {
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
    supabase
      .from("results")
      .select("subject, ca1, ca2, exam, total")
      .eq("student_id", child.id)
      .eq("session", session)
      .eq("term", term)
      .eq("status", "published")
      .order("subject"),
    supabase
      .from("result_sheets")
      .select(
        "days_open, days_present, teacher_remark, principal_remark, next_term_begins, published_at",
      )
      .eq("student_id", child.id)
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

  const summary = await getTermSummary(child.id, session, term, child.class_level);

  return (
    <div>
      <div className="print:hidden">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="font-heading text-2xl font-bold text-primary">Results</h1>
            <p className="mt-1 text-sm text-primary/60">
              Published report sheets for {child.full_name}. Only results published by the
              school appear here.
            </p>
          </div>
          {results.length > 0 ? <PrintButton label="Print / save PDF" /> : null}
        </div>

        <form
          method="get"
          className="mt-5 grid gap-3 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-primary/10 sm:grid-cols-[1fr_150px_150px_auto]"
        >
          {children.length > 1 ? (
            <div>
              <label htmlFor="r-child" className="label">
                Child
              </label>
              <select id="r-child" name="child" defaultValue={child.id} className="input !py-2.5">
                {children.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.full_name} — {c.class_level}
                  </option>
                ))}
              </select>
            </div>
          ) : (
            <input type="hidden" name="child" value={child.id} />
          )}
          <div>
            <label htmlFor="r-session" className="label">
              Session
            </label>
            <select id="r-session" name="session" defaultValue={session} className="input !py-2.5">
              {(sessions.includes(session) ? sessions : [session, ...sessions]).map((value) => (
                <option key={value} value={value}>
                  {value}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="r-term" className="label">
              Term
            </label>
            <select id="r-term" name="term" defaultValue={term} className="input !py-2.5">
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
              The class teacher may still be compiling scores. Choose another term above, or
              contact the school if you expected this result.
            </p>
          </div>
        ) : null}
      </div>

      <div className="mt-6">
        <ResultSheet
          student={child}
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

      <div className="mt-5 flex flex-wrap gap-3 print:hidden">
        <Link href="/parent" className="btn-outline !px-4 !py-2">
          ← Overview
        </Link>
        <Link href={`/parent/id-card?child=${child.id}`} className="btn-outline !px-4 !py-2">
          ID card
        </Link>
        <Link href={`/parent/feedback?child=${child.id}`} className="btn-outline !px-4 !py-2">
          Query this result
        </Link>
      </div>
    </div>
  );
}
