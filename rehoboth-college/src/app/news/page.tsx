import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { getNews, getEvents, storageUrl } from "@/lib/data";
import { formatDate } from "@/lib/utils";
import { PageHeader } from "@/components/PageHeader";
import { SampleImage } from "@/components/SampleImage";

export const metadata: Metadata = {
  title: "News & Events",
  description: "The latest news and upcoming events at the school.",
};

export default async function NewsPage() {
  const news = await getNews();
  const events = await getEvents();

  // Published events are never hidden: upcoming dates come first, then any
  // dated in the past shown as recent events.
  const today = new Date().toISOString().slice(0, 10);
  const upcoming = events.filter((e) => !e.event_date || e.event_date >= today);
  const past = events.filter((e) => e.event_date && e.event_date < today).reverse();

  const eventCard = (e: (typeof events)[number]) => (
    <li key={e.id} className="card flex items-start justify-between gap-4">
      <div>
        <h3 className="font-bold text-primary">{e.title}</h3>
        {e.description ? (
          <p className="mt-1 text-sm text-primary/70">{e.description}</p>
        ) : null}
      </div>
      <div className="shrink-0 text-right">
        <p className="text-sm font-semibold text-accent">
          {formatDate(e.event_date)}
        </p>
        {e.location ? (
          <p className="text-xs text-primary/50">{e.location}</p>
        ) : null}
      </div>
    </li>
  );

  return (
    <>
      <PageHeader
        title="News & Events"
        intro="Announcements, stories and upcoming dates at the school."
        crumbs={[{ label: "News & Events" }]}
      />

      <div className="mx-auto max-w-site px-4 py-12 sm:px-6">
        {news.length === 0 && events.length === 0 ? (
          <div className="card mx-auto max-w-2xl text-center">
            <h2 className="text-xl font-bold text-primary">
              No news or events yet
            </h2>
            <p className="mt-2 text-sm text-primary/70">
              There are no announcements on the site at the moment. Contact the
              school office if you need an update.
            </p>
          </div>
        ) : (
          <>
            {news.length > 0 && (
              <section>
                <h2 className="text-2xl font-bold text-primary">Latest news</h2>
                <ul className="mt-6 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                  {news.map((n) => {
                    const src = storageUrl(n.image_path);
                    return (
                      <li key={n.id} className="card flex flex-col p-4">
                        {src ? (
                          <Image
                            src={src}
                            alt={n.title}
                            width={800}
                            height={600}
                            className="aspect-[4/3] w-full rounded-xl object-cover"
                          />
                        ) : (
                          <SampleImage label="News image" />
                        )}
                        <div className="flex flex-1 flex-col p-2 pt-4">
                          <p className="text-xs font-semibold uppercase tracking-wide text-primary/50">
                            {formatDate(n.event_date ?? n.created_at)}
                          </p>
                          <h3 className="mt-2 text-lg font-bold text-primary">
                            <Link
                              href={`/news/${n.slug}`}
                              className="hover:underline"
                            >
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
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </section>
            )}

            {upcoming.length > 0 && (
              <section className="mt-16">
                <h2 className="text-2xl font-bold text-primary">
                  Upcoming events
                </h2>
                <ul className="mt-6 grid gap-4 sm:grid-cols-2">
                  {upcoming.map(eventCard)}
                </ul>
              </section>
            )}

            {past.length > 0 && (
              <section className={upcoming.length > 0 ? "mt-12" : "mt-16"}>
                <h2 className="text-2xl font-bold text-primary">Past events</h2>
                <ul className="mt-6 grid gap-4 sm:grid-cols-2">
                  {past.map(eventCard)}
                </ul>
              </section>
            )}
          </>
        )}
      </div>
    </>
  );
}
