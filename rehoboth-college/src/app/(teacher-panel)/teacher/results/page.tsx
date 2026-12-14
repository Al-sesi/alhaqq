import Link from "next/link";
import { redirect } from "next/navigation";
import { requireTeacher } from "@/lib/portal";
import { TERMS, termLabel } from "@/lib/results";
import { getCurrentSessionName } from "@/lib/academic";
import { TermPicker } from "@/components/portal/TermPicker";
import { ClassPublishButton } from "@/components/portal/ClassPublishButton";
import { publishClassResults } from "@/app/results-actions";

export const dynamic = "force-dynamic";

const SESSION_RE = /^\d{4}\/\d{4}$/;

export default async function TeacherResultsPage({
  searchParams,
}: {
  searchParams: { session?: string; term?: string; class?: string };
}) {
  const { supabase, teacher, classes } = await requireTeacher();
  if (!teacher) redirect("/teacher/login");

  const session = SESSION_RE.test(searchParams.session ?? "")
    ? searchParams.session!
    : await getCurrentSessionName();
  const term = TERMS.some((t) => t.value === searchParams.term)
    ? searchParams.term!
    : "first";
  const classLevel = classes.includes(searchParams.class ?? "")
    ? searchParams.class!
    : classes[0] ?? "";

  if (classes.length === 0) {
    return (
      <div className="card">
        <h1 className="font-heading text-xl font-bold text-primary">No class assigned</h1>
        <p className="mt-2 text-sm text-primary/60">
          The school office has not assigned a class to this account. Ask them to add one
          before entering results.
        </p>
      </div>
    );
  }

  const [{ data: studentRows }, { data: resultRows }, { data: sheetRows }] =
    await Promise.all([
      supabase
        .from("students")
        .select("id, full_name, admission_no")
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

  const students = studentRows ?? [];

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
          <h1 className="font-heading text-2xl font-bold text-primary">Result compilation</h1>
          <p className="mt-1 text-sm text-primary/60">
            {classLevel} · {termLabel(term)} · {session}
          </p>
        </div>
        <ClassPublishButton
          label={`Publish ${classLevel}`}
          action={publishClassResults.bind(null, classLevel, session, term)}
        />
      </div>

      <div className="mt-5 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-primary/10">
        <TermPicker
          basePath="/teacher/results"
          session={session}
          term={term}
          classLevel={classLevel}
          showClass={classes.length > 1}
        />
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-3">
        {[
          { label: "Students", value: students.length },
          { label: "Published scores", value: totals.published },
          { label: "Drafts waiting", value: totals.draft },
        ].map((stat) => (
          <div key={stat.label} className="card !p-4">
            <p className="text-2xl font-bold text-primary">{stat.value}</p>
            <p className="mt-0.5 text-xs text-primary/60">{stat.label}</p>
          </div>
        ))}
      </div>

      {students.length === 0 ? (
        <div className="card mt-4 text-center">
          <p className="font-heading text-lg font-bold text-primary">
            No active students in {classLevel}
          </p>
          <p className="mx-auto mt-1 max-w-md text-sm text-primary/60">
            Ask the school office to add the students to this class.
          </p>
        </div>
      ) : (
        <>
          <ul className="mt-4 space-y-3 md:hidden">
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
                    <div className="shrink-0">
                      <ScoreStatus entry={entry} sheet={sheet} />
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
                    href={`/teacher/results/${student.id}?session=${session}&term=${term}`}
                    className="btn-outline mt-3 w-full !py-2.5 text-center"
                  >
                    Enter / review
                  </Link>
                </li>
              );
            })}
          </ul>

          <div className="mt-4 hidden overflow-x-auto rounded-2xl bg-white shadow-sm ring-1 ring-primary/10 md:block">
            <table className="w-full min-w-[700px] text-sm">
            <thead className="bg-secondary-light text-left text-[11px] uppercase tracking-wide text-primary/70">
              <tr>
                <th className="px-4 py-3 font-semibold">Student</th>
                <th className="px-3 py-3 text-center font-semibold">Subjects</th>
                <th className="px-3 py-3 text-center font-semibold">Total</th>
                <th className="px-3 py-3 text-center font-semibold">Average</th>
                <th className="px-3 py-3 font-semibold">Scores</th>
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
                      <ScoreStatus entry={entry} sheet={sheet} />
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Link
                        href={`/teacher/results/${student.id}?session=${session}&term=${term}`}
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

function ScoreStatus({
  entry,
  sheet,
}: {
  entry?: { subjects: number; published: number; draft: number };
  sheet?: boolean;
}) {
  return (
    <>
      {!entry || entry.subjects === 0 ? (
        <span className="text-xs text-primary/40">No scores</span>
      ) : entry.draft === 0 ? (
        <span className="rounded-full bg-green-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-green-800">
          Published
        </span>
      ) : entry.published > 0 ? (
        <span className="rounded-full bg-sky-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-sky-800">
          Partly published
        </span>
      ) : (
        <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-amber-800">
          Draft
        </span>
      )}
      {sheet === false ? (
        <span className="ml-1 text-[10px] text-primary/40">· sheet draft</span>
      ) : null}
    </>
  );
}
