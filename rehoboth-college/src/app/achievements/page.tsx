import type { Metadata } from "next";
import Link from "next/link";
import { getAchievements } from "@/lib/data";
import { PageHeader } from "@/components/PageHeader";

export const metadata: Metadata = {
  title: "Achievements",
  description:
    "Achievements and milestones published by the school.",
};

export default async function AchievementsPage() {
  const more = await getAchievements();

  return (
    <>
      <PageHeader
        title="Achievements"
        intro="Recognition and milestones the school chooses to publish."
        crumbs={[{ label: "Achievements" }]}
      />

      <div className="mx-auto max-w-site px-4 py-12 sm:px-6">
        {more.length === 0 ? (
          <div className="card mx-auto max-w-2xl text-center">
            <h2 className="text-xl font-bold text-primary">
              No achievements listed yet
            </h2>
            <p className="mt-2 text-sm text-primary/70">
              There are no achievements on this page at the moment. Learn more
              about the school or get in touch.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Link href="/about" className="btn-primary">
                About the School
              </Link>
              <Link href="/contact" className="btn-outline">
                Contact Us
              </Link>
            </div>
          </div>
        ) : (
          <ul className="grid gap-5 sm:grid-cols-2">
            {more.map((a) => (
              <li key={a.id} className="card flex gap-4">
                {a.year ? (
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-accent/10 font-heading text-sm font-bold text-accent">
                    {a.year}
                  </span>
                ) : null}
                <div>
                  <h2 className="font-bold text-primary">{a.title}</h2>
                  {a.detail ? (
                    <p className="mt-1 text-sm leading-relaxed text-primary/70">
                      {a.detail}
                    </p>
                  ) : null}
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </>
  );
}
