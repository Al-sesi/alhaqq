import type { Metadata } from "next";
import Link from "next/link";
import { getCareers } from "@/lib/data";
import { formatDate } from "@/lib/utils";
import { PageHeader } from "@/components/PageHeader";

export const metadata: Metadata = {
  title: "Careers",
  description:
    "Current vacancies at the school and information on how to apply.",
};

export default async function CareersPage() {
  const careers = await getCareers();

  return (
    <>
      <PageHeader
        title="Careers"
        intro="Work at a school that takes teaching — and character — seriously."
        crumbs={[{ label: "Careers" }]}
      />

      <div className="mx-auto max-w-site px-4 py-12 sm:px-6">
        <p className="max-w-3xl leading-relaxed text-primary/80">
          Open positions are listed below. Each listing includes an online
          application form and details of what to send.
        </p>

        {careers.length === 0 ? (
          <div className="card mx-auto mt-8 max-w-2xl text-center">
            <h2 className="text-xl font-bold text-primary">
              There are no open positions at the moment. Check back soon.
            </h2>
            <p className="mt-2 text-sm text-primary/70">
              If you would like to put yourself forward speculatively, please
              use the contact form and tell us about yourself — we keep note of
              good people.
            </p>
            <Link href="/contact" className="btn-outline mt-6">
              Contact Form
            </Link>
          </div>
        ) : (
          <ul className="mt-8 grid gap-5 sm:grid-cols-2">
            {careers.map((c) => (
              <li key={c.id} className="card flex flex-col">
                <h2 className="text-lg font-bold text-primary">
                  <Link
                    href={`/careers/${c.slug}`}
                    className="hover:underline"
                  >
                    {c.title}
                  </Link>
                </h2>
                {c.description ? (
                  <p className="mt-2 flex-1 text-sm leading-relaxed text-primary/70">
                    {c.description}
                  </p>
                ) : (
                  <div className="flex-1" />
                )}
                {c.deadline ? (
                  <p className="mt-3 text-xs font-semibold uppercase tracking-wide text-primary/50">
                    Apply by {formatDate(c.deadline)}
                  </p>
                ) : null}
                <Link
                  href={`/careers/${c.slug}`}
                  className="mt-4 text-sm font-semibold text-accent"
                >
                  View & Apply →
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </>
  );
}
