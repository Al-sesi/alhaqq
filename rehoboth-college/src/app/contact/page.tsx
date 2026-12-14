import type { Metadata } from "next";
import { school } from "@/config/school";
import { getSettings, waLink } from "@/lib/settings";
import { PageHeader } from "@/components/PageHeader";
import { ContactForm } from "@/components/forms/ContactForm";

export const metadata: Metadata = {
  title: "Contact Us",
  description:
    "Contact the school using the online contact form.",
};

export default async function ContactPage() {
  const settings = await getSettings();
  const addressLines = [
    school.address.line1,
    [school.address.area, school.address.city].filter(Boolean).join(", "),
    [school.address.state, school.address.country].filter(Boolean).join(", "),
  ].filter(Boolean);
  const opening = [school.days, settings.hours].filter(Boolean).join(", ");
  const mapsHref = school.address.mapsQuery
    ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
        school.address.mapsQuery,
      )}`
    : "";

  return (
    <>
      <PageHeader
        title="Contact Us"
        intro="Send a message using the form below, and we will reply using the contact details you provide."
        crumbs={[{ label: "Contact" }]}
      />

      <div className="mx-auto max-w-site px-4 py-12 sm:px-6">
        <div className="grid gap-10 lg:grid-cols-2">
          <div>
            <h2 className="text-2xl font-bold text-primary">Get in touch</h2>

            {settings.phones.length ? (
              <section className="card mt-6">
                <h3 className="text-sm font-bold uppercase tracking-wide text-primary/60">
                  Phone
                </h3>
                <ul className="mt-2 space-y-1">
                  {settings.phones.map((ph) => (
                    <li key={ph}>
                      <a
                        href={`tel:${ph.replace(/\s/g, "")}`}
                        className="text-sm font-semibold text-primary hover:text-accent"
                      >
                        {ph}
                      </a>
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}

            {settings.email ? (
              <section className="card mt-4">
                <h3 className="text-sm font-bold uppercase tracking-wide text-primary/60">
                  Email
                </h3>
                <a
                  href={`mailto:${settings.email}`}
                  className="mt-2 block text-sm font-semibold text-primary hover:text-accent"
                >
                  {settings.email}
                </a>
              </section>
            ) : null}

            {opening ? (
              <section className="card mt-4">
                <h3 className="text-sm font-bold uppercase tracking-wide text-primary/60">
                  School hours
                </h3>
                <p className="mt-2 text-sm text-primary/80">{opening}</p>
              </section>
            ) : null}

            {addressLines.length ? (
              <section className="card mt-4">
                <h3 className="text-sm font-bold uppercase tracking-wide text-primary/60">
                  Address
                </h3>
                <address className="mt-2 text-sm not-italic leading-relaxed text-primary/80">
                  {addressLines.map((line, i) => (
                    <span key={line}>
                      {i > 0 ? <br /> : null}
                      {line}
                    </span>
                  ))}
                </address>
                {mapsHref ? (
                  <a
                    href={mapsHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-accent hover:underline"
                  >
                    Open in Google Maps ↗
                  </a>
                ) : null}
              </section>
            ) : null}

            {!settings.phones.length &&
            !settings.email &&
            !opening &&
            !addressLines.length ? (
              <section className="card mt-6">
                <h3 className="text-sm font-bold uppercase tracking-wide text-primary/60">
                  Contact details
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-primary/80">
                  The school&apos;s phone, email and address are being confirmed.
                  Please use the form on this page and the school will reply
                  using the contact details you provide.
                </p>
              </section>
            ) : null}

            {settings.whatsapp ? (
              <a
                href={waLink(settings, "Hello, I have a question.")}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-secondary mt-6"
              >
                Chat on WhatsApp
              </a>
            ) : null}
          </div>

          <div>
            <h2 className="text-2xl font-bold text-primary">Send a message</h2>
            <p className="mt-2 text-sm text-primary/70">
              Fill in the form and we will get back to you as soon as we can.
            </p>
            <div className="card mt-6">
              <ContactForm page="/contact" />
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
