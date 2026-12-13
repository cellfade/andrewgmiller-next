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

const legacyStories = new Map<string, WorkStory>(siteData.projects.map((entry) => [
  entry.slug,
  {
    ...entry,
    path: `/work/${entry.slug}`,
    image: entry.slug === "design-handoff-checklist-next-js-app"
      ? "/source-assets/yII9MP8RObWzhdRSVzbQpSZdjOw.png"
      : entry.image,
    links: publishedProjectLinks[entry.slug] ?? [],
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
