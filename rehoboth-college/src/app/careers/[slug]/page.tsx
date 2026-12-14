import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getCareerBySlug } from "@/lib/data";
import { formatDate } from "@/lib/utils";
import { PageHeader } from "@/components/PageHeader";
import { JobApplicationForm } from "@/components/forms/JobApplicationForm";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: { slug: string };
}): Promise<Metadata> {
  const career = await getCareerBySlug(params.slug);
  if (!career) return { title: "Careers" };
  return {
    title: `${career.title} — Vacancy`,
    description: career.description ?? `Apply for the ${career.title} role at the school.`,
  };
}

function toParagraphs(text: string | null): string[] {
  if (!text) return [];
  return text
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);
}

export default async function CareerPage({
  params,
}: {
  params: { slug: string };
}) {
  const career = await getCareerBySlug(params.slug);
  if (!career) notFound();

  const description = toParagraphs(career.description);
  const requirements = toParagraphs(career.requirements);

  return (
    <>
      <PageHeader
        title={career.title}
        intro={
          career.deadline
            ? `Applications close ${formatDate(career.deadline)}.`
            : undefined
        }
        crumbs={[{ href: "/careers", label: "Careers" }, { label: career.title }]}
      />

      <div className="mx-auto max-w-site px-4 py-12 sm:px-6">
        <div className="mx-auto max-w-3xl">
          {description.length > 0 && (
            <div className="prose-school">
              {description.map((p) => (
                <p key={p.slice(0, 40)}>{p}</p>
              ))}
            </div>
          )}

          {requirements.length > 0 && (
            <section className="mt-8">
              <h2 className="text-xl font-bold text-primary">Requirements</h2>
              <div className="prose-school mt-3">
                {requirements.map((p) => (
                  <p key={p.slice(0, 40)}>{p}</p>
                ))}
              </div>
            </section>
          )}

          <section className="card mt-10">
            <h2 className="text-xl font-bold text-primary">Apply for this role</h2>
            <p className="mt-2 text-sm text-primary/70">
              Complete the form below. Fields marked as required must be
              filled, and you may attach your CV and supporting documents.
            </p>
            <div className="mt-6">
              <JobApplicationForm
                careerId={career.id}
                careerTitle={career.title}
              />
            </div>
          </section>

          <p className="mt-8">
            <Link href="/careers" className="btn-outline">
              ← All Vacancies
            </Link>
          </p>
        </div>
      </div>
    </>
  );
}
