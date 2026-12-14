import type { Metadata } from "next";
import Link from "next/link";
import { school, programmes } from "@/config/school";
import { getSettings } from "@/lib/settings";
import { PageHeader } from "@/components/PageHeader";
import { SchoolPhoto } from "@/components/SchoolPhoto";
import { photosByKey } from "@/lib/home-photos";

export const metadata: Metadata = {
  title: "Academics",
  description:
    "The school's academic programme, learning facilities and academic calendar.",
};

const classLevels = [
  { level: "Creche", key: "creche" },
  { level: "Kindergarten 1", key: "kindergarten1" },
  { level: "Kindergarten 2", key: "kindergarten2" },
  { level: "Nursery 1", key: "nursery1" },
  { level: "Nursery 2", key: "nursery2" },
  { level: "Basic 1", key: "basic1" },
  { level: "Basic 2", key: "basic2" },
  { level: "Basic 3", key: "basic3" },
  { level: "Basic 4", key: "basic4" },
  { level: "Basic 5", key: "basic5" },
  { level: "JSS 1", key: "jss1" },
  { level: "JSS 2", key: "jss2" },
  { level: "JSS 3", key: "jss3" },
  { level: "SS 1", key: "ss1" },
  { level: "SS 2", key: "ss2" },
  { level: "SS 3", key: "ss3" },
] as const;

export default async function AcademicsPage() {
  const settings = await getSettings();
  const p = settings.portals;
  const classSites = classLevels.filter(({ key }) => p.classSites[key]);
  const externalSite = p.externalProgrammes;
  const hasCalendar = Boolean(
    school.calendar.terms || school.calendar.summer,
  );

  return (
    <>
      <PageHeader
        title="Academics"
        intro="The school's academic programme, learning facilities and school year."
        crumbs={[{ label: "Academics" }]}
      />

      <div className="mx-auto max-w-site px-4 py-12 sm:px-6">
        {/* Calendar summary */}
        <section className="card flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-xl font-bold text-primary">The school year</h2>
            <p className="mt-1 text-sm text-primary/70">
              {hasCalendar
                ? [school.calendar.terms, school.calendar.summer]
                    .filter(Boolean)
                    .join(" ")
                : "Term dates and the school calendar are published on the academic calendar page."}
            </p>
          </div>
          <Link href="/calendar" className="btn-outline self-start sm:self-auto">
            View Calendar
          </Link>
        </section>

        {/* Programme sections */}
        {programmes.length > 0 ? (
          <div className="mt-12 space-y-12">
            {programmes.map((prog) => (
              <section
                key={prog.slug}
                id={prog.slug}
                className="scroll-mt-6 rounded-2xl bg-white p-6 shadow-sm ring-1 ring-primary/10 sm:p-8"
              >
                <p className="text-xs font-bold uppercase tracking-wide text-accent">
                  {prog.range}
                </p>
                <h2 className="mt-1 text-2xl font-bold text-primary">
                  {prog.title}
                </h2>
                <p className="mt-3 max-w-3xl leading-relaxed text-primary/80">
                  {prog.summary}
                </p>
                <div className="mt-6 flex flex-wrap gap-3">
                  <Link href="/admissions" className="btn-primary">
                    Admission Information
                  </Link>
                  <Link href="/contact" className="btn-outline">
                    Ask a Question
                  </Link>
                </div>
              </section>
            ))}
          </div>
        ) : (
          <section className="mt-12 rounded-2xl bg-white p-6 shadow-sm ring-1 ring-primary/10 sm:p-8">
            <h2 className="text-2xl font-bold text-primary">
              Programme information
            </h2>
            <p className="mt-3 max-w-3xl leading-relaxed text-primary/70">
              Programme information is not listed on this page at the moment.
              The admissions page explains how to apply, and the school office
              can answer specific questions about classes and subjects.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/admissions" className="btn-primary">
                Admissions
              </Link>
              <Link href="/contact" className="btn-outline">
                Contact the School
              </Link>
            </div>
          </section>
        )}

        {/* Class sites, when configured */}
        {classSites.length > 0 ? (
          <section className="mt-12">
            <h2 className="text-2xl font-bold text-primary">Class sites</h2>
            <p className="mt-2 max-w-2xl text-primary/70">
              Online class pages published by the school.
            </p>
            <ul className="mt-6 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {classSites.map(({ level, key }) => (
                <li key={key}>
                  <a
                    href={p.classSites[key]}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="card flex items-center justify-between p-4 font-semibold text-primary transition-shadow hover:shadow-md"
                  >
                    {level}
                    <span aria-hidden="true" className="text-accent">
                      ↗
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        {/* External programmes, when configured */}
        {externalSite ? (
          <section className="mt-12 rounded-2xl bg-primary p-8 text-white sm:p-10">
            <h2 className="text-2xl font-bold">External programmes</h2>
            <p className="mt-3 max-w-3xl text-white/75">
              External and professional programmes are administered through the
              school&apos;s dedicated programmes site. Visit it for entry
              requirements, schedules and enrolment.
            </p>
            <a
              href={externalSite}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-secondary mt-6"
            >
              Open Programmes Site ↗
            </a>
          </section>
        ) : null}

        {/* Facilities images */}
        <section className="mt-12">
          <h2 className="text-2xl font-bold text-primary">
            Learning facilities
          </h2>
          <p className="mt-2 max-w-2xl text-primary/70">
            Classrooms, a library and science laboratories support teaching and
            practical work.
          </p>
          <div className="mt-6 grid gap-4 sm:grid-cols-3">
            <SchoolPhoto photo={photosByKey.building} />
            <SchoolPhoto photo={photosByKey.courtyard} />
            <SchoolPhoto photo={photosByKey.gate} />
          </div>
        </section>
      </div>
    </>
  );
}
