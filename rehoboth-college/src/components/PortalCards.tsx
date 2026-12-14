import type { Settings } from "@/lib/settings";

type Card = {
  title: string;
  description: string;
  href: string;
  external?: boolean;
  highlight?: boolean;
};

export function PortalCards({ settings }: { settings: Settings }) {
  const p = settings.portals;
  const cards: Card[] = [
    {
      title: "Prospective Students",
      description: "Learn about the school and start your admission journey.",
      href: "/admissions",
    },
    {
      title: "Apply Online",
      description: "Complete the online application form in a few minutes.",
      href: "/admissions/apply",
      highlight: true,
    },
    ...(p.payment
      ? [
          {
            title: "Make a Payment",
            description:
              "Pay fees and charges securely through the online payment page.",
            href: p.payment,
            external: true,
            highlight: true,
          } satisfies Card,
        ]
      : []),
    ...(
      [
        ["Creche", p.classSites.creche],
        ["Kindergarten 1", p.classSites.kindergarten1],
        ["Kindergarten 2", p.classSites.kindergarten2],
        ["Nursery 1", p.classSites.nursery1],
        ["Nursery 2", p.classSites.nursery2],
        ["Basic 1", p.classSites.basic1],
        ["Basic 2", p.classSites.basic2],
        ["Basic 3", p.classSites.basic3],
        ["Basic 4", p.classSites.basic4],
        ["Basic 5", p.classSites.basic5],
        ["JSS 1", p.classSites.jss1],
        ["JSS 2", p.classSites.jss2],
        ["JSS 3", p.classSites.jss3],
        ["SS 1", p.classSites.ss1],
        ["SS 2", p.classSites.ss2],
        ["SS 3", p.classSites.ss3],
      ] as [string, string][]
    )
      .filter(([, url]) => url)
      .map(([level, url]) => ({
        title: `Class Site — ${level}`,
        description: `Open the class site for ${level}.`,
        href: url,
        external: true,
      })),
    ...(p.studentPortal
      ? [
          {
            title: "Student Portal",
            description: "Log in to your student portal.",
            href: p.studentPortal,
            external: true,
          } satisfies Card,
        ]
      : []),
    ...(p.parentPortal
      ? [
          {
            title: "Parent Portal",
            description: "Follow your child's progress and school records.",
            href: p.parentPortal,
            external: true,
          } satisfies Card,
        ]
      : []),
    {
      title: "Contact the School",
      description: "Send a message to the school office using the contact form.",
      href: "/contact",
    },
  ];

  return (
    <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {cards.map((c) => (
        <li key={c.title}>
          <a
            href={c.href}
            {...(c.external
              ? { target: "_blank", rel: "noopener noreferrer" }
              : {})}
            className={
              c.highlight
                ? "card flex h-full flex-col border-l-4 border-l-secondary transition-shadow hover:shadow-md"
                : "card flex h-full flex-col transition-shadow hover:shadow-md"
            }
          >
            <h3 className="text-lg font-bold text-primary">{c.title}</h3>
            <p className="mt-1 flex-1 text-sm text-primary/70">{c.description}</p>
            <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-accent">
              Open
              {c.external ? (
                <span aria-hidden="true">↗</span>
              ) : (
                <span aria-hidden="true">→</span>
              )}
            </span>
          </a>
        </li>
      ))}
    </ul>
  );
}
