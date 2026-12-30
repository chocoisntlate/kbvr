import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";
import {
  getPublicDiagramUrlData,
  getPublicDisplayNames,
} from "@/features/posts/queries";

// Both queries use the cookie-free public client, so this route is cacheable
// rather than re-scanned per crawl.
export const revalidate = 86400;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [displayNames, diagrams] = await Promise.all([
    getPublicDisplayNames(),
    getPublicDiagramUrlData(),
  ]);

  return [
    { url: SITE_URL, changeFrequency: "weekly", priority: 1 },
    { url: `${SITE_URL}/browse`, changeFrequency: "daily", priority: 0.8 },
    { url: `${SITE_URL}/ai`, changeFrequency: "monthly", priority: 0.6 },
    ...diagrams.map(({ id, updatedAt }) => ({
      url: `${SITE_URL}/editor?diagram=${id}`,
      lastModified: updatedAt,
      priority: 0.7,
    })),
    ...displayNames.map((name) => ({
      url: `${SITE_URL}/u/${encodeURIComponent(name)}`,
      changeFrequency: "weekly" as const,
      priority: 0.5,
    })),
  ];
}
