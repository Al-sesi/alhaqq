import type { Metadata } from "next";
import { school } from "@/config/school";
import { getCalendar } from "@/lib/data";
import { getAcademicSessions } from "@/lib/academic";
import { termLabel } from "@/lib/results";
import { formatDate } from "@/lib/utils";
import { PageHeader } from "@/components/PageHeader";

export const metadata: Metadata = {
  title: "School Calendar",
  description:
    "The school calendar, including session and term dates and key events published by the school.",
};

export const dynamic = "force-dynamic";

export default async function CalendarPage() {
  const [entries, sessions] = await Promise.all([getCalendar(), getAcademicSessions()]);
  const current = sessions.find((s) => s.is_current) ?? null;
  const otherSessions = sessions.filter((s) => !s.is_current);

  const terms = entries.reduce<Record<string, typeof entries>>((acc, e) => {
    const key = e.term || "Other dates";
    (acc[key] ??= []).push(e);
    return acc;
  }, {});

  const termNames = Object.keys(terms);
  const summary = [school.calendar.terms, school.calendar.summer].filter(
    Boolean,
  );

  return (
    <>
      <PageHeader
        title="School Calendar"
        intro="When each session and term begins and ends, plus key dates published by the school."
        crumbs={[{ label: "Calendar" }]}
      />

      <div className="mx-auto max-w-site px-4 py-12 sm:px-6">
        {current ? (
          <section>
            <div className="flex flex-wrap items-center gap-3">
              <h2 className="text-2xl font-bold text-primary">Current session</h2>
              <span className="rounded-full bg-primary px-3 py-1 text-xs font-bold uppercase tracking-wide text-white">
                {current.name}
              </span>
            </div>
            <p className="mt-1 text-sm text-primary/60">
              {formatDate(current.start_date)} – {formatDate(current.end_date)}
            </p>

            {current.terms.length > 0 ? (
              <div className="mt-5 grid gap-4 sm:grid-cols-3">
                {current.terms.map((term) => (
                  <div key={term.id} className="card">
                    <p className="text-xs font-bold uppercase tracking-wide text-accent">
                      {termLabel(term.term)}
                    </p>
                    <p className="mt-2 font-heading text-lg font-bold text-primary">
                      {formatDate(term.start_date)}
                    </p>
                    <p className="text-sm text-primary/60">to {formatDate(term.end_date)}</p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="mt-4 rounded-2xl bg-secondary-light px-4 py-3 text-sm text-primary/70">
                No term dates are listed for this session. Contact the school
                office for the current term schedule.
              </p>
            )}
          </section>
        ) : null}

        {otherSessions.length > 0 ? (
          <section className={current ? "mt-10" : ""}>
            <h2 className="text-lg font-bold text-primary">Other session dates</h2>
            <ul className="mt-4 space-y-3">
              {otherSessions.map((session) => (
                <li
                  key={session.id}
                  className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-primary/10"
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <p className="font-semibold text-primary">{session.name}</p>
                    <p className="text-sm text-primary/60">
                      {formatDate(session.start_date)} – {formatDate(session.end_date)}
                    </p>
                  </div>
                  {session.terms.length > 0 ? (
                    <p className="mt-1 text-sm text-primary/70">
                      {session.terms
                        .map(
                          (term) =>
                            `${termLabel(term.term)}: ${formatDate(term.start_date)} – ${formatDate(term.end_date)}`,
                        )
                        .join(" · ")}
                    </p>
                  ) : null}
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        {!current && summary.length > 0 ? (
          <div className="grid gap-4 sm:grid-cols-2">
            {school.calendar.terms ? (
              <div className="card">
                <h2 className="text-lg font-bold text-primary">
                  The school year
                </h2>
                <p className="mt-2 text-sm text-primary/70">
                  {school.calendar.terms}.
                </p>
              </div>
            ) : null}
            {school.calendar.summer ? (
              <div className="card">
                <h2 className="text-lg font-bold text-primary">
                  Summer programme
                </h2>
                <p className="mt-2 text-sm text-primary/70">
                  {school.calendar.summer}.
                </p>
              </div>
            ) : null}
          </div>
        ) : null}

        {termNames.length === 0 && sessions.length === 0 ? (
          <div className="card mx-auto mt-10 max-w-2xl text-center">
            <h2 className="text-xl font-bold text-primary">
              Calendar dates
            </h2>
            <p className="mt-2 text-sm text-primary/70">
              No term dates or events are listed at the moment. Please contact
              the school office for the current schedule.
            </p>
          </div>
        ) : null}

        {termNames.length > 0 ? (
          <div className="mt-12 space-y-12">
            {termNames.map((term) => (
              <section key={term}>
                <h2 className="text-2xl font-bold text-primary">{term}</h2>
                <ul className="mt-5 grid gap-4 sm:grid-cols-2">
                  {terms[term].map((e) => (
                    <li key={e.id} className="card">
                      <h3 className="font-bold text-primary">{e.title}</h3>
                      <p className="mt-1 text-sm font-semibold text-accent">
                        {formatDate(e.start_date)}
                        {e.end_date ? ` – ${formatDate(e.end_date)}` : ""}
                      </p>
                      {e.description ? (
                        <p className="mt-2 text-sm text-primary/70">
                          {e.description}
                        </p>
                      ) : null}
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        ) : null}
      </div>
    </>
  );
}
