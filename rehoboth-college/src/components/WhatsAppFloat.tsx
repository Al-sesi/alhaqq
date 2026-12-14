"use client";

import { usePathname } from "next/navigation";
import { waLink } from "@/lib/wa";
import type { Settings } from "@/lib/settings";
import { school } from "@/config/school";

/**
 * Page-specific prefilled messages. Any path starting with a key wins;
 * the default message is used everywhere else.
 */
const messages: { prefix: string; message: string }[] = [
  {
    prefix: "/admissions",
    message: `Hello ${school.name}, I would like to ask about admission.`,
  },
  {
    prefix: "/careers",
    message: `Hello ${school.name}, I would like to ask about a job opening.`,
  },
  {
    prefix: "/contact",
    message: `Hello ${school.name}, I have an enquiry.`,
  },
  {
    prefix: "/portals",
    message: `Hello ${school.name}, I need help with payments or the portals.`,
  },
];

export function WhatsAppFloat({ settings }: { settings: Settings }) {
  const pathname = usePathname();
  const match = [...messages]
    .sort((a, b) => b.prefix.length - a.prefix.length)
    .find((m) => pathname.startsWith(m.prefix));
  const message =
    match?.message ??
    `Hello ${school.name}, I found your website and would like to make an enquiry.`;
  if (!settings.whatsapp) return null;
  const href = waLink(settings, message);

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with the school on WhatsApp"
      className="fixed bottom-5 right-5 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-lg transition-transform hover:scale-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#25D366] print:hidden"
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        className="h-7 w-7"
        fill="currentColor"
      >
        <path d="M12.04 2a9.9 9.9 0 0 0-8.4 15.2L2 22l4.9-1.6A9.94 9.94 0 1 0 12.04 2zm0 1.8a8.14 8.14 0 1 1-4.15 15.15l-.3-.18-3.06 1 .98-2.98-.2-.31A8.14 8.14 0 0 1 12.04 3.8zm-3.1 4.03c-.18 0-.47.07-.72.34-.24.27-.94.92-.94 2.24 0 1.32.96 2.6 1.1 2.78.13.18 1.88 3 4.65 4.08 2.3.9 2.77.72 3.27.68.5-.05 1.6-.65 1.82-1.28.23-.63.23-1.17.16-1.28-.06-.11-.24-.18-.5-.31-.27-.14-1.6-.79-1.85-.88-.25-.09-.43-.13-.61.14-.18.27-.7.88-.85 1.06-.16.18-.32.2-.59.07a7.4 7.4 0 0 1-2.18-1.35 8.2 8.2 0 0 1-1.51-1.88c-.16-.27-.02-.42.12-.56.12-.12.27-.32.4-.48.14-.16.19-.27.28-.45.09-.18.05-.34-.02-.48-.07-.13-.6-1.46-.83-2-.2-.47-.4-.41-.56-.42l-.61-.03z" />
      </svg>
    </a>
  );
}
