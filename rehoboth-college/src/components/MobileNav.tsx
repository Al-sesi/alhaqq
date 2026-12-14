"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { nav } from "@/config/school";
import { cn } from "@/lib/utils";

export function MobileNav({ phone }: { phone: string }) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  const linkCls = (href: string) =>
    cn(
      "block rounded-lg px-4 py-3 text-base font-medium",
      pathname === href
        ? "bg-primary/5 text-primary"
        : "text-primary/80 hover:bg-primary/5",
    );

  return (
    <>
      <button
        type="button"
        aria-expanded={open}
        aria-controls="mobile-menu"
        aria-label={open ? "Close menu" : "Open menu"}
        onClick={() => setOpen((v) => !v)}
        className="rounded-lg p-2 text-primary hover:bg-primary/5 lg:hidden"
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          className="h-6 w-6"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        >
          {open ? (
            <path d="M6 6l12 12M18 6L6 18" />
          ) : (
            <path d="M4 7h16M4 12h16M4 17h16" />
          )}
        </svg>
      </button>

      {open ? (
        <div
          id="mobile-menu"
          className="absolute inset-x-0 top-full z-40 max-h-[calc(100dvh-4.25rem)] overflow-y-auto border-t border-primary/10 bg-white shadow-lg lg:hidden"
        >
          <nav aria-label="Mobile" className="space-y-1 px-4 py-4">
            {nav.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className={linkCls(item.href)}
              >
                {item.label}
              </Link>
            ))}
            <Link
              href="/search"
              onClick={() => setOpen(false)}
              className={linkCls("/search")}
            >
              Search
            </Link>
            <Link
              href="/parent/login"
              onClick={() => setOpen(false)}
              className="btn-outline mt-3 w-full"
            >
              Parent login
            </Link>
            <div className="mt-3 grid grid-cols-2 gap-2 border-t border-primary/10 pt-4">
              <Link
                href="/admissions/apply"
                onClick={() => setOpen(false)}
                className="btn-primary"
              >
                Apply Now
              </Link>
              {phone ? (
                <a
                  href={`tel:${phone.replace(/\s/g, "")}`}
                  className="btn-outline"
                >
                  Call the School
                </a>
              ) : (
                <Link
                  href="/contact"
                  onClick={() => setOpen(false)}
                  className="btn-outline"
                >
                  Contact Us
                </Link>
              )}
            </div>
          </nav>
        </div>
      ) : null}
    </>
  );
}
