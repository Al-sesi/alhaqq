import Link from "next/link";
import { nav, school } from "@/config/school";
import { MobileNav } from "./MobileNav";
import { SchoolMark } from "./SchoolMark";

export function SiteHeader({ phones }: { phones: string[] }) {
  return (
    <header className="sticky top-0 z-40 bg-white/95 shadow-sm backdrop-blur print:hidden">
      <div className="mx-auto flex max-w-site items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <Link href="/" className="flex min-w-0 items-center gap-3">
          <SchoolMark className="h-11 w-11 shrink-0" />
          <span className="min-w-0">
            <span className="block truncate font-heading text-lg font-bold leading-tight text-primary">
              {school.shortName}
            </span>
            {school.motto ? (
              <span className="hidden text-[11px] font-medium uppercase tracking-wide text-primary/50 sm:block">
                {school.motto}
              </span>
            ) : null}
          </span>
        </Link>

        <nav aria-label="Main" className="hidden items-center gap-1 lg:flex">
          {nav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="rounded-lg px-3 py-2 text-sm font-medium text-primary/80 hover:bg-primary/5 hover:text-primary"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <Link
            href="/search"
            aria-label="Search the site"
            className="rounded-lg p-2 text-primary/70 hover:bg-primary/5 hover:text-primary"
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              className="h-5 w-5"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-3.5-3.5" />
            </svg>
          </Link>
          <Link
            href="/parent/login"
            className="hidden rounded-lg border border-primary/25 px-3 py-2 text-sm font-semibold text-primary hover:border-primary hover:bg-primary/5 sm:inline-flex"
          >
            Parent login
          </Link>
          <Link
            href="/admissions/apply"
            className="btn-primary hidden !px-4 !py-2 sm:inline-flex"
          >
            Apply Now
          </Link>
          <MobileNav phone={phones[0] ?? ""} />
        </div>
      </div>
    </header>
  );
}
