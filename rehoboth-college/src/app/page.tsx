import Link from "next/link";
import Image from "next/image";
import { school, programmes, identityThemes } from "@/config/school";
import { getSettings } from "@/lib/settings";
import { getNews } from "@/lib/data";
import { homePhotos } from "@/lib/home-photos";
import { formatDate } from "@/lib/utils";
import { PortalCards } from "@/components/PortalCards";
import { HomeSlider } from "@/components/HomeSlider";

const highlights = [
  {
    title: "Admissions",
    text: "See how to apply, what to prepare and how to start an application online.",
    href: "/admissions",
    cta: "Admissions",
  },
  {
    title: "News & Events",
    text: "School announcements, upcoming dates and stories published by the school.",
    href: "/news",
    cta: "Latest news",
  },
  {
    title: "Portals",
    text: "One place for online applications, payments and school portals.",
    href: "/portals",
    cta: "Open portals",
  },
];

export default async function HomePage() {
  const settings = await getSettings();
  const news = (await getNews(3)).slice(0, 3);

  return (
    <>
      {/* Hero — photo slider beside the welcome message */}
      <section className="border-b border-primary/10 bg-secondary-light">
        <div className="mx-auto grid max-w-site items-center gap-10 px-4 py-12 sm:px-6 lg:grid-cols-2 lg:py-16">
          <div>
            <p className="mb-3 inline-block rounded-full bg-primary px-4 py-1 text-xs font-semibold uppercase tracking-widest text-secondary">
              {school.established
                ? `Established ${school.established}`
                : "Welcome to our school"}
            </p>
            <h1 className="text-4xl font-bold leading-tight sm:text-5xl">
              A school community built around learning
            </h1>
            <p className="mt-4 max-w-xl text-lg text-primary/80">
              Welcome to {school.name}. Find admissions information, news and
              events, and ways to contact the school — all in one place.
            </p>
            {school.motto ? (
              <p className="mt-3 text-sm italic text-accent">
                “{school.motto}”
              </p>
            ) : null}
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/admissions/apply" className="btn-primary">
                Apply for Admission
              </Link>
              <Link href="/about" className="btn-outline">
                About the School
              </Link>
            </div>
          </div>
          <HomeSlider photos={homePhotos} />
        </div>
      </section>

      {/* What you will find here */}
      <section className="mx-auto max-w-site px-4 py-16 sm:px-6">
        <div className="mb-10 max-w-2xl">
          <h2 className="text-3xl font-bold text-primary">Start here</h2>
          <p className="mt-2 text-primary/70">
            The information families ask for most, in one place.
          </p>
        </div>
        <ul className="grid gap-5 sm:grid-cols-3">
          {highlights.map((item) => (
            <li key={item.title} className="card flex flex-col">
              <h3 className="text-lg font-bold text-primary">{item.title}</h3>
              <p className="mt-2 flex-1 text-sm leading-relaxed text-primary/70">
                {item.text}
              </p>
              <Link
                href={item.href}
                className="mt-4 text-sm font-semibold text-accent hover:underline"
              >
                {item.cta} →
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* Values — shown only when the school has supplied them */}
      {identityThemes.length > 0 ? (
        <section className="bg-white">
          <div className="mx-auto max-w-site px-4 py-16 sm:px-6">
            <div className="mb-10 max-w-2xl">
              <h2 className="text-3xl font-bold text-primary">Our priorities</h2>
              <p className="mt-2 text-primary/70">
                The standards and habits that shape school life.
              </p>
            </div>
            <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {identityThemes.map((t) => (
                <li key={t.title} className="card">
                  <h3 className="text-lg font-bold text-primary">{t.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-primary/70">
                    {t.text}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}

      {/* Programmes — shown only when the school has supplied them */}
      {programmes.length > 0 ? (
        <section className="bg-white">
          <div className="mx-auto max-w-site px-4 py-16 sm:px-6">
            <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
              <div>
                <h2 className="text-3xl font-bold text-primary">Programmes</h2>
                <p className="mt-2 text-primary/70">
                  The routes through the school.
                </p>
              </div>
              <Link href="/academics" className="btn-outline">
                All Academics
              </Link>
            </div>
            <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {programmes.map((p) => (
                <li key={p.slug} className="card flex flex-col">
                  <p className="text-xs font-bold uppercase tracking-wide text-accent">
                    {p.range}
                  </p>
                  <h3 className="mt-1 text-lg font-bold text-primary">
                    {p.title}
                  </h3>
                  <p className="mt-2 flex-1 text-sm text-primary/70">
                    {p.summary}
                  </p>
                  <Link
                    href={`/academics#${p.slug}`}
                    className="mt-4 text-sm font-semibold text-accent hover:underline"
                  >
                    Learn more →
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}

      {/* Campus preview */}
      <section className="bg-white">
        <div className="mx-auto max-w-site px-4 py-16 sm:px-6">
          <div className="mb-10 max-w-2xl">
            <h2 className="text-3xl font-bold text-primary">Around the school</h2>
            <p className="mt-2 text-primary/70">
              A glimpse of the spaces that support daily school life.
            </p>
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            {homePhotos.slice(1, 4).map((p) => (
              <Link
                key={p.src}
                href="/gallery"
                className="group relative block aspect-[4/3] overflow-hidden rounded-xl ring-1 ring-primary/10"
              >
                <Image
                  src={p.src}
                  alt={p.alt}
                  fill
                  sizes="(min-width: 640px) 33vw, 100vw"
                  className="object-cover transition-transform group-hover:scale-105"
                />
                <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-primary-dark/80 to-transparent px-3 pb-2 pt-8 text-sm font-medium text-white">
                  {p.caption}
                </span>
              </Link>
            ))}
          </div>
          <p className="mt-6 text-center">
            <Link href="/gallery" className="btn-outline">
              Visit the Gallery
            </Link>
          </p>
        </div>
      </section>

      {/* News preview — hidden until the school publishes its first post */}
      {news.length > 0 ? (
        <section className="mx-auto max-w-site px-4 py-16 sm:px-6">
          <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
            <h2 className="text-3xl font-bold text-primary">News & Events</h2>
            <Link href="/news" className="btn-outline">
              All News
            </Link>
          </div>
          <ul className="grid gap-5 md:grid-cols-3">
            {news.map((n) => (
              <li key={n.id} className="card flex flex-col">
                <p className="text-xs font-semibold uppercase tracking-wide text-primary/50">
                  {formatDate(n.event_date ?? n.created_at)}
                </p>
                <h3 className="mt-2 text-lg font-bold text-primary">
                  <Link href={`/news/${n.slug}`} className="hover:underline">
                    {n.title}
                  </Link>
                </h3>
                {n.excerpt ? (
                  <p className="mt-2 line-clamp-3 flex-1 text-sm text-primary/70">
                    {n.excerpt}
                  </p>
                ) : null}
                <Link
                  href={`/news/${n.slug}`}
                  className="mt-4 text-sm font-semibold text-accent"
                >
                  Read more →
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {/* Portals hub preview */}
      <section className="bg-primary text-white">
        <div className="mx-auto max-w-site px-4 py-16 sm:px-6">
          <div className="mb-10 max-w-2xl">
            <h2 className="text-3xl font-bold">Portals & Online Services</h2>
            <p className="mt-2 text-white/70">
              Applications, payments and school portals in one place.
            </p>
          </div>
          <div className="[&_h3]:text-white [&_p]:text-white/70 [&_a]:bg-white/5 [&_a]:ring-white/15">
            <PortalCards settings={settings} />
          </div>
        </div>
      </section>
    </>
  );
}
