import type { Metadata } from "next";
import Image from "next/image";
import { getStaff, storageUrl } from "@/lib/data";
import { PageHeader } from "@/components/PageHeader";
import { SampleImage } from "@/components/SampleImage";

export const metadata: Metadata = {
  title: "Our Staff",
  description: "Meet the teachers and staff who work with our students every day.",
};

export default async function StaffPage() {
  const staff = await getStaff();

  return (
    <>
      <PageHeader
        title="Our Staff"
        intro="The teachers and staff who teach, guide and support our students."
        crumbs={[{ label: "Our Staff" }]}
      />

      <div className="mx-auto max-w-site px-4 py-12 sm:px-6">
        {staff.length === 0 ? (
          <div className="card mx-auto max-w-2xl text-center">
            <h2 className="text-xl font-bold text-primary">Staff profiles</h2>
            <p className="mt-2 text-sm text-primary/70">
              No staff profiles are listed at the moment. For questions about
              a class or member of staff, please contact the school office.
            </p>
          </div>
        ) : (
          <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {staff.map((s) => {
              const photo = storageUrl(s.photo_path);
              return (
                <li key={s.id} className="card">
                  {photo ? (
                    <Image
                      src={photo}
                      alt={`Portrait of ${s.name}`}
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
                    {s.name}
                  </h2>
                  {s.role ? (
                    <p className="text-sm font-semibold text-accent">{s.role}</p>
                  ) : null}
                  {s.bio ? (
                    <p className="mt-2 text-sm leading-relaxed text-primary/70">
                      {s.bio}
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
