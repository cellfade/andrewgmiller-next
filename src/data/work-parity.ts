import { siteData } from "@/data/site-data";
import { latestStories, liveWorkOrder } from "@/data/work-parity-source";

type WorkLink = { readonly label: string; readonly href: string };

export type WorkStory = {
  readonly slug: string;
  readonly path: `/work/${string}`;
  readonly title: string;
  readonly description: string;
  readonly client: string;
  readonly tag: string;
  readonly image: string;
  readonly gallery: readonly string[];
  readonly paragraphs: readonly string[];
  readonly links: readonly WorkLink[];
  readonly date?: string;
};

// Keep these direct, public targets in sync with the corresponding Framer
// article bodies. Do not republish inspect files or indirect tracking URLs.
const publishedProjectLinks: Readonly<Record<string, readonly WorkLink[]>> = {
  "ivr-orchestrator-ivr-o": [
    { label: "View IVR Orchestrator in the RingCentral App Gallery", href: "https://www.ringcentral.com/apps/ivr-orchestrator" },
  ],
  "design-handoff-checklist-next-js-app": [
    { label: "Open the Design Handoff Checklist", href: "https://design-handoff-checklist.vercel.app/" },
    { label: "View the Checklist source on GitHub", href: "https://github.com/cellfade/design-handoff-checklist" },
  ],
  "animated-led-board-framer-component": [
    { label: "View Animated LED Board on Framer Marketplace", href: "https://www.framer.com/marketplace/components/animated-led-board/" },
  ],
  "glowing-badge-framer-component": [
    { label: "View Glowing Badge on Framer Marketplace", href: "https://www.framer.com/marketplace/components/glowing-badge/" },
  ],
};

// For these resources the Projects crawl appended unrelated card labels.
// Use the resource body on all aliases, omitting only the flattened CTAs.
const retiredPrompts: ReadonlyMap<string, readonly string[]> = new Map([
  ["animated-led-board-framer-component", [
    "Get Started with Framer",
    "View the Animated LED Board on the Framer Marketplace:",
    "Interested in using Framer? Get started now by using my affiliate link below:",
  ]],
  ["glowing-badge-framer-component", [
    "Learn More About Framer",
    "View the Glowing Badge on the Framer Marketplace",
    "Interested in using Framer? Get started and find out more about my favorite modern web design tool. Use my affiliate link below",
  ]],
  ["design-handoff-checklist-next-js-app", [
    "Github - Design Handoff Checklist",
    "Try it out: design-handoff-checklist.vercel.app/",
    "Github: github.com/cellfade/design-handoff-checklist",
  ]],
]);

// Surface component and tool destinations alongside the demo. Case studies
// keep the decision before the external link.
export function hasResourceActions(slug: string) {
  return retiredPrompts.has(slug);
}

export function publishedArticle({ slug, paragraphs }: Pick<WorkStory, "slug" | "paragraphs">) {
  const links = publishedProjectLinks[slug] ?? [];
  const prompts = retiredPrompts.get(slug);
  if (!prompts) return { links, paragraphs };

  const resource = siteData.resources.find((item) => item.slug === slug);
  if (!resource) throw new Error(`Missing published resource: ${slug}`);
  return {
    links,
    // The Badge crawl includes the destination after each prompt.
    paragraphs: resource.paragraphs.filter((text) => !prompts.includes(text.split(": https://", 1)[0])),
  };
}

const legacyStories = new Map<string, WorkStory>(siteData.projects.map((entry) => [
  entry.slug,
  {
    ...entry,
    path: `/work/${entry.slug}`,
    image: entry.slug === "design-handoff-checklist-next-js-app"
      ? "/source-assets/yII9MP8RObWzhdRSVzbQpSZdjOw.png"
      : entry.image,
    ...publishedArticle(entry),
  },
]));

const newStories = new Map<string, WorkStory>(latestStories.map((story) => [
  story.slug,
  {
    ...story,
    path: `/work/${story.slug}`,
    tag: "Design Engineering",
    gallery: [story.image],
  },
]));

export const workEntries: readonly WorkStory[] = liveWorkOrder.map((slug) => {
  const entry = newStories.get(slug) ?? legacyStories.get(slug);
  if (!entry) throw new Error(`Missing published work entry: ${slug}`);
  return entry;
});

const observations = new Map(workEntries.map((entry) => [entry.slug, entry]));

const engineeringSlugs = [
  "aperture-shader-studio",
  "studio-alder",
  "aktive-design",
  "aktive-project-management",
  "the-rolling-cupcake",
  "design-handoff-checklist-next-js-app",
] as const;

export const designEngineeringEntries: readonly WorkStory[] = engineeringSlugs.map((slug) => {
  const entry = observations.get(slug);
  if (!entry) throw new Error(`Missing engineering entry: ${slug}`);
  return entry;
});

export function findWorkEntry(slug: string): WorkStory | undefined {
  return observations.get(slug);
}
