"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import type { HomePhoto } from "@/lib/home-photos";
import { cn } from "@/lib/utils";

const AUTO_ADVANCE_MS = 6000;

/**
 * Homepage photo slider in the style of the school's previous site:
 * a large photo with a rail of thumbnails beside it.
 * - Thumbnails on the right on desktop, dots below on mobile.
 * - Keyboard: arrows move, Home/End jump; all controls are real buttons.
 * - Auto-advances only when the user hasn't asked for reduced motion;
 *   pauses on hover/focus or when the tab is hidden.
 */
export function HomeSlider({ photos }: { photos: HomePhoto[] }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const count = photos.length;
  const current = photos[index];

  const go = useCallback(
    (i: number) => setIndex(((i % count) + count) % count),
    [count],
  );

  useEffect(() => {
    if (paused || count < 2) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (document.hidden) return;
    const t = window.setTimeout(() => go(index + 1), AUTO_ADVANCE_MS);
    return () => window.clearTimeout(t);
  }, [index, paused, count, go]);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "ArrowRight") go(index + 1);
      if (e.key === "ArrowLeft") go(index - 1);
      if (e.key === "Home") go(0);
      if (e.key === "End") go(count - 1);
    }
    const el = rootRef.current;
    el?.addEventListener("keydown", onKey);
    return () => el?.removeEventListener("keydown", onKey);
  }, [index, count, go]);

  return (
    <div
      ref={rootRef}
      role="group"
      aria-roledescription="carousel"
      aria-label="Photos of the school"
      tabIndex={0}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      className="overflow-hidden rounded-2xl bg-primary-dark shadow-2xl ring-1 ring-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary"
    >
      <div className="flex flex-col sm:flex-row">
        {/* Main image */}
        <div className="relative aspect-[4/3] flex-1 sm:aspect-auto sm:min-h-[320px] lg:min-h-[400px]">
          {photos.map((p, i) => (
            <Image
              key={p.src}
              src={p.src}
              alt={i === index ? p.alt : ""}
              fill
              priority={i === 0}
              sizes="(min-width: 1024px) 640px, (min-width: 640px) 60vw, 100vw"
              aria-hidden={i !== index}
              className={cn(
                "object-cover transition-opacity duration-700",
                i === index ? "opacity-100" : "opacity-0",
              )}
            />
          ))}
          {/* Caption + arrows */}
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-primary-dark/90 to-transparent px-4 pb-3 pt-10">
            <p className="text-sm font-medium text-white">{current.caption}</p>
          </div>
          <p aria-live="polite" className="sr-only">
            Photo {index + 1} of {count}: {current.caption}
          </p>
          <div className="absolute right-3 top-3 flex gap-2">
            <SliderButton label="Previous photo" onClick={() => go(index - 1)}>
              ←
            </SliderButton>
            <SliderButton label="Next photo" onClick={() => go(index + 1)}>
              →
            </SliderButton>
          </div>
          <p className="absolute left-3 top-3 rounded-full bg-primary-dark/60 px-3 py-1 text-xs font-semibold text-white">
            {index + 1} / {count}
          </p>
        </div>

        {/* Thumbnail rail (desktop) */}
        <div className="hidden w-28 shrink-0 flex-col gap-2 overflow-y-auto bg-primary-dark/40 p-2 sm:flex lg:w-32">
          {photos.map((p, i) => (
            <button
              key={p.src}
              type="button"
              onClick={() => go(i)}
              aria-label={`Show photo ${i + 1}: ${p.caption}`}
              aria-current={i === index}
              className={cn(
                "relative aspect-[4/3] w-full overflow-hidden rounded-lg ring-2 transition-all",
                i === index
                  ? "ring-secondary"
                  : "opacity-60 ring-transparent hover:opacity-100",
              )}
            >
              <Image
                src={p.src}
                alt=""
                fill
                sizes="128px"
                className="object-cover"
              />
            </button>
          ))}
        </div>
      </div>

      {/* Dots (mobile) */}
      <div className="flex justify-center gap-2 bg-primary-dark/40 px-4 py-3 sm:hidden">
        {photos.map((p, i) => (
          <button
            key={p.src}
            type="button"
            onClick={() => go(i)}
            aria-label={`Show photo ${i + 1}: ${p.caption}`}
            aria-current={i === index}
            className="flex h-9 items-center px-0.5"
          >
            <span
              className={cn(
                "block h-2.5 rounded-full transition-all",
                i === index ? "w-6 bg-secondary" : "w-2.5 bg-white/40",
              )}
            />
          </button>
        ))}
      </div>
    </div>
  );
}

function SliderButton({
  label,
  onClick,
  children,
}: {
  label: string;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className="rounded-full bg-primary-dark/60 px-3.5 py-2.5 text-sm font-bold text-white hover:bg-primary-dark/90"
    >
      {children}
    </button>
  );
}
