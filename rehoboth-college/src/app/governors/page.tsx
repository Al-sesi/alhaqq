import type { Metadata } from "next";
import Image from "next/image";
import { getGovernors, storageUrl } from "@/lib/data";
import { PageHeader } from "@/components/PageHeader";
import { SampleImage } from "@/components/SampleImage";

export const metadata: Metadata = {
  title: "Board of Governors",
  description:
    "Meet the Board of Governors — the people who guide the school's vision and standards.",
};

export default async function GovernorsPage() {
  const governors = await getGovernors();

  return (
    <>
      <PageHeader
        title="Board of Governors"
        intro="The people who guide the school's vision, standards and long-term direction."
        crumbs={[{ label: "Board of Governors" }]}
      />

      <div className="mx-auto max-w-site px-4 py-12 sm:px-6">
        {governors.length === 0 ? (
          <div className="card mx-auto max-w-2xl text-center">
            <h2 className="text-xl font-bold text-primary">
              Board profiles
            </h2>
            <p className="mt-2 text-sm text-primary/70">
              No governor profiles are listed at the moment. For questions
              about the school&apos;s governance, please contact the school
              office.
            </p>
          </div>
        ) : (
          <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {governors.map((g) => {
              const photo = storageUrl(g.photo_path);
              return (
                <li key={g.id} className="card">
                  {photo ? (
                    <Image
                      src={photo}
                      alt={`Portrait of ${g.name}`}
                      width={400}
                      height={480}
                      className="aspect-[5/6] w-full rounded-xl object-cover"
                    />
                  ) : (
                    <SampleImage
                      label="Sample image — portrait"
                      ratio="aspect-[5/6]"
                    />
                  )}
                  <h2 className="mt-4 text-lg font-bold text-primary">
                    {g.name}
                  </h2>
                  <p className="text-sm font-semibold text-accent">{g.role}</p>
                  {g.bio ? (
                    <p className="mt-2 text-sm leading-relaxed text-primary/70">
                      {g.bio}
                    </p>
                  ) : null}
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </>
  );
}
