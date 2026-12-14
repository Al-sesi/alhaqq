import Image from "next/image";
import { SchoolMark } from "@/components/SchoolMark";
import { school } from "@/config/school";
import { storageUrl } from "@/lib/storage-url";
import { formatDate } from "@/lib/utils";
import {
  formatScore,
  gradeFor,
  summaryRemark,
  termLabel,
  CA1_MAX,
  CA2_MAX,
  EXAM_MAX,
  SUBJECT_TOTAL,
} from "@/lib/results";
import type { TermSummary } from "@/lib/portal";

export type ResultRow = {
  subject: string;
  ca1: number;
  ca2: number;
  exam: number;
  total: number;
};

export type ResultSheetMeta = {
  days_open: number | null;
  days_present: number | null;
  teacher_remark: string | null;
  principal_remark: string | null;
  next_term_begins: string | null;
  published_at: string | null;
} | null;

type SheetStudent = {
  full_name: string;
  admission_no: string;
  class_level: string;
  photo_path: string | null;
};

function ordinal(n: number): string {
  const suffix = ["th", "st", "nd", "rd"];
  const v = n % 100;
  return `${n}${suffix[(v - 20) % 10] ?? suffix[v] ?? suffix[0]}`;
}

export function ResultSheet({
  student,
  session,
  term,
  results,
  summary,
  sheet,
}: {
  student: SheetStudent;
  session: string;
  term: string;
  results: ResultRow[];
  summary: TermSummary | null;
  sheet: ResultSheetMeta;
}) {
  const photo = storageUrl(student.photo_path);
  const rows = [...results].sort((a, b) => a.subject.localeCompare(b.subject));
  const totalScore = summary?.total ?? rows.reduce((sum, r) => sum + Number(r.total), 0);
  const average =
    summary?.average ?? (rows.length ? totalScore / rows.length : 0);
  const teacherRemark =
    sheet?.teacher_remark || (rows.length ? summaryRemark(average) : "No result has been recorded for this term yet.");

  return (
    <article className="print-sheet mx-auto max-w-3xl bg-white p-5 shadow-sm ring-1 ring-primary/10 sm:p-8">
      {/* Letterhead */}
      <header className="overflow-hidden rounded-2xl bg-primary text-white">
        <div className="flex flex-wrap items-center gap-4 px-5 py-5 sm:px-6">
          <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-white p-1.5">
            <SchoolMark className="h-full w-full" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="font-heading text-lg font-bold uppercase leading-tight tracking-wide sm:text-xl">
              {school.name}
            </p>
            <p className="mt-1 text-[11px] font-semibold uppercase tracking-[0.22em] text-secondary">
              Terminal report sheet
            </p>
          </div>
          <div className="rounded-xl bg-white/10 px-4 py-2 text-right text-xs">
            <p className="text-white/60">Session</p>
            <p className="font-heading text-sm font-bold">{session}</p>
            <p className="mt-1 text-white/60">{termLabel(term)}</p>
          </div>
        </div>
      </header>

      {/* Student details */}
      <section className="mt-5 flex flex-wrap items-start justify-between gap-5 rounded-xl bg-secondary-light px-5 py-4">
        <div className="min-w-0 flex-1">
          <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-primary/50">
            Student
          </p>
          <p className="font-heading text-xl font-bold text-primary">{student.full_name}</p>
          <dl className="mt-3 grid grid-cols-2 gap-x-6 gap-y-1.5 text-xs sm:grid-cols-3">
            <div>
              <dt className="text-primary/50">Admission no.</dt>
              <dd className="font-semibold text-primary">{student.admission_no}</dd>
            </div>
            <div>
              <dt className="text-primary/50">Class</dt>
              <dd className="font-semibold text-primary">{student.class_level}</dd>
            </div>
            <div>
              <dt className="text-primary/50">Position in class</dt>
              <dd className="font-semibold text-primary">
                {summary ? `${ordinal(summary.position)} of ${summary.classSize}` : "—"}
              </dd>
            </div>
            <div>
              <dt className="text-primary/50">Days present</dt>
              <dd className="font-semibold text-primary">
                {sheet?.days_present != null && sheet?.days_open != null
                  ? `${sheet.days_present} of ${sheet.days_open}`
                  : "—"}
              </dd>
            </div>
            <div>
              <dt className="text-primary/50">Average</dt>
              <dd className="font-semibold text-primary">{formatScore(average)}%</dd>
            </div>
            <div>
              <dt className="text-primary/50">Class average</dt>
              <dd className="font-semibold text-primary">
                {summary ? `${formatScore(summary.classAverage)}%` : "—"}
              </dd>
            </div>
          </dl>
        </div>
        {photo ? (
          <Image
            src={photo}
            alt={`Passport photograph of ${student.full_name}`}
            width={88}
            height={104}
            className="h-[104px] w-[88px] rounded-lg object-cover ring-1 ring-primary/10"
          />
        ) : (
          <div className="flex h-[104px] w-[88px] items-center justify-center rounded-lg bg-white/70 text-[10px] text-primary/50 ring-1 ring-primary/10">
            No photo
          </div>
        )}
      </section>

      {/* Scores */}
      <section className="mt-6 overflow-x-auto">
        <table className="w-full min-w-[620px] border-collapse text-sm">
          <thead>
            <tr className="bg-primary text-left text-[11px] uppercase tracking-wide text-white">
              <th className="rounded-l-lg px-3 py-2.5 font-semibold">Subject</th>
              <th className="px-2 py-2.5 text-center font-semibold">CA1 ({CA1_MAX})</th>
              <th className="px-2 py-2.5 text-center font-semibold">CA2 ({CA2_MAX})</th>
              <th className="px-2 py-2.5 text-center font-semibold">Exam ({EXAM_MAX})</th>
              <th className="px-2 py-2.5 text-center font-semibold">Total ({SUBJECT_TOTAL})</th>
              <th className="px-2 py-2.5 text-center font-semibold">Grade</th>
              <th className="rounded-r-lg px-3 py-2.5 font-semibold">Remark</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-primary/10">
            {rows.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-3 py-8 text-center text-primary/50">
                  Results for this term have not been uploaded yet.
                </td>
              </tr>
            ) : (
              rows.map((row) => {
                const grade = gradeFor(Number(row.total));
                return (
                  <tr key={row.subject} className="align-middle">
                    <td className="px-3 py-2.5 font-medium text-primary">{row.subject}</td>
                    <td className="px-2 py-2.5 text-center text-primary/80">{formatScore(row.ca1)}</td>
                    <td className="px-2 py-2.5 text-center text-primary/80">{formatScore(row.ca2)}</td>
                    <td className="px-2 py-2.5 text-center text-primary/80">{formatScore(row.exam)}</td>
                    <td className="px-2 py-2.5 text-center font-bold text-primary">{formatScore(row.total)}</td>
                    <td className="px-2 py-2.5 text-center">
                      <span className={`inline-flex rounded-full px-2 py-0.5 text-[11px] font-bold ${grade.className}`}>
                        {grade.grade}
                      </span>
                    </td>
                    <td className="px-3 py-2.5 text-xs text-primary/70">{grade.remark}</td>
                  </tr>
                );
              })
            )}
          </tbody>
          {rows.length > 0 ? (
            <tfoot>
              <tr className="bg-secondary-light text-primary">
                <td className="rounded-l-lg px-3 py-2.5 text-xs font-bold uppercase tracking-wide" colSpan={4}>
                  Overall
                </td>
                <td className="px-2 py-2.5 text-center font-heading text-base font-bold">
                  {formatScore(totalScore)}
                </td>
                <td className="px-2 py-2.5 text-center text-xs font-semibold" colSpan={2}>
                  Average {formatScore(average)}%
                </td>
              </tr>
            </tfoot>
          ) : null}
        </table>
      </section>

      {/* Grading key */}
      <div className="mt-4 flex flex-wrap gap-x-4 gap-y-1 rounded-lg bg-cream px-3 py-2 text-[10px] text-primary/70">
        <span className="font-semibold text-primary">Grading:</span>
        <span>A 70–100</span>
        <span>B 60–69</span>
        <span>C 50–59</span>
        <span>D 45–49</span>
        <span>E 40–44</span>
        <span>F below 40</span>
      </div>

      {/* Remarks */}
      <section className="mt-6 space-y-4 text-sm">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-primary/50">
            Class teacher&apos;s remark
          </p>
          <p className="mt-1 leading-relaxed text-primary/80">{teacherRemark}</p>
        </div>
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-primary/50">
            Principal&apos;s remark
          </p>
          <p className="mt-1 min-h-[2.5rem] leading-relaxed text-primary/80">
            {sheet?.principal_remark || "\u00A0"}
          </p>
        </div>
        {sheet?.next_term_begins ? (
          <p className="text-xs text-primary/70">
            <span className="font-semibold">Next term begins:</span>{" "}
            {formatDate(sheet.next_term_begins)}
          </p>
        ) : null}
      </section>

      <footer className="mt-8 flex flex-wrap items-end justify-between gap-8 text-[10px] text-primary/60">
        <div className="min-w-[140px]">
          <div className="h-9 border-b border-primary/30" />
          <p className="mt-1">Class teacher&apos;s signature</p>
        </div>
        <div className="min-w-[140px]">
          <div className="h-9 border-b border-primary/30" />
          <p className="mt-1">Principal&apos;s signature</p>
        </div>
        {sheet?.published_at ? (
          <p className="text-primary/40">Issued {formatDate(sheet.published_at)}</p>
        ) : null}
      </footer>
    </article>
  );
}
