import type { Metadata } from "next";
import Link from "next/link";
import { faqs } from "@/config/school";
import { getSettings, waLink } from "@/lib/settings";
import { PageHeader } from "@/components/PageHeader";

export const metadata: Metadata = {
  title: "Frequently Asked Questions",
  description:
    "Answers to common questions about admissions, contact and using the school website.",
};

export default async function FaqPage() {
  const settings = await getSettings();

  return (
    <>
      <PageHeader
        title="Frequently Asked Questions"
        intro="Quick answers to the questions families ask most often."
        crumbs={[{ label: "FAQ" }]}
      />

      <div className="mx-auto max-w-site px-4 py-12 sm:px-6">
        <div className="mx-auto max-w-3xl space-y-3">
          {faqs.map((f) => (
            <details key={f.q} className="card group">
              <summary className="cursor-pointer list-none font-semibold text-primary [&::-webkit-details-marker]:hidden">
                <span className="flex items-center justify-between gap-4">
                  {f.q}
                  <span
                    aria-hidden="true"
                    className="shrink-0 text-accent transition-transform group-open:rotate-45"
                  >
                    +
                  </span>
                </span>
              </summary>
              <p className="mt-3 text-sm leading-relaxed text-primary/70">
                {f.a}
              </p>
            </details>
          ))}
        </div>

        <div className="mx-auto mt-10 max-w-3xl rounded-2xl bg-primary p-8 text-white">
          <h2 className="text-xl font-bold">Still have questions?</h2>
          <p className="mt-2 text-sm text-white/75">
            We are happy to help. Use the contact form and the school will get
            back to you.
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            {settings.whatsapp ? (
              <a
                href={waLink(settings, "Hello, I have a question.")}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-secondary"
              >
                WhatsApp Us
              </a>
            ) : null}
            <Link
              href="/contact"
              className="btn border-2 border-white/30 text-white hover:border-white"
            >
              Contact Form
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}
