import Link from "next/link";
import type { Settings } from "@/lib/settings";

/** Site-wide announcement banner + scrolling "news flash" ticker. */
export function NoticeBars({
  settings,
  flashes,
}: {
  settings: Settings;
  flashes: string[];
}) {
  const items = [
    ...(settings.ticker.enabled && settings.ticker.message
      ? [settings.ticker.message]
      : []),
    ...flashes,
  ];
  const showTicker = items.length > 0;

  return (
    <>
      {settings.announcement.enabled && settings.announcement.message ? (
        <div className="bg-secondary text-primary print:hidden">
          <div className="mx-auto flex max-w-site flex-wrap items-center justify-center gap-x-3 gap-y-1 px-4 py-2.5 text-center text-sm font-semibold sm:px-6">
            <span className="rounded bg-primary/10 px-2 py-0.5 text-xs font-bold uppercase tracking-wide">
              Announcement
            </span>
            <p>{settings.announcement.message}</p>
            {settings.announcement.link ? (
              <Link
                href={settings.announcement.link}
                className="underline underline-offset-2 hover:text-white"
              >
                Learn more
              </Link>
            ) : null}
          </div>
        </div>
      ) : null}

      {showTicker ? (
        <div
          className="overflow-hidden border-b border-primary/10 bg-primary py-1.5 text-white print:hidden"
          aria-label="News flash"
        >
          <div className="flex whitespace-nowrap">
            <div className="animate-[ticker_40s_linear_infinite]">
              {[...items, ...items].map((m, i) => (
                <span key={i} className="mx-8 text-xs font-medium">
                  {m}
                </span>
              ))}
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
