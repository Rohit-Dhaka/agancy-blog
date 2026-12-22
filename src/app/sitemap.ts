import type { MetadataRoute } from "next";
import { getSlugs } from "@/lib/api";
import { SITE_URL } from "@/lib/config";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const entries: MetadataRoute.Sitemap = [{ url: SITE_URL, changeFrequency: "daily", priority: 1 }];

  try {
    const { posts } = await getSlugs();

    for (const post of posts) {
      entries.push({
        url: `${SITE_URL}/${post.slug}`,
        lastModified: new Date(post.updatedAt),
        changeFrequency: "weekly",
        priority: 0.8,
      });
    }
  } catch (error) {
    // Without the API only the home page is listed
    console.warn("sitemap: could not load slugs", error);
  }

  return entries;
}