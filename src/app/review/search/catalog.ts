import "server-only";

import { framerProjectIndex, framerResourceIndex } from "@/data/framer-index";
import { designEngineeringEntries, workEntries } from "@/data/work-parity";

import type { SearchEntry } from "./rank";

const pages: readonly SearchEntry[] = [
  { path: "/work", title: "Work", category: "Page", summary: "Case studies and selected projects.", aliases: ["case studies", "portfolio", "projects"] },
  { path: "/design-engineering", title: "Design Engineering", category: "Page", summary: "Tools and working prototypes.", aliases: ["labs", "experiments"] },
  { path: "/resources", title: "Resources", category: "Page", summary: "Design tools, tutorials and components.", aliases: ["freebies"] },
  { path: "/about", title: "About Andrew Miller", category: "Page", summary: "Andrew’s background and approach to product design.", aliases: ["about", "bio", "biography"] },
  { path: "/stack", title: "Stack", category: "Page", summary: "Tools Andrew uses for design and development.", aliases: ["tech stack", "toolkit"] },
  { path: "/contact", title: "Contact Andrew", category: "Page", summary: "Get in touch about a role or project.", aliases: ["contact", "email", "hire"] },
];

/** Only intentional top-level routes and the checked-in public migration snapshot. */
export function portfolioSearchCatalog() {
  const resourceSlugs = new Set<string>(framerResourceIndex.map(({ slug }) => slug));
  const workSlugs = new Set(workEntries.map(({ slug }) => slug));
  const engineeringSlugs = new Set(designEngineeringEntries.map(({ slug }) => slug));
  const taskAliases: Readonly<Record<string, readonly string[]>> = {
    "ivr-orchestrator-ivr-o": ["phone menu", "call routing", "bulk update", "interactive voice response"],
    "aperture-shader-studio": ["photo editor", "image effects", "WebGL"],
    "4x-conversion-saas-unified-consumer-funnel": ["request a quote", "home services"],
  };
  const work = workEntries.filter(({ slug }) => !resourceSlugs.has(slug) || engineeringSlugs.has(slug)).map<SearchEntry>(({ path, title, tag, client, slug, description }) => ({
    path, title, aliases: [...(taskAliases[slug] ?? []), client, tag, slug], category: engineeringSlugs.has(slug) ? "Design engineering" : "Work", summary: description,
  }));
  const projects = framerProjectIndex.filter(({ slug }) => !workSlugs.has(slug) && !resourceSlugs.has(slug)).map<SearchEntry>(({ path, title, client, tag, slug, description }) => ({
    path, title, aliases: [client, tag, slug], category: "Work", summary: description,
  }));
  const resources = framerResourceIndex.filter(({ slug }) => !engineeringSlugs.has(slug)).map<SearchEntry>(({ path, title, slug, description }) => ({
    path, title, aliases: [slug], category: "Resource", summary: description,
  }));
  return [...pages, ...work, ...projects, ...resources];
}
