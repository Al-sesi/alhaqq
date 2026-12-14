import Image from "next/image";
import type { HomePhoto } from "@/lib/home-photos";

/** A school-supplied photo with an optional caption bar. */
export function SchoolPhoto({
  photo,
  caption = true,
  priority = false,
}: {
  photo: HomePhoto;
  caption?: boolean;
  priority?: boolean;
}) {
  return (
    <figure className="relative aspect-[4/3] overflow-hidden rounded-xl ring-1 ring-primary/10">
      <Image
        src={photo.src}
        alt={photo.alt}
        fill
        priority={priority}
        sizes="(min-width: 1024px) 33vw, 100vw"
        className="object-cover"
      />
      {caption ? (
        <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-primary-dark/80 to-transparent px-3 pb-2 pt-8 text-sm font-medium text-white">
          {photo.caption}
        </figcaption>
      ) : null}
    </figure>
  );
}
