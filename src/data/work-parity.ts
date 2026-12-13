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

const legacyStories = new Map<string, WorkStory>(siteData.projects.map((entry) => [
  entry.slug,
  {
    ...entry,
    path: `/work/${entry.slug}`,
    image: entry.slug === "design-handoff-checklist-next-js-app"
      ? "/source-assets/yII9MP8RObWzhdRSVzbQpSZdjOw.png"
      : entry.image,
    links: [],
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
