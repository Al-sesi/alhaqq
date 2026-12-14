import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/PageHeader";
import { SchoolPhoto } from "@/components/SchoolPhoto";
import { photosByKey } from "@/lib/home-photos";

export const metadata: Metadata = {
  title: "Extracurricular Activities",
  description:
    "Clubs, competitions, enrichment programmes and sport offered alongside classroom learning.",
};

const activities = [
  {
    title: "Clubs and societies",
    text: "Clubs and societies give students a chance to explore interests beyond the classroom, build friendships and grow in confidence.",
  },
  {
    title: "Academic and creative competitions",
    text: "Students can test themselves in academic and creative competitions, with the school celebrating their effort and progress.",
  },
  {
    title: "Enrichment programmes",
    text: "Enrichment activities stretch students beyond the syllabus, deepening what they learn in class and opening new interests.",
  },
  {
    title: "Sports and recreation",
    text: "Sport and recreation give students room to stay active, learn teamwork and balance the demands of classroom work.",
  },
  {
    title: "School events",
    text: "Assemblies, celebrations and school events bring the community together and give students opportunities to contribute.",
  },
  {
    title: "Leadership",
    text: "Students can take on responsibilities that help them practise organisation, service and leadership.",
  },
];

export default function ExtracurricularsPage() {
  return (
    <>
      <PageHeader
        title="Extracurricular Activities"
        intro="School life extends well beyond the classroom."
        crumbs={[
          { href: "/student-life", label: "Student Life" },
          { label: "Extracurriculars" },
        ]}
      />

      <div className="mx-auto max-w-site px-4 py-12 sm:px-6">
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {activities.map((a) => (
            <li key={a.title} className="card">
              <h2 className="text-lg font-bold text-primary">{a.title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-primary/70">
                {a.text}
              </p>
            </li>
          ))}
        </ul>

        <div className="mt-10 grid gap-4 sm:grid-cols-3">
          <SchoolPhoto photo={photosByKey.courtyard} />
          <SchoolPhoto photo={photosByKey.gate} />
          <SchoolPhoto photo={photosByKey.building} />
        </div>

        <div className="mt-10 flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-white p-6 shadow-sm ring-1 ring-primary/10 sm:p-8">
          <div>
            <h2 className="text-xl font-bold text-primary">
              Want to know what is running this term?
            </h2>
            <p className="mt-1 text-sm text-primary/70">
              Contact the school office for the current list of clubs,
              activities and events.
            </p>
          </div>
          <Link href="/contact" className="btn-primary">
            Contact Us
          </Link>
        </div>
      </div>
    </>
  );
}
