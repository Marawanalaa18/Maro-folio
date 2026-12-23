import type { MetadataRoute } from "next";
import { getPublicPortfolioBundle } from "@/lib/repository";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  const data = await getPublicPortfolioBundle();

  const projectUrls: MetadataRoute.Sitemap = data.projects.map((project) => ({
    url: `${siteUrl}/projects/${project.slug}`,
    lastModified: new Date(project.updated_at),
    changeFrequency: "monthly",
    priority: 0.8,
  }));

  return [
    {
      url: siteUrl,
      lastModified: new Date(data.profile.updated_at),
      changeFrequency: "weekly",
      priority: 1,
    },
    ...projectUrls,
  ];
}
