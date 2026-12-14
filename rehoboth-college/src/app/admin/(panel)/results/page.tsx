import Link from "next/link";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/supabase/server";
import {
  CLASS_LEVELS,
  TERMS,
  termLabel,
} from "@/lib/results";
import { getCurrentSessionName } from "@/lib/academic";
import { TermPicker } from "@/components/portal/TermPicker";
import { ClassPublishButton } from "@/components/portal/ClassPublishButton";
import { publishClassResults } from "@/app/results-actions";

export const dynamic = "force-dynamic";

const SESSION_RE = /^\d{4}\/\d{4}$/;

type StudentRow = {
  id: string;
  full_name: string;
  admission_no: string;
  class_level: string;
};

export default async function AdminResultsPage({
  searchParams,
}: {
  searchParams: { session?: string; term?: string; class?: string; student?: string };
}) {
  const session = SESSION_RE.test(searchParams.session ?? "")
    ? searchParams.session!
    : await getCurrentSessionName();
  const term = TERMS.some((t) => t.value === searchParams.term)
    ? searchParams.term!
    : "first";
  const classLevel = (CLASS_LEVELS as readonly string[]).includes(searchParams.class ?? "")
    ? searchParams.class!
    : CLASS_LEVELS[0];

  if (searchParams.student && /^[0-9a-f-]{36}$/i.test(searchParams.student)) {
    redirect(`/admin/results/${searchParams.student}?session=${session}&term=${term}`);
  }

  const { supabase } = await requireAdmin();

  const [{ data: studentRows }, { data: resultRows }, { data: sheetRows }] =
    await Promise.all([
      supabase
        .from("students")
        .select("id, full_name, admission_no, class_level")
        .eq("class_level", classLevel)
        .eq("status", "active")
        .order("last_name")
        .order("first_name"),
      supabase
        .from("results")
        .select("student_id, total, status")
        .eq("class_level", classLevel)
        .eq("session", session)
        .eq("term", term),
      supabase
        .from("result_sheets")
        .select("student_id, published")
        .eq("class_level", classLevel)
        .eq("session", session)
        .eq("term", term),
    ]);

  const students = (studentRows ?? []) as StudentRow[];

  const byStudent = new Map<
    string,
    { subjects: number; total: number; published: number; draft: number }
  >();
  for (const row of resultRows ?? []) {
    const entry = byStudent.get(row.student_id) ?? {
      subjects: 0,
      total: 0,
      published: 0,
      draft: 0,
    };
    entry.subjects += 1;
    entry.total += Number(row.total ?? 0);
    if (row.status === "published") entry.published += 1;
    else entry.draft += 1;
    byStudent.set(row.student_id, entry);
  }

  const sheetStatus = new Map<string, boolean>();
  for (const row of sheetRows ?? []) {
    sheetStatus.set(row.student_id, Boolean(row.published));
  }

  const totals = Array.from(byStudent.values()).reduce(
    (acc, entry) => ({
      rows: acc.rows + entry.subjects,
      published: acc.published + entry.published,
      draft: acc.draft + entry.draft,
    }),
    { rows: 0, published: 0, draft: 0 },
  );

  return (
    <div>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-primary">Results</h1>
          <p className="mt-1 max-w-2xl text-sm text-primary/60">
            Compile and publish results class by class. Each subject carries CA1 (20),
            CA2 (20) and Exam (60) for a total of 100.
          </p>
        </div>
        <ClassPublishButton
          label={`Publish all of ${classLevel}`}
          action={publishClassResults.bind(null, classLevel, session, term)}
        />
      </div>

      <div className="mt-6 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-primary/10">
        <TermPicker
          basePath="/admin/results"
          session={session}
          term={term}
          classLevel={classLevel}
          showClass
        />
      </div>

      <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: "Students in class", value: students.length },
          { label: "Subjects recorded", value: totals.rows },
          { label: "Published scores", value: totals.published },
          { label: "Draft scores", value: totals.draft },
        ].map((stat) => (
          <div key={stat.label} className="card !p-4">
            <p className="text-2xl font-bold text-primary">{stat.value}</p>
            <p className="mt-0.5 text-xs text-primary/60">{stat.label}</p>
          </div>
        ))}
      </div>

      <p className="mt-5 text-sm font-semibold text-primary">
        {classLevel} · {termLabel(term)} · {session}
      </p>

      {students.length === 0 ? (
        <div className="card mt-3 text-center">
          <p className="font-heading text-lg font-bold text-primary">
            No active students in {classLevel}
          </p>
          <p className="mx-auto mt-1 max-w-md text-sm text-primary/60">
            Add students to this class first, or choose another class above.
          </p>
          <Link href="/admin/students/new" className="btn-primary mt-4 inline-flex">
            + Add student
          </Link>
        </div>
      ) : (
        <>
          <ul className="mt-3 space-y-3 md:hidden">
            {students.map((student) => {
              const entry = byStudent.get(student.id);
              const average = entry && entry.subjects > 0 ? entry.total / entry.subjects : 0;
              const sheet = sheetStatus.get(student.id);
              return (
                <li
                  key={student.id}
                  className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-primary/10"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="font-semibold text-primary">{student.full_name}</p>
                      <p className="font-mono text-[11px] text-primary/50">
                        {student.admission_no}
                      </p>
                    </div>
                    <div className="flex shrink-0 flex-col items-end gap-1">
                      <ScoreStatus entry={entry} />
                      <SheetStatus published={sheet} />
                    </div>
                  </div>
                  <dl className="mt-3 grid grid-cols-3 gap-2 rounded-xl bg-cream/70 p-3 text-center">
                    <div>
                      <dt className="text-[10px] uppercase tracking-wide text-primary/50">
                        Subjects
                      </dt>
                      <dd className="text-sm font-semibold text-primary">
                        {entry?.subjects ?? 0}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[10px] uppercase tracking-wide text-primary/50">
                        Total
                      </dt>
                      <dd className="text-sm font-semibold text-primary">
                        {entry ? entry.total : "—"}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[10px] uppercase tracking-wide text-primary/50">
                        Average
                      </dt>
                      <dd className="text-sm font-semibold text-primary">
                        {entry && entry.subjects > 0 ? `${average.toFixed(1)}%` : "—"}
                      </dd>
                    </div>
                  </dl>
                  <Link
                    href={`/admin/results/${student.id}?session=${session}&term=${term}`}
                    className="btn-outline mt-3 w-full !py-2.5 text-center"
                  >
                    Enter / review
                  </Link>
                </li>
              );
            })}
          </ul>

          <div className="mt-3 hidden overflow-x-auto rounded-2xl bg-white shadow-sm ring-1 ring-primary/10 md:block">
            <table className="w-full min-w-[760px] text-sm">
            <thead className="bg-secondary-light text-left text-[11px] uppercase tracking-wide text-primary/70">
              <tr>
                <th className="px-4 py-3 font-semibold">Student</th>
                <th className="px-3 py-3 text-center font-semibold">Subjects</th>
                <th className="px-3 py-3 text-center font-semibold">Total</th>
                <th className="px-3 py-3 text-center font-semibold">Average</th>
                <th className="px-3 py-3 font-semibold">Scores</th>
                <th className="px-3 py-3 font-semibold">Report sheet</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-primary/5">
              {students.map((student) => {
                const entry = byStudent.get(student.id);
                const average = entry && entry.subjects > 0 ? entry.total / entry.subjects : 0;
                const sheet = sheetStatus.get(student.id);
                return (
                  <tr key={student.id} className="hover:bg-cream/60">
                    <td className="px-4 py-3">
                      <p className="font-semibold text-primary">{student.full_name}</p>
                      <p className="font-mono text-[11px] text-primary/50">
                        {student.admission_no}
                      </p>
                    </td>
                    <td className="px-3 py-3 text-center text-primary/80">
                      {entry?.subjects ?? 0}
                    </td>
                    <td className="px-3 py-3 text-center font-semibold text-primary">
                      {entry ? entry.total : "—"}
                    </td>
                    <td className="px-3 py-3 text-center text-primary/80">
                      {entry && entry.subjects > 0 ? `${average.toFixed(1)}%` : "—"}
                    </td>
                    <td className="px-3 py-3">
                      <ScoreStatus entry={entry} />
                    </td>
                    <td className="px-3 py-3">
                      <SheetStatus published={sheet} />
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Link
                        href={`/admin/results/${student.id}?session=${session}&term=${term}`}
                        className="text-xs font-semibold text-accent hover:underline"
                      >
                        Enter / review
                      </Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          </div>
        </>
      )}
    </div>
  );
}

function SheetStatus({ published }: { published?: boolean }) {
  if (published === undefined) {
    return <span className="text-xs text-primary/40">—</span>;
  }
  return published ? (
    <span className="rounded-full bg-green-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-green-800">
      Published
    </span>
  ) : (
    <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-amber-800">
      Draft
    </span>
  );
}

function ScoreStatus({
  entry,
}: {
  entry?: { subjects: number; published: number; draft: number };
}) {
  if (!entry || entry.subjects === 0) {
    return <span className="text-xs text-primary/40">No scores</span>;
  }
  if (entry.draft === 0) {
    return (
      <span className="rounded-full bg-green-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-green-800">
        Published
      </span>
    );
  }
  if (entry.published > 0) {
    return (
      <span className="rounded-full bg-sky-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-sky-800">
        Partly published
      </span>
    );
  }
  return (
    <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-amber-800">
      Draft
    </span>
  );
}
