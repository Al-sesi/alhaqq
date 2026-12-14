import type { Metadata } from "next";
import { getGallery } from "@/lib/data";
import { homePhotos } from "@/lib/home-photos";
import { PageHeader } from "@/components/PageHeader";
import { GalleryGrid } from "@/components/GalleryGrid";

export const metadata: Metadata = {
  title: "Gallery",
  description:
    "Photographs of the school — campus, classrooms, laboratories and events.",
};

export default async function GalleryPage() {
  const items = await getGallery();

  return (
    <>
      <PageHeader
        title="Gallery"
        intro="A look around the school and its daily life."
        crumbs={[{ label: "Gallery" }]}
      />

      <div className="mx-auto max-w-site px-4 py-12 sm:px-6">
        <GalleryGrid items={items} photos={items.length === 0 ? homePhotos : undefined} />
      </div>
    </>
  );
}
