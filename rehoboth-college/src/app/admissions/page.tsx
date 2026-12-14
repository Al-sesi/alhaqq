import type { Metadata } from "next";
import Link from "next/link";
import { getSettings, waLink } from "@/lib/settings";
import { getFees, getDownloads, storageUrl } from "@/lib/data";
import { PageHeader } from "@/components/PageHeader";

export const metadata: Metadata = {
  title: "Admissions",
  description:
    "How to apply to the school: enquire, complete the application form, submit documents, and follow the school's assessment and enrolment process.",
};

const steps = [
  {
    title: "Enquire",
    text: "Use the contact form or WhatsApp to ask about the school and the right class. The school office can guide you through the options.",
  },
  {
    title: "Complete the application form",
    text: "Fill in the online application form on this website, or contact the school about a paper application.",
  },
  {
    title: "Submit required documents",
    text: "Provide the documents requested by the school along with the completed form. The checklist below covers the usual essentials.",
  },
  {
    title: "Assessment and enrolment",
    text: "Once the application is received, the school will contact you about the next steps, including any assessment and the enrolment process.",
  },
];

const requirements = [
  "Completed application form",
  "Child's birth certificate or declared date of birth",
  "Previous school records, where applicable",
  "A recent passport photograph",
];

export default async function AdmissionsPage() {
  const settings = await getSettings();
  const fees = await getFees();
  const downloads = (await getDownloads()).filter(
    (d) => d.category === "admissions",
  );
  const wa = settings.whatsapp
    ? waLink(settings, "Hello, I would like admission information.")
    : "";

  return (
    <>
      <PageHeader
        title="Admissions"
        intro="Joining the school is straightforward — here is how the process works."
        crumbs={[{ label: "Admissions" }]}
      />

      <div className="mx-auto max-w-site px-4 py-12 sm:px-6">
        <div className="flex flex-wrap gap-3">
          <Link href="/admissions/apply" className="btn-secondary">
            Apply Online
          </Link>
          {wa ? (
            <a
              href={wa}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-outline"
            >
              Chat on WhatsApp
            </a>
          ) : (
            <Link href="/contact" className="btn-outline">
              Ask a Question
            </Link>
          )}
        </div>

        <section className="mt-12">
          <h2 className="text-2xl font-bold text-primary">How to apply</h2>
          <ol className="mt-6 grid gap-5 sm:grid-cols-2">
            {steps.map((s, i) => (
              <li key={s.title} className="card">
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-primary font-heading text-sm font-bold text-white">
                  {i + 1}
                </span>
                <h3 className="mt-4 text-lg font-bold text-primary">
                  {s.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-primary/70">
                  {s.text}
                </p>
              </li>
            ))}
          </ol>
        </section>

        <section className="mt-12">
          <div className="card">
            <h2 className="text-xl font-bold text-primary">
              Required documents
            </h2>
            <p className="mt-1 text-sm text-primary/70">
              Please confirm the full list with the school office when you
              apply.
            </p>
            <ul className="mt-4 grid gap-2 sm:grid-cols-2">
              {requirements.map((r) => (
                <li
                  key={r}
                  className="flex items-start gap-2 text-sm text-primary/80"
                >
                  <span aria-hidden="true" className="mt-0.5 text-accent">
                    ✓
                  </span>
                  {r}
                </li>
              ))}
            </ul>
            <p className="mt-4 rounded-lg bg-cream px-4 py-2 text-xs text-primary/60">
              All document requirements are confirmed by the school office.
            </p>
          </div>
        </section>

        <section className="mt-12">
          <h2 className="text-2xl font-bold text-primary">Fees</h2>
          {fees.length === 0 ? (
            <p className="mt-4 max-w-2xl text-sm leading-relaxed text-primary/70">
              Fee information has not been published yet. Please use the
              contact form to ask the school office for current fees.
            </p>
          ) : (
            <ul className="mt-6 grid gap-4 lg:grid-cols-2">
              {fees.map((f) => (
                <li key={f.id} className="card">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <h3 className="font-bold text-primary">{f.title}</h3>
                      {f.programme ? (
                        <p className="text-xs font-semibold uppercase tracking-wide text-accent">
                          {f.programme}
                        </p>
                      ) : null}
                    </div>
                    {f.amount ? (
                      <p className="shrink-0 font-heading text-lg font-bold text-primary">
                        {f.amount}
                      </p>
                    ) : null}
                  </div>
                  {f.description ? (
                    <p className="mt-2 text-sm text-primary/70">
                      {f.description}
                    </p>
                  ) : null}
                </li>
              ))}
            </ul>
          )}
        </section>

        {downloads.length > 0 ? (
          <section className="mt-12">
            <h2 className="text-2xl font-bold text-primary">
              Admissions documents
            </h2>
            <ul className="mt-6 grid gap-4 sm:grid-cols-2">
              {downloads.map((d) => {
                const href = d.external_url || storageUrl(d.file_path);
                if (!href) return null;
                const external = !!d.external_url;
                return (
                  <li key={d.id} className="card">
                    <span className="inline-block rounded-full bg-accent/10 px-3 py-0.5 text-[11px] font-bold uppercase tracking-wide text-accent">
                      {d.category}
                    </span>
                    <h3 className="mt-2 font-bold text-primary">{d.title}</h3>
                    {d.description ? (
                      <p className="mt-1 text-sm text-primary/70">
                        {d.description}
                      </p>
                    ) : null}
                    <a
                      href={href}
                      {...(external
                        ? { target: "_blank", rel: "noopener noreferrer" }
                        : { download: true })}
                      className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-accent hover:underline"
                    >
                      Download {external ? "↗" : ""}
                    </a>
                  </li>
                );
              })}
            </ul>
          </section>
        ) : null}

        <section className="mt-12 rounded-2xl bg-primary p-8 text-white sm:p-10">
          <h2 className="text-2xl font-bold">Ready to begin?</h2>
          <p className="mt-3 max-w-2xl text-white/75">
            Complete the online application form in a few minutes, or contact
            the school first if you have questions.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/admissions/apply" className="btn-secondary">
              Apply Online
            </Link>
            {wa ? (
              <a
                href={wa}
                target="_blank"
                rel="noopener noreferrer"
                className="btn border-2 border-white/30 text-white hover:border-white"
              >
                WhatsApp Us
              </a>
            ) : (
              <Link
                href="/contact"
                className="btn border-2 border-white/30 text-white hover:border-white"
              >
                Contact the School
              </Link>
            )}
          </div>
        </section>
      </div>
    </>
  );
}
