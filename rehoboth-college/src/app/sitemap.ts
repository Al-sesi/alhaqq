import type { MetadataRoute } from "next";
import { siteUrl } from "@/config/school";
import { getNews, getCareers } from "@/lib/data";

const staticRoutes = [
  "/",
  "/about",
  "/principal",
  "/governors",
  "/staff",
  "/academics",
  "/admissions",
  "/admissions/apply",
  "/portals",
  "/student-life",
  "/student-life/rules",
  "/student-life/extracurriculars",
  "/achievements",
  "/news",
  "/gallery",
  "/downloads",
  "/calendar",
  "/careers",
  "/cooperative",
  "/contact",
  "/faq",
  "/privacy",
  "/terms",
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const news = await getNews();
  const careers = await getCareers();

  return [
    ...staticRoutes.map((route) => ({
      url: `${siteUrl}${route}`,
      changeFrequency: "monthly" as const,
      priority: route === "/" ? 1 : 0.7,
    })),
    ...news.map((n) => ({
      url: `${siteUrl}/news/${n.slug}`,
      lastModified: n.created_at,
      changeFrequency: "weekly" as const,
      priority: 0.5,
    })),
    ...careers.map((c) => ({
      url: `${siteUrl}/careers/${c.slug}`,
      changeFrequency: "weekly" as const,
      priority: 0.5,
    })),
  ];
}
