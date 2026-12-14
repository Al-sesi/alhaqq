import type { Metadata } from "next";
import Link from "next/link";
import { getSettings, waLink } from "@/lib/settings";
import { getNews } from "@/lib/data";
import { PageHeader } from "@/components/PageHeader";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Search",
  description: "Search the school website for pages, news and information.",
};

type IndexEntry = { title: string; href: string; text: string };

const staticIndex: IndexEntry[] = [
  {
    title: "Home",
    href: "/",
    text: "Welcome to the school website — admissions, news, events and contact information.",
  },
  {
    title: "About",
    href: "/about",
    text: "The school's story, mission, values and the people who guide it.",
  },
  {
    title: "Principal's Message",
    href: "/principal",
    text: "A welcome message from the Principal.",
  },
  {
    title: "Board of Governors",
    href: "/governors",
    text: "Profiles of the board members who guide the school's vision and standards.",
  },
  {
    title: "Academics",
    href: "/academics",
    text: "The school's academic programme, learning facilities and school year.",
  },
  {
    title: "Admissions",
    href: "/admissions",
    text: "How to apply: enquire, complete the application form, submit documents, assessment and enrolment. Requirements and fees.",
  },
  {
    title: "Apply Online",
    href: "/admissions/apply",
    text: "Online admission application form for prospective students.",
  },
  {
    title: "Portals",
    href: "/portals",
    text: "Apply online, make payments, open class sites and reach student, parent and cooperative portals.",
  },
  {
    title: "Student Life",
    href: "/student-life",
    text: "School life beyond the classroom — daily routines, facilities and activities.",
  },
  {
    title: "Rules & Regulations",
    href: "/student-life/rules",
    text: "Uniform and appearance, punctuality, respect and conduct, honesty, care of school property, phones and gadgets, movement within school bounds.",
  },
  {
    title: "Extracurricular Activities",
    href: "/student-life/extracurriculars",
    text: "Clubs and societies, competitions, enrichment programmes and sport.",
  },
  {
    title: "Achievements",
    href: "/achievements",
    text: "Achievements and milestones published by the school.",
  },
  {
    title: "News & Events",
    href: "/news",
    text: "Latest news and upcoming events at the school.",
  },
  {
    title: "Gallery",
    href: "/gallery",
    text: "Photographs of the campus, classrooms, laboratories and school life.",
  },
  {
    title: "Downloads",
    href: "/downloads",
    text: "School documents, forms, handbooks and publications available for download.",
  },
  {
    title: "School Calendar",
    href: "/calendar",
    text: "Term dates and key dates published by the school.",
  },
  {
    title: "Careers",
    href: "/careers",
    text: "Current job vacancies and how to apply to work at the school.",
  },
  {
    title: "Staff Cooperative Society",
    href: "/cooperative",
    text: "The cooperative society run for the welfare of staff members — savings and mutual support.",
  },
  {
    title: "Contact",
    href: "/contact",
    text: "Phone, WhatsApp, email, school hours, address and the online contact form.",
  },
  {
    title: "FAQ",
    href: "/faq",
    text: "Frequently asked questions about admissions, contact and using the school website.",
  },
];

export default async function SearchPage({
  searchParams,
}: {
  searchParams: { q?: string };
}) {
  const settings = await getSettings();
  const q = (searchParams.q ?? "").trim();
  const query = q.toLowerCase();

  const newsPosts = await getNews();
  const index: IndexEntry[] = [
    ...staticIndex,
    ...newsPosts.map((n) => ({
      title: n.title,
      href: `/news/${n.slug}`,
      text: [n.excerpt, n.body].filter(Boolean).join(" "),
    })),
  ];

  const results = query
    ? index.filter(
        (e) =>
          e.title.toLowerCase().includes(query) ||
          e.text.toLowerCase().includes(query),
      )
    : [];

  return (
    <>
      <PageHeader
        title="Search"
        intro="Find pages, news and information across this website."
        crumbs={[{ label: "Search" }]}
      />

      <div className="mx-auto max-w-site px-4 py-12 sm:px-6">
        <form action="/search" method="get" className="mx-auto max-w-2xl">
          <label htmlFor="search-q" className="label">
            Search this website
          </label>
          <div className="flex gap-2">
            <input
              id="search-q"
              name="q"
              type="search"
              defaultValue={q}
              placeholder="e.g. admissions, contact, news…"
              className="input min-w-0 flex-1"
            />
            <button type="submit" className="btn-primary shrink-0 !px-4">
              Search
            </button>
          </div>
        </form>

        <div className="mx-auto mt-10 max-w-2xl">
          {query === "" ? (
            <p className="text-center text-primary/70">
              Type a word or phrase above to search the website.
            </p>
          ) : results.length === 0 ? (
            <div className="card text-center">
              <h2 className="text-xl font-bold text-primary">
                No results for “{q}”
              </h2>
              <p className="mt-2 text-sm text-primary/70">
                Try a different word, or ask the school directly using the
                contact form.
              </p>
              <div className="mt-5 flex flex-wrap justify-center gap-3">
                {settings.whatsapp ? (
                  <a
                    href={waLink(
                      settings,
                      `Hello, I was searching your website for "${q}".`,
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-secondary"
                  >
                    Ask on WhatsApp
                  </a>
                ) : null}
                <Link href="/contact" className="btn-outline">
                  Contact Form
                </Link>
              </div>
            </div>
          ) : (
            <>
              <p className="text-sm font-semibold text-primary/60">
                {results.length} result{results.length === 1 ? "" : "s"} for
                “{q}”
              </p>
              <ul className="mt-4 space-y-3">
                {results.map((r) => (
                  <li key={r.href} className="card">
                    <Link
                      href={r.href}
                      className="font-bold text-primary hover:text-accent"
                    >
                      {r.title}
                    </Link>
                    {r.text ? (
                      <p className="mt-1 line-clamp-2 text-sm text-primary/70">
                        {r.text}
                      </p>
                    ) : null}
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      </div>
    </>
  );
}
