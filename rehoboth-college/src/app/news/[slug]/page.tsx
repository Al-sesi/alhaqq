import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { getNewsBySlug, storageUrl } from "@/lib/data";
import { formatDate } from "@/lib/utils";
import { PageHeader } from "@/components/PageHeader";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: { slug: string };
}): Promise<Metadata> {
  const post = await getNewsBySlug(params.slug);
  if (!post) return { title: "News" };
  return {
    title: post.title,
    description: post.excerpt ?? post.title,
  };
}

export default async function NewsPostPage({
  params,
}: {
  params: { slug: string };
}) {
  const post = await getNewsBySlug(params.slug);
  if (!post) notFound();

  const image = storageUrl(post.image_path);
  const paragraphs = (post.body ?? "")
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);

  return (
    <>
      <PageHeader
        title={post.title}
        intro={formatDate(post.event_date ?? post.created_at)}
        crumbs={[{ href: "/news", label: "News & Events" }, { label: post.title }]}
      />

      <div className="mx-auto max-w-site px-4 py-12 sm:px-6">
        <article className="mx-auto max-w-3xl">
          {image ? (
            <Image
              src={image}
              alt={post.title}
              width={1200}
              height={800}
              className="w-full rounded-2xl object-cover"
            />
          ) : null}

          {post.excerpt ? (
            <p className="mt-8 text-lg font-medium leading-relaxed text-primary/80">
              {post.excerpt}
            </p>
          ) : null}

          {paragraphs.length > 0 ? (
            <div className="prose-school mt-6">
              {paragraphs.map((p) => (
                <p key={p.slice(0, 40)}>{p}</p>
              ))}
            </div>
          ) : null}

          <p className="mt-10">
            <Link href="/news" className="btn-outline">
              ← Back to News & Events
            </Link>
          </p>
        </article>
      </div>
    </>
  );
}
