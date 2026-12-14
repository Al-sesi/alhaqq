import Link from "next/link";
import { school } from "@/config/school";
import type { Settings } from "@/lib/settings";
import { SchoolMark } from "./SchoolMark";

const schoolLinks = [
  { href: "/about", label: "About the School" },
  { href: "/academics", label: "Academics" },
  { href: "/admissions", label: "Admissions" },
  { href: "/student-life", label: "Student Life" },
  { href: "/achievements", label: "Achievements" },
  { href: "/news", label: "News & Events" },
  { href: "/gallery", label: "Gallery" },
  { href: "/calendar", label: "Academic Calendar" },
];

const informationLinks = [
  { href: "/principal", label: "Principal's Message" },
  { href: "/governors", label: "Board of Governors" },
  { href: "/staff", label: "Our Staff" },
  { href: "/portals", label: "Portals" },
  { href: "/parent/login", label: "Parent login" },
  { href: "/downloads", label: "Downloads" },
  { href: "/careers", label: "Careers" },
  { href: "/cooperative", label: "Staff Cooperative" },
  { href: "/faq", label: "FAQ" },
  { href: "/privacy", label: "Privacy Policy" },
  { href: "/terms", label: "Terms of Use" },
];

function LinkColumn({
  title,
  links,
}: {
  title: string;
  links: { href: string; label: string }[];
}) {
  return (
    <nav aria-label={title}>
      <h2 className="text-xs font-bold uppercase tracking-[0.18em] text-primary/80">
        {title}
      </h2>
      <ul className="mt-4 space-y-2 lg:mt-5 lg:space-y-2.5">
        {links.map((link) => (
          <li key={link.href}>
            <Link
              href={link.href}
              className="inline-block py-0.5 pr-2 text-sm leading-snug text-primary/80 hover:text-primary hover:underline"
            >
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export function SiteFooter({ settings }: { settings: Settings }) {
  const socials = Object.entries(settings.socials).filter(([, url]) => url);
  const addressLines = [
    school.address.line1,
    [school.address.area, school.address.city].filter(Boolean).join(", "),
    [school.address.state, school.address.country].filter(Boolean).join(", "),
  ].filter(Boolean);
  const opening = [school.days, settings.hours].filter(Boolean).join(", ");
  const hasContactDetails =
    addressLines.length > 0 ||
    settings.phones.length > 0 ||
    Boolean(settings.email) ||
    Boolean(opening);

  return (
    <footer className="border-t border-primary/10 bg-secondary-light text-primary print:hidden">
      <div className="mx-auto max-w-site px-4 py-12 sm:px-6 sm:py-14">
        <div className="grid grid-cols-2 gap-8 lg:grid-cols-12 lg:gap-8">
          <div className="col-span-2 lg:col-span-3">
            <Link href="/" className="inline-flex items-center gap-3">
              <SchoolMark className="h-11 w-11 shrink-0" />
              <span className="font-heading text-xl font-bold leading-tight">
                {school.shortName}
              </span>
            </Link>
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-primary/80">
              The official website of {school.name}
              {school.legalType ? `, ${school.legalType.toLowerCase()}` : ""}.
            </p>
            {socials.length > 0 ? (
              <ul className="mt-5 flex flex-wrap gap-x-4 gap-y-2">
                {socials.map(([name, url]) => (
                  <li key={name}>
                    <a
                      href={url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sm font-medium capitalize text-accent hover:underline"
                    >
                      {name}
                    </a>
                  </li>
                ))}
              </ul>
            ) : null}
          </div>

          <div className="lg:col-span-3">
            <LinkColumn title="Explore" links={schoolLinks} />
          </div>

          <div className="lg:col-span-3">
            <LinkColumn title="Information" links={informationLinks} />
          </div>

          <div className="col-span-2 lg:col-span-3">
            <h2 className="text-xs font-bold uppercase tracking-[0.18em] text-primary/80">
              Contact
            </h2>
            {hasContactDetails ? (
              <address className="mt-5 space-y-3 text-sm not-italic text-primary/80">
                {addressLines.length ? (
                  <p>
                    {addressLines.map((line, i) => (
                      <span key={line}>
                        {i > 0 ? <br /> : null}
                        {line}
                      </span>
                    ))}
                  </p>
                ) : null}
                {settings.phones.length ? (
                  <p>
                    {settings.phones.map((p) => (
                      <a
                        key={p}
                        href={`tel:${p.replace(/\s/g, "")}`}
                        className="block break-words hover:text-primary"
                      >
                        {p}
                      </a>
                    ))}
                  </p>
                ) : null}
                {settings.email ? (
                  <p>
                    <a
                      href={`mailto:${settings.email}`}
                      className="break-words hover:text-primary"
                    >
                      {settings.email}
                    </a>
                  </p>
                ) : null}
                {opening ? <p>{opening}</p> : null}
              </address>
            ) : null}
            <Link href="/contact" className="btn-primary mt-6">
              Send us a message
            </Link>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-2 border-t border-primary/10 pt-6 text-xs text-primary/70 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} {school.name}. All rights reserved.
          </p>
          {school.motto ? <p className="italic">“{school.motto}”</p> : null}
        </div>
      </div>
    </footer>
  );
}
