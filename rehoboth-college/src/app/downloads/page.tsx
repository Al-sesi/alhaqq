import type { Metadata } from "next";
import { getDownloads, storageUrl } from "@/lib/data";
import { PageHeader } from "@/components/PageHeader";

export const metadata: Metadata = {
  title: "Downloads",
  description:
    "Downloadable school documents, forms, handbooks and publications.",
};

export default async function DownloadsPage() {
  const downloads = await getDownloads();

  return (
    <>
      <PageHeader
        title="Downloads"
        intro="School documents, forms and publications — all in one place."
        crumbs={[{ label: "Downloads" }]}
      />

      <div className="mx-auto max-w-site px-4 py-12 sm:px-6">
        {downloads.length === 0 ? (
          <div className="card mx-auto max-w-2xl text-center">
            <h2 className="text-xl font-bold text-primary">
              No documents available yet
            </h2>
            <p className="mt-2 text-sm text-primary/70">
              There are no documents in the library at the moment. For any
              document you need right away, please contact the school office.
            </p>
          </div>
        ) : (
          <ul className="grid gap-4 sm:grid-cols-2">
            {downloads.map((d) => {
              const href = d.external_url || storageUrl(d.file_path);
              if (!href) return null;
              const external = !!d.external_url;
              return (
                <li key={d.id} className="card flex flex-col">
                  <div className="flex items-start justify-between gap-3">
                    <h2 className="font-bold text-primary">{d.title}</h2>
                    {d.category ? (
                      <span className="shrink-0 rounded-full bg-accent/10 px-3 py-0.5 text-[11px] font-bold uppercase tracking-wide text-accent">
                        {d.category}
                      </span>
                    ) : null}
                  </div>
                  {d.description ? (
                    <p className="mt-2 flex-1 text-sm text-primary/70">
                      {d.description}
                    </p>
                  ) : null}
                  <a
                    href={href}
                    {...(external
                      ? { target: "_blank", rel: "noopener noreferrer" }
                      : { download: true })}
                    className="mt-4 inline-flex items-center gap-1 self-start text-sm font-semibold text-accent hover:underline"
                  >
                    Download {external ? "↗" : ""}
                  </a>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </>
  );
}
