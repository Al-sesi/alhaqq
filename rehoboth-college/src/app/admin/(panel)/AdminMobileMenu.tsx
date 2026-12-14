"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

/**
 * Small-screen admin menu. Collapsed by default and closed automatically
 * after a link is followed, so the dashboard content is not pushed down.
 */
export function AdminMobileMenu({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDetailsElement>(null);
  const pathname = usePathname();

  useEffect(() => {
    if (ref.current) ref.current.open = false;
  }, [pathname]);

  return (
    <details ref={ref} className="group print:hidden lg:hidden">
      <summary className="card flex cursor-pointer list-none items-center justify-between px-4 py-3 text-sm font-semibold text-primary [&::-webkit-details-marker]:hidden">
        Admin menu
        <span
          aria-hidden="true"
          className="text-primary/50 transition-transform group-open:rotate-180"
        >
          ▾
        </span>
      </summary>
      <nav
        aria-label="Admin"
        className="mt-2 rounded-2xl bg-white p-3 shadow-sm ring-1 ring-primary/10"
      >
        {children}
      </nav>
    </details>
  );
}