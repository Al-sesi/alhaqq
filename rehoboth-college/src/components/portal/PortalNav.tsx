"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export type PortalNavItem = { href: string; label: string };

export function PortalNav({
  items,
  homeHref,
}: {
  items: PortalNavItem[];
  homeHref: string;
}) {
  const pathname = usePathname();

  return (
    <nav aria-label="Portal" className="print:hidden">
      <ul className="flex flex-wrap gap-2">
        {items.map((item) => {
          const active =
            pathname === item.href ||
            (item.href !== homeHref && pathname.startsWith(item.href));
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={
                  active
                    ? "inline-flex rounded-full bg-white px-4 py-2 text-sm font-semibold text-primary shadow-sm"
                    : "inline-flex rounded-full bg-white/10 px-4 py-2 text-sm font-medium text-white/85 hover:bg-white/20 hover:text-white"
                }
              >
                {item.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
