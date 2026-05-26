import type { MetadataRoute } from "next";

import { siteData } from "@/data/site-data";
import { siteUrl } from "@/lib/seo";

const staticRoutes = ["/", "/projects", "/resources", "/stack", "/about", "/contact"];
const lastModified = new Date("2026-05-25T00:00:00.000Z");

export default function sitemap(): MetadataRoute.Sitemap {
  const routes = [
    ...staticRoutes,
    ...siteData.projects.map((entry) => entry.path),
    ...siteData.resources.map((entry) => entry.path),
  ];

  return routes.map((route) => ({
    url: `${siteUrl}${route === "/" ? "" : route}`,
    lastModified,
    changeFrequency: route === "/" ? "weekly" : "monthly",
    priority: route === "/" ? 1 : route.includes("/projects/") ? 0.7 : 0.6,
  }));
}

