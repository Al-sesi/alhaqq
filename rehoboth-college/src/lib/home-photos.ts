/**
 * Photographs of Al-Haqq Scholars Schools and Golden College, supplied by
 * the school on 2026-11-21. These replace the earlier generic campus images.
 */
export type HomePhoto = {
  src: string;
  fallback: string;
  alt: string;
  caption: string;
};

export const homePhotos: HomePhoto[] = [
  {
    src: "/images/home/gate.webp",
    fallback: "/images/home/gate.jpg",
    alt: "The brown metal school gate with an admission banner, seen from the road",
    caption: "The entrance to Al-Haqq Scholars",
  },
  {
    src: "/images/home/signboard.webp",
    fallback: "/images/home/signboard.jpg",
    alt: "School signboard reading Al-Haqq Scholars Nursery / Primary School and Golden College",
    caption: "Nursery, Primary School and Golden College",
  },
  {
    src: "/images/home/building.webp",
    fallback: "/images/home/building.jpg",
    alt: "Two-storey cream and rose school building with open balconies and pupils outside",
    caption: "Around the classroom blocks",
  },
  {
    src: "/images/home/courtyard.webp",
    fallback: "/images/home/courtyard.jpg",
    alt: "School courtyard between two classroom wings, with notice boards and balconies",
    caption: "Inside the school compound",
  },
];

/** Named lookups for pages that want a specific photo. */
export const photosByKey = {
  gate: homePhotos[0],
  signboard: homePhotos[1],
  building: homePhotos[2],
  courtyard: homePhotos[3],
} as const;
