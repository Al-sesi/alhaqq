import type { Metadata } from "next";
import Link from "next/link";
import { school, identityThemes } from "@/config/school";
import { PageHeader } from "@/components/PageHeader";
import { SchoolPhoto } from "@/components/SchoolPhoto";
import { photosByKey } from "@/lib/home-photos";

export const metadata: Metadata = {
  title: "About Us",
  description:
    "Learn about the school — its story, mission, values and the people who guide it.",
};

const peopleLinks = [
  {
    title: "Principal's Message",
    text: "A welcome from the head of the school.",
    href: "/principal",
  },
  {
    title: "Board of Governors",
    text: "The people responsible for the school's vision and standards.",
    href: "/governors",
  },
  {
    title: "Our Staff",
    text: "The teachers and staff who work with our students every day.",
    href: "/staff",
  },
  {
    title: "Careers",
    text: "Current vacancies and information for prospective staff.",
    href: "/careers",
  },
];

export default function AboutPage() {
  return (
    <>
      <PageHeader
        title="About the School"
        intro={
          school.legalType
            ? school.legalType
            : "The story, values and people behind the school."
        }
        crumbs={[{ label: "About" }]}
      />

      <div className="mx-auto max-w-site px-4 py-12 sm:px-6">
        <section className="grid items-start gap-10 lg:grid-cols-2">
          <div className="prose-school">
            <h2 className="mt-0">Our school</h2>
            <p>
              This is the online home of {school.name}. The site brings
              together the information families and staff ask for most —
              admissions, academic life, news, events and contact details.
            </p>
            {school.established || school.mission ? (
              <p>
                {school.established
                  ? `The school was established in ${school.established}. `
                  : ""}
                {school.mission ? school.mission : ""}
              </p>
            ) : null}
            {school.motto ? (
              <p>
                The school motto — <em>“{school.motto}”</em> — sums up the
                standard the school sets for itself.
              </p>
            ) : null}
            <p>
              To learn more, start with the admissions pages or send the school
              a message using the contact form.
            </p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
            <SchoolPhoto photo={photosByKey.gate} />
            <SchoolPhoto photo={photosByKey.building} />
          </div>
        </section>

        {school.mission || school.motto ? (
          <section className="mt-16 rounded-2xl bg-primary p-8 text-white sm:p-10">
            <h2 className="text-2xl font-bold">Our mission</h2>
            {school.mission ? (
              <p className="mt-4 max-w-3xl text-lg leading-relaxed text-white/85">
                {school.mission}
              </p>
            ) : null}
            {school.motto ? (
              <p className="mt-6 text-sm italic text-secondary">
                Motto: “{school.motto}”
              </p>
            ) : null}
          </section>
        ) : null}

        {identityThemes.length > 0 ? (
          <section className="mt-16">
            <div className="mb-8 max-w-2xl">
              <h2 className="text-3xl font-bold text-primary">Our values</h2>
              <p className="mt-2 text-primary/70">
                The everyday standards that shape school life.
              </p>
            </div>
            <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {identityThemes.map((t) => (
                <li key={t.title} className="card">
                  <h3 className="text-lg font-bold text-primary">{t.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-primary/70">
                    {t.text}
                  </p>
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        <section className="mt-16">
          <div className="mb-8 max-w-2xl">
            <h2 className="text-3xl font-bold text-primary">Our people</h2>
            <p className="mt-2 text-primary/70">
              The leadership and staff behind the school.
            </p>
          </div>
          <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {peopleLinks.map((item) => (
              <li key={item.href} className="card flex flex-col">
                <h3 className="text-lg font-bold text-primary">{item.title}</h3>
                <p className="mt-2 flex-1 text-sm text-primary/70">
                  {item.text}
                </p>
                <Link
                  href={item.href}
                  className="mt-4 text-sm font-semibold text-accent hover:underline"
                >
                  Read more →
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <section className="mt-16">
          <div className="grid gap-4 sm:grid-cols-3">
            <SchoolPhoto photo={photosByKey.courtyard} />
            <SchoolPhoto photo={photosByKey.signboard} />
            <SchoolPhoto photo={photosByKey.building} />
          </div>
        </section>

        <section className="mt-16 flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-white p-6 shadow-sm ring-1 ring-primary/10 sm:p-8">
          <div>
            <h2 className="text-xl font-bold text-primary">
              Come and see the school for yourself
            </h2>
            <p className="mt-1 text-sm text-primary/70">
              Arrange a visit by contacting the school office, or begin an
              application online.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link href="/contact" className="btn-primary">
              Contact Us
            </Link>
            <Link href="/admissions" className="btn-outline">
              Admissions
            </Link>
          </div>
        </section>
      </div>
    </>
  );
}
