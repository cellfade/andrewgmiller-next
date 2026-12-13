import { siteData, type WorkEntry } from "@/data/site-data";

const projectOrder = [
  "my-ui-showcase",
  "creating-an-ai-chabot-ehr-platform",
  "project-76-zero-to-one-with-defi-and-tangible-goods-creation",
  "4x-conversion-saas-unified-consumer-funnel",
  "ecobee-reimagined-with-simplicity",
  "ivr-orchestrator-ivr-o",
  "zero-to-one-web3-music-marketplace-and-streaming",
  "golf-brand-design-in-24hrs",
  "zero-to-one-notifications-plus-or-telecom-web-hook-notifications",
  "2x-conversion-intent-redesigned-hah-homepage",
  "conductor-reducing-enterprise-onboarding-time-by-40",
  "zero-to-one-with-a-2-5mm-fitness-tech-start-up",
] as const;

const resourceOrder = [
  "visual-ai-workflow-perplexity-advertisment-style",
  "gaia-product-concepts-ai-community",
  "glowing-badge-framer-component",
  "animated-led-board-framer-component",
  "color-palette-explore-ui-dashboards",
  "motion-video-works-collection-1",
] as const;

function inPublishedOrder(order: readonly string[], available: readonly WorkEntry[]) {
  const bySlug = new Map<string, WorkEntry>(available.map((entry) => [entry.slug, entry]));
  return order.map((slug) => {
    const entry = bySlug.get(slug);
    if (!entry) throw new Error(`Missing portfolio entry for ${slug}`);
    return entry;
  });
}

export const framerProjectIndex = inPublishedOrder(projectOrder, siteData.projects);
export const framerResourceIndex = inPublishedOrder(resourceOrder, siteData.resources);
