import Link from "next/link";
import { SchoolMark } from "@/components/SchoolMark";
import { PortalNav, type PortalNavItem } from "./PortalNav";

export function PortalShell({
  eyebrow,
  name,
  homeHref,
  nav,
  signOut,
  children,
}: {
  eyebrow: string;
  name: string;
  homeHref: string;
  nav: PortalNavItem[];
  signOut: () => Promise<void>;
  children: React.ReactNode;
}) {
  return (
    <div className="mx-auto max-w-site px-4 py-8 sm:px-6">
      <section className="print:hidden rounded-3xl bg-primary px-5 py-6 text-white shadow-sm sm:px-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex min-w-0 items-center gap-3">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white p-1.5">
              <SchoolMark className="h-full w-full" />
            </span>
            <div className="min-w-0">
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-secondary">
                {eyebrow}
              </p>
              <p className="truncate font-heading text-xl font-bold">{name}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Link
              href="/"
              className="rounded-lg border border-white/25 px-3 py-2 text-xs font-semibold text-white/90 hover:border-white hover:text-white"
            >
              School website
            </Link>
            <form action={signOut}>
              <button
                type="submit"
                className="rounded-lg bg-white/10 px-3 py-2 text-xs font-semibold text-white hover:bg-white/20"
              >
                Sign out
              </button>
            </form>
          </div>
        </div>
        <div className="mt-6">
          <PortalNav items={nav} homeHref={homeHref} />
        </div>
      </section>

      <main className="mt-8">{children}</main>
    </div>
  );
}
