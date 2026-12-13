export const sections = ["projects", "resources", "engineering", "posts", "pages"] as const;
export type Section = (typeof sections)[number];

export const sectionLabels: Record<Section, string> = {
  projects: "Projects",
  resources: "Resources",
  engineering: "Design Engineering",
  posts: "Posts",
  pages: "Pages",
};

export type EntryContent = {
  title: string;
  description: string;
  body: string;
  label: string;
  cover: string;
  coverAlt: string;
};

export type CmsEntry = {
  id: string;
  section: Section;
  slug: string;
  revision: number;
  draft: EntryContent;
  published: EntryContent | null;
  updatedAt: string;
  publishedAt: string | null;
};

export const emptyContent: EntryContent = {
  title: "",
  description: "",
  body: "",
  label: "",
  cover: "",
  coverAlt: "",
};

export const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
export function suggestSlug(title: string) {
  return title.normalize("NFKD").replace(/\p{M}/gu, "").toLowerCase()
    .replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 80).replace(/-+$/g, "");
}

export const uuidPattern = /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i;

export function isSection(value: string): value is Section {
  return sections.some((section) => section === value);
}

export function pathFor(section: Section, slug: string) {
  return `/${section === "engineering" ? "design-engineering" : section}/${slug}`;
}

export class CmsValidationError extends Error {}

export function readEntryContent(form: FormData): EntryContent {
  const get = (key: keyof EntryContent, limit: number) => {
    const raw = form.get(key);
    const value = typeof raw === "string" ? raw.trim() : "";
    if (value.length > limit) throw new CmsValidationError(`${key} is too long (limit: ${limit}).`);
    return value;
  };
  const content = {
    title: get("title", 120),
    description: get("description", 240),
    body: get("body", 40_000),
    label: get("label", 60),
    cover: get("cover", 1000),
    coverAlt: get("coverAlt", 200),
  };
  if (!content.title) throw new CmsValidationError("Enter a title.");
  if (content.cover && !isSafeCover(content.cover)) {
    throw new CmsValidationError("Cover must be an HTTPS image URL or an existing /source-assets/ image.");
  }
  if (content.cover && !content.coverAlt) throw new CmsValidationError("Describe the cover image for screen readers.");
  return content;
}

function isSafeCover(value: string) {
  if (/^\/source-assets\/[\w.-]+\.(?:png|jpe?g|webp|gif|avif)$/i.test(value)) return true;
  if (!value.startsWith("https://") || /[\s\\]/.test(value)) return false;
  try {
    const url = new URL(value);
    return url.protocol === "https:" && !url.username && !url.password && Boolean(url.hostname);
  } catch {
    return false;
  }
}

export type ArticleBlock =
  | { kind: "heading" | "paragraph"; text: string }
  | { kind: "list"; items: string[] };

export function articleBlocks(body: string): ArticleBlock[] {
  const blocks: ArticleBlock[] = [];
  let paragraph: string[] = [];
  let list: string[] = [];
  const flush = () => {
    if (paragraph.length) blocks.push({ kind: "paragraph", text: paragraph.join("\n") });
    if (list.length) blocks.push({ kind: "list", items: list });
    paragraph = [];
    list = [];
  };
  for (const raw of body.split(/\r?\n/)) {
    const line = raw.trim();
    if (!line) flush();
    else if (line.startsWith("## ")) {
      flush();
      blocks.push({ kind: "heading", text: line.slice(3) });
    } else if (line.startsWith("- ")) {
      if (paragraph.length) flush();
      list.push(line.slice(2));
    } else {
      if (list.length) flush();
      paragraph.push(line);
    }
  }
  flush();
  return blocks;
}
