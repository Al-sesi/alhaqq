import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/PageHeader";
import { SchoolPhoto } from "@/components/SchoolPhoto";
import { photosByKey } from "@/lib/home-photos";

export const metadata: Metadata = {
  title: "Student Life",
  description:
    "School life beyond the classroom — daily routines, facilities, rules and activities.",
};

export default function StudentLifePage() {
  return (
    <>
      <PageHeader
        title="Student Life"
        intro="What a school day looks like — and the spaces and activities that fill it."
        crumbs={[{ label: "Student Life" }]}
      />

      <div className="mx-auto max-w-site px-4 py-12 sm:px-6">
        <section className="grid items-start gap-10 lg:grid-cols-2">
          <div className="prose-school">
            <h2 className="mt-0">A day at school</h2>
            <p>
              School life is built around a steady daily rhythm: arrival and
              registration, lessons, a break, more lessons, and the journey
              home. The exact start and finish times, and the timetable for each
              class, are confirmed by the school.
            </p>
            <p>
              The school publishes its timetable and other useful documents in
              the Downloads library. If you need a copy of the current
              timetable, contact the school office.
            </p>
            <p>
              Medical and fitness forms, where required, are also available
              through the Downloads library.
            </p>
          </div>
          <div className="card">
            <h3 className="text-lg font-bold text-primary">
              The school day
            </h3>
            <ul className="mt-4 space-y-3 text-sm">
              {[
                "Arrival and registration",
                "Lessons",
                "Break",
                "Lessons",
                "Close of day",
              ].map((item) => (
                <li
                  key={item}
                  className="flex items-center gap-3 border-b border-primary/10 pb-3 last:border-0 last:pb-0"
                >
                  <span
                    aria-hidden="true"
                    className="h-2 w-2 shrink-0 rounded-full bg-accent"
                  />
                  <span className="text-primary/80">{item}</span>
                </li>
              ))}
            </ul>
            <p className="mt-4 text-xs text-primary/50">
              The confirmed timetable, including times, is available from the
              school and in the Downloads library.
            </p>
          </div>
        </section>

        <section className="mt-16">
          <div className="mb-8 max-w-2xl">
            <h2 className="text-3xl font-bold text-primary">Facilities</h2>
            <p className="mt-2 text-primary/70">
              Spaces that support teaching, reading and practical work.
            </p>
          </div>
          <div className="grid gap-6 sm:grid-cols-3">
            <div className="card">
              <SchoolPhoto photo={photosByKey.courtyard} caption={false} />
              <h3 className="mt-4 font-bold text-primary">
                Science laboratories
              </h3>
              <p className="mt-1 text-sm text-primary/70">
                Rooms for practical science lessons and hands-on experiments.
              </p>
            </div>
            <div className="card">
              <SchoolPhoto photo={photosByKey.building} caption={false} />
              <h3 className="mt-4 font-bold text-primary">Library</h3>
              <p className="mt-1 text-sm text-primary/70">
                A quiet place for reading, research and independent study.
              </p>
            </div>
            <div className="card">
              <SchoolPhoto photo={photosByKey.gate} caption={false} />
              <h3 className="mt-4 font-bold text-primary">Classrooms</h3>
              <p className="mt-1 text-sm text-primary/70">
                Bright, orderly rooms that give every lesson a focused setting.
              </p>
            </div>
          </div>
        </section>

        <section className="mt-16 grid gap-5 sm:grid-cols-2">
          <Link
            href="/student-life/rules"
            className="card flex h-full flex-col transition-shadow hover:shadow-md"
          >
            <h3 className="text-lg font-bold text-primary">
              Rules & Regulations
            </h3>
            <p className="mt-2 flex-1 text-sm text-primary/70">
              The standards of conduct, appearance and honesty expected of
              every student.
            </p>
            <span className="mt-4 text-sm font-semibold text-accent">
              Read the rules →
            </span>
          </Link>
          <Link
            href="/student-life/extracurriculars"
            className="card flex h-full flex-col transition-shadow hover:shadow-md"
          >
            <h3 className="text-lg font-bold text-primary">
              Extracurricular Activities
            </h3>
            <p className="mt-2 flex-1 text-sm text-primary/70">
              Clubs, competitions, enrichment programmes and sport.
            </p>
            <span className="mt-4 text-sm font-semibold text-accent">
              Explore activities →
            </span>
          </Link>
        </section>
      </div>
    </>
  );
}
