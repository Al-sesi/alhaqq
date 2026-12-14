import type { Metadata } from "next";
import Link from "next/link";
import { getSettings, waLink } from "@/lib/settings";
import { PageHeader } from "@/components/PageHeader";
import { PortalCards } from "@/components/PortalCards";

export const metadata: Metadata = {
  title: "Portals",
  description:
    "One hub for online applications, payments, class sites and school portals.",
};

export default async function PortalsPage() {
  const settings = await getSettings();
  const cooperative = settings.portals.cooperativeLogin;

  return (
    <>
      <PageHeader
        title="Portals"
        intro="Applications, payments, class sites and member portals in one place."
        crumbs={[{ label: "Portals" }]}
      />

      <div className="mx-auto max-w-site px-4 py-12 sm:px-6">
        <section aria-labelledby="school-portals">
          <h2 id="school-portals" className="text-xl font-bold text-primary">
            School portals
          </h2>
          <p className="mt-1 max-w-2xl text-sm text-primary/70">
            Results, ID cards and feedback are handled inside this website. Sign in to the
            portal that matches you.
          </p>
          <ul className="mt-5 grid gap-4 sm:grid-cols-3">
            {[
              {
                href: "/parent/login",
                title: "Parent portal",
                text: "View your child's published results, print the report sheet and ID card, and send complaints or reviews.",
                cta: "Parent sign in",
              },
              {
                href: "/student/login",
                title: "Student portal",
                text: "Add your passport photograph, view your ID card and see your published results.",
                cta: "Student sign in",
              },
              {
                href: "/teacher/login",
                title: "Teacher dashboard",
                text: "Compile CA1, CA2 and exam scores for your classes, write remarks and publish results.",
                cta: "Teacher sign in",
              },
            ].map((portal) => (
              <li key={portal.href}>
                <Link
                  href={portal.href}
                  className="card flex h-full flex-col transition-shadow hover:shadow-md"
                >
                  <h3 className="font-heading text-lg font-bold text-primary">{portal.title}</h3>
                  <p className="mt-2 flex-1 text-sm leading-relaxed text-primary/70">
                    {portal.text}
                  </p>
                  <span className="mt-4 text-sm font-semibold text-accent">{portal.cta} →</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <div className="mt-12 border-t border-primary/10 pt-10">
          <h2 className="text-xl font-bold text-primary">Other school links</h2>
          <p className="mt-1 text-sm text-primary/60">
            External payment, class and programme links published by the school.
          </p>
        </div>

        <PortalCards settings={settings} />

        {cooperative ? (
          <section className="card mt-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-xl font-bold text-primary">
                Staff Cooperative Society
              </h2>
              <p className="mt-1 text-sm text-primary/70">
                Cooperative society members can log in to their account.
              </p>
            </div>
            <a
              href={cooperative}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-primary self-start sm:self-auto"
            >
              Cooperative Login ↗
            </a>
          </section>
        ) : null}

        <section className="mt-8 rounded-2xl bg-primary p-8 text-white sm:p-10">
          <h2 className="text-2xl font-bold">Need help?</h2>
          <p className="mt-3 max-w-2xl text-white/75">
            If you are not sure which portal you need, or a link is not working
            for you, get in touch and we will point you in the right direction.
          </p>
          {settings.phones.length ? (
            <ul className="mt-5 space-y-1 text-sm text-white/85">
              {settings.phones.map((ph) => (
                <li key={ph}>
                  <a
                    href={`tel:${ph.replace(/\s/g, "")}`}
                    className="hover:text-secondary"
                  >
                    {ph}
                  </a>
                </li>
              ))}
            </ul>
          ) : null}
          <div className="mt-6 flex flex-wrap gap-3">
            {settings.whatsapp ? (
              <a
                href={waLink(
                  settings,
                  "Hello, I need help with the school portals.",
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-secondary"
              >
                Message Us on WhatsApp
              </a>
            ) : null}
            <Link
              href="/contact"
              className="btn border-2 border-white/30 text-white hover:border-white"
            >
              Contact the School
            </Link>
          </div>
        </section>
      </div>
    </>
  );
}
