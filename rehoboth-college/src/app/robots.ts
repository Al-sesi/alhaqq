import type { MetadataRoute } from "next";
import { siteUrl } from "@/config/school";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/admin", "/parent", "/teacher", "/student"],
      },
    ],
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}
