import Link from "next/link";
import Image from "next/image";
import { redirect } from "next/navigation";
import { requireParent, getParentChildren } from "@/lib/portal";
import { storageUrl } from "@/lib/storage-url";
import { formatDate } from "@/lib/utils";
import { termLabel } from "@/lib/results";

export const dynamic = "force-dynamic";

const TERM_RANK: Record<string, number> = { first: 1, second: 2, third: 3 };

type PublishedRow = {
  student_id: string;
  session: string;
  term: string;
  total: number | null;
};

export default async function ParentOverviewPage() {
  const { supabase, parent } = await requireParent();
  if (!parent) redirect("/parent/login");

  const children = await getParentChildren(supabase, parent.user_id);
  const childIds = children.map((child) => child.id);

  const [{ data: resultRows }, { data: feedbackRows }] = await Promise.all([
    childIds.length > 0
      ? supabase
          .from("results")
          .select("student_id, session, term, total")
          .in("student_id", childIds)
          .eq("status", "published")
      : Promise.resolve({ data: [] as PublishedRow[] }),
    supabase
      .from("parent_feedback")
      .select("id, status, reply, created_at")
      .eq("parent_id", parent.user_id)
      .order("created_at", { ascending: false })
      .limit(20),
  ]);

  const latestByChild = new Map<
    string,
    { session: string; term: string; total: number; subjects: number }
  >();
  for (const row of (resultRows ?? []) as PublishedRow[]) {
    const current = latestByChild.get(row.student_id);
    const rowRank = TERM_RANK[row.term] ?? 0;
    const currentRank = current ? TERM_RANK[current.term] ?? 0 : -1;
    const isNewer =
      !current ||
      row.session > current.session ||
      (row.session === current.session && rowRank > currentRank);
    if (isNewer) {
      latestByChild.set(row.student_id, {
        session: row.session,
        term: row.term,
        total: Number(row.total ?? 0),
        subjects: 1,
      });
    } else if (current && row.session === current.session && row.term === current.term) {
      current.total += Number(row.total ?? 0);
      current.subjects += 1;
    }
  }

  const replies = (feedbackRows ?? []).filter((f) => f.reply).length;
  const open = (feedbackRows ?? []).filter((f) => f.status !== "resolved").length;

  return (
    <div>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-bold text-primary">
            Welcome, {parent.full_name.split(" ")[0]}
          </h1>
          <p className="mt-1 max-w-2xl text-sm text-primary/60">
            Results, the student ID card and a direct line to the school — all in one place.
          </p>
        </div>
        <Link href="/parent/feedback" className="btn-primary">
          Send a complaint or review
        </Link>
      </div>

      {children.length === 0 ? (
        <div className="card mt-6">
          <h2 className="font-heading text-lg font-bold text-primary">No child linked yet</h2>
          <p className="mt-1 max-w-xl text-sm text-primary/60">
            Your account is active but the school has not linked a student to it. Contact the
            school office with your child&apos;s admission number so they can connect the
            records.
          </p>
        </div>
      ) : (
        <ul className="mt-6 grid gap-4 lg:grid-cols-2">
          {children.map((child) => {
            const latest = latestByChild.get(child.id);
            const photo = storageUrl(child.photo_path);
            const average = latest && latest.subjects > 0 ? latest.total / latest.subjects : 0;
            return (
              <li key={child.id} className="card">
                <div className="flex items-start gap-4">
                  {photo ? (
                    <Image
                      src={photo}
                      alt={`Photo of ${child.full_name}`}
                      width={72}
                      height={90}
                      className="h-[90px] w-[72px] shrink-0 rounded-lg object-cover ring-1 ring-primary/10"
                    />
                  ) : (
                    <span className="flex h-[90px] w-[72px] shrink-0 items-center justify-center rounded-lg bg-secondary-light font-heading text-2xl font-bold text-primary/40 ring-1 ring-primary/10">
                      {child.full_name
                        .split(/\s+/)
                        .slice(0, 2)
                        .map((part) => part.charAt(0))
                        .join("")
                        .toUpperCase()}
                    </span>
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="font-heading text-lg font-bold leading-tight text-primary">
                      {child.full_name}
                    </p>
                    <p className="mt-0.5 text-xs text-primary/60">
                      {child.class_level} · <span className="font-mono">{child.admission_no}</span>
                    </p>
                    {child.date_of_birth ? (
                      <p className="mt-1 text-[11px] text-primary/40">
                        Born {formatDate(child.date_of_birth)}
                      </p>
                    ) : null}

                    {latest ? (
                      <div className="mt-3 rounded-xl bg-secondary-light px-3 py-2">
                        <p className="text-[10px] font-bold uppercase tracking-wide text-primary/50">
                          Latest published result
                        </p>
                        <p className="mt-0.5 text-sm font-semibold text-primary">
                          {termLabel(latest.term)} {latest.session}
                        </p>
                        <p className="text-xs text-primary/70">
                          {latest.subjects} subject{latest.subjects === 1 ? "" : "s"} ·{" "}
                          average {average.toFixed(1)}%
                        </p>
                      </div>
                    ) : (
                      <p className="mt-3 rounded-xl bg-cream px-3 py-2 text-xs text-primary/50">
                        No published result yet this session.
                      </p>
                    )}
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap gap-2">
                  <Link
                    href={`/parent/results?child=${child.id}`}
                    className="btn-primary !px-3 !py-2 text-xs"
                  >
                    View results
                  </Link>
                  <Link
                    href={`/parent/id-card?child=${child.id}`}
                    className="btn-outline !px-3 !py-2 text-xs"
                  >
                    ID card
                  </Link>
                  <Link
                    href={`/parent/feedback?child=${child.id}`}
                    className="btn-outline !px-3 !py-2 text-xs"
                  >
                    Send feedback
                  </Link>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        <Link href="/parent/feedback" className="card transition-shadow hover:shadow-md">
          <p className="text-3xl font-bold text-primary">{replies}</p>
          <p className="mt-1 text-sm text-primary/60">
            Replies from the school
            {open > 0 ? ` · ${open} still open` : ""}
          </p>
        </Link>
        <div className="card">
          <p className="font-heading text-base font-bold text-primary">How results work</p>
          <p className="mt-1 text-sm text-primary/60">
            Each subject is scored on CA1 (20), CA2 (20) and the exam (60). A report sheet
            is published by the class teacher at the end of each term; you can print or save
            it as a PDF from the Results page.
          </p>
        </div>
      </div>
    </div>
  );
}
