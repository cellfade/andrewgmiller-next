import type { MetadataRoute } from "next";

import { siteData } from "@/data/site-data";
import { workEntries } from "@/data/work-parity";
import { pathFor } from "@/lib/cms/model";
import { publishedFor } from "@/lib/cms/public";
import { siteUrl } from "@/lib/seo";

const staticRoutes = ["/", "/projects", "/resources", "/stack", "/about", "/contact", "/work", "/design-engineering"];
const lastModified = new Date("2026-05-25T00:00:00.000Z");

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const published = await publishedFor();
  const routes = [
    ...staticRoutes,
    ...siteData.projects.map((entry) => entry.path),
    ...siteData.resources.map((entry) => entry.path),
    ...workEntries.map((entry) => entry.path),
  ];

  const existing = routes.map((route) => ({
    url: `${siteUrl}${route === "/" ? "" : route}`,
    lastModified,
    changeFrequency: route === "/" ? "weekly" : "monthly",
    priority: route === "/" ? 1 : route.includes("/projects/") ? 0.7 : 0.6,
  } satisfies MetadataRoute.Sitemap[number]));
  const collections = (["posts", "pages"] as const).filter((section) => published.some((entry) => entry.section === section));

  return [
    ...existing,
    ...collections.map((section) => ({ url: `${siteUrl}/${section}` })),
    ...published.map((entry) => ({
      url: `${siteUrl}${pathFor(entry.section, entry.slug)}`,
      lastModified: new Date(entry.publishedAt),
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
  ];
}

