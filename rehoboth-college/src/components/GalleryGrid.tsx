"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { storageUrl } from "@/lib/storage-url";
import type { HomePhoto } from "@/lib/home-photos";
import { SampleImage } from "./SampleImage";

type DbItem = {
  id: string;
  title: string | null;
  alt: string | null;
  image_path: string;
};

type Normalized = { key: string; src: string | null; alt: string; title: string | null };

/**
 * Keyboard-operable gallery grid. Enter opens the lightbox; Escape closes;
 * ArrowLeft / ArrowRight move between images. Fully usable without a mouse.
 * Pass either database items or the school's local photos.
 */
export function GalleryGrid({
  items,
  photos,
}: {
  items?: DbItem[];
  photos?: HomePhoto[];
}) {
  const slides: Normalized[] = items && items.length > 0
    ? items.map((it) => ({
        key: it.id,
        src: storageUrl(it.image_path),
        alt: it.alt ?? it.title ?? "School gallery image",
        title: it.title,
      }))
    : (photos ?? []).map((p) => ({
        key: p.src,
        src: p.src,
        alt: p.alt,
        title: p.caption,
      }));

  const [open, setOpen] = useState<number | null>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  const close = useCallback(() => setOpen(null), []);
  const step = useCallback(
    (dir: 1 | -1) =>
      setOpen((cur) =>
        cur === null ? cur : (cur + dir + slides.length) % slides.length,
      ),
    [slides.length],
  );

  useEffect(() => {
    if (open === null) return;
    closeRef.current?.focus();
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") close();
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft") step(-1);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, close, step]);

  if (slides.length === 0) {
    return (
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <SampleImage key={i} label={`School photo ${i}`} />
        ))}
      </div>
    );
  }

  return (
    <>
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {slides.map((slide, i) => (
          <li key={slide.key}>
            <button
              type="button"
              onClick={() => setOpen(i)}
              aria-label={`Open image: ${slide.alt}`}
              className="group block w-full overflow-hidden rounded-xl ring-1 ring-primary/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              {slide.src ? (
                <Image
                  src={slide.src}
                  alt={slide.alt}
                  width={800}
                  height={600}
                  loading="lazy"
                  className="aspect-[4/3] w-full object-cover transition-transform group-hover:scale-105"
                />
              ) : (
                <SampleImage label={slide.title ?? "School gallery image"} />
              )}
              {slide.title ? (
                <span className="block bg-white px-3 py-2 text-left text-sm font-medium text-primary">
                  {slide.title}
                </span>
              ) : null}
            </button>
          </li>
        ))}
      </ul>

      {open !== null ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Image viewer"
          className="fixed inset-0 z-50 flex flex-col bg-primary-dark/95 p-3 sm:p-4"
        >
          <div className="flex items-center justify-between gap-3 text-white">
            <p className="min-w-0 truncate pr-1 text-xs text-white/70 sm:text-sm">
              {open + 1} of {slides.length}
              {slides[open].title ? ` — ${slides[open].title}` : ""}
            </p>
            <button
              ref={closeRef}
              type="button"
              onClick={close}
              className="shrink-0 rounded-lg bg-white/10 px-3 py-2 text-xs font-semibold hover:bg-white/20 sm:px-4 sm:text-sm"
            >
              Close<span className="hidden sm:inline"> (Esc)</span>
            </button>
          </div>
          <div className="flex min-h-0 flex-1 items-center justify-center gap-2 py-3 sm:gap-4 sm:py-4">
            <button
              type="button"
              onClick={() => step(-1)}
              aria-label="Previous image"
              className="shrink-0 rounded-full bg-white/10 p-2.5 text-white hover:bg-white/20 sm:p-3"
            >
              ←
            </button>
            <div className="relative min-w-0 max-h-[70vh] flex-1">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={slides[open].src ?? ""}
                alt={slides[open].alt}
                className="mx-auto max-h-[70vh] rounded-xl object-contain"
              />
            </div>
            <button
              type="button"
              onClick={() => step(1)}
              aria-label="Next image"
              className="shrink-0 rounded-full bg-white/10 p-2.5 text-white hover:bg-white/20 sm:p-3"
            >
              →
            </button>
          </div>
          <p className="hidden text-center text-xs text-white/50 sm:block">
            Use ← → arrow keys to move between images
          </p>
        </div>
      ) : null}
    </>
  );
}
