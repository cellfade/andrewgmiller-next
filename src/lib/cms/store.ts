import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { randomUUID } from "node:crypto";
import type { Sql } from "postgres";
import { portfolioPostgres } from "../server/postgres";

import { CmsValidationError, type CmsEntry, type EntryContent, type Section } from "./model";

type Update = {
  id?: string;
  section: Section;
  slug: string;
  revision: number;
  content: EntryContent;
  mode: "draft" | "publish" | "unpublish";
};

let studioSql: Sql | undefined;
let publicSql: Sql | undefined;
let localQueue: Promise<unknown> = Promise.resolve();

function config(scope: "studio" | "public" = "studio") {
  const url = scope === "public" ? process.env.CMS_PUBLIC_DATABASE_URL : process.env.CMS_DATABASE_URL;
  if (url) return { mode: "postgres" as const, url };
  if (process.env.NODE_ENV === "development" && process.env.CMS_LOCAL_FILE) {
    return { mode: "file" as const, path: resolve(process.env.CMS_LOCAL_FILE) };
  }
  return null;
}

export function storeConfigured() {
  return Boolean(config() && config("public"));
}

export function publicStoreConfigured() {
  return Boolean(config("public"));
}

function client(url: string, scope: "studio" | "public" = "studio") {
  const connect = () => portfolioPostgres(url, 2);
  return scope === "public" ? (publicSql ??= connect()) : (studioSql ??= connect());
}

type Row = {
  id: string;
  section: Section;
  slug: string;
  revision: number;
  draft: EntryContent;
  published: EntryContent | null;
  updated_at: Date;
  published_at: Date | null;
};

function fromRow(row: Row): CmsEntry {
  return {
    id: row.id,
    section: row.section,
    slug: row.slug,
    revision: row.revision,
    draft: row.draft,
    published: row.published,
    updatedAt: row.updated_at.toISOString(),
    publishedAt: row.published_at?.toISOString() ?? null,
  };
}

async function localEntries(path: string): Promise<CmsEntry[]> {
  try {
    return JSON.parse(await readFile(path, "utf8")) as CmsEntry[];
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return [];
    throw error;
  }
}

type PublishedEntry = Pick<CmsEntry, "id" | "section" | "slug"> & {
  content: EntryContent;
  publishedAt: string;
};

type PublishedRow = Pick<Row, "id" | "section" | "slug"> & {
  published: EntryContent;
  published_at: Date;
};

function publishedFromRow(row: PublishedRow): PublishedEntry {
  return {
    id: row.id,
    section: row.section,
    slug: row.slug,
    content: row.published,
    publishedAt: row.published_at.toISOString(),
  };
}

export async function listStudioEntries(): Promise<CmsEntry[]> {
  const cfg = config();
  if (!cfg) return [];
  if (cfg.mode === "file") return (await localEntries(cfg.path)).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  return (await client(cfg.url)<Row[]>`select * from portfolio_entries order by updated_at desc`).map(fromRow);
}

export async function findStudioEntry(id: string): Promise<CmsEntry | null> {
  const cfg = config();
  if (!cfg) return null;
  if (cfg.mode === "file") return (await localEntries(cfg.path)).find((entry) => entry.id === id) ?? null;
  const [row] = await client(cfg.url)<Row[]>`select * from portfolio_entries where id = ${id}`;
  return row ? fromRow(row) : null;
}

export async function listPublishedEntries(section?: Section): Promise<PublishedEntry[]> {
  const cfg = config("public");
  if (!cfg) return [];
  if (cfg.mode === "file") {
    return (await localEntries(cfg.path))
      .flatMap((entry) => entry.published && entry.publishedAt && (!section || entry.section === section)
        ? [{ id: entry.id, section: entry.section, slug: entry.slug, content: entry.published, publishedAt: entry.publishedAt }]
        : [])
      .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
  }
  const db = client(cfg.url, "public");
  const rows = section
    ? await db<PublishedRow[]>`select id, section, slug, published, published_at from portfolio_published_entries where section = ${section} order by published_at desc`
    : await db<PublishedRow[]>`select id, section, slug, published, published_at from portfolio_published_entries order by published_at desc`;
  return rows.map(publishedFromRow);
}

export async function findPublishedEntry(section: Section, slug: string): Promise<PublishedEntry | null> {
  const cfg = config("public");
  if (!cfg) return null;
  if (cfg.mode === "file") {
    return (await listPublishedEntries(section)).find((entry) => entry.slug === slug) ?? null;
  }
  const [row] = await client(cfg.url, "public")<PublishedRow[]>`
    select id, section, slug, published, published_at from portfolio_published_entries
    where section = ${section} and slug = ${slug}
  `;
  return row ? publishedFromRow(row) : null;
}

export async function updateEntry(update: Update) {
  const cfg = config();
  if (!cfg) throw new CmsValidationError("Studio storage is not configured.");

  if (cfg.mode === "file") {
    const run = localQueue.then(async () => {
      const rows = await localEntries(cfg.path);
      const existing = rows.find((entry) => entry.id === update.id);
      if (update.id && (!existing || existing.revision !== update.revision || existing.section !== update.section || existing.slug !== update.slug)) {
        throw new CmsValidationError("This entry changed in another tab. Reload it and try again.");
      }
      if (rows.some((entry) => entry.id !== update.id && entry.section === update.section && entry.slug === update.slug)) {
        throw new CmsValidationError("That slug is already in use in this section.");
      }
      const now = new Date().toISOString();
      const entry = {
        id: existing?.id ?? randomUUID(),
        section: update.section,
        slug: update.slug,
        revision: (existing?.revision ?? 0) + 1,
        draft: update.mode === "unpublish" && existing ? existing.draft : update.content,
        published: update.mode === "publish" ? update.content : update.mode === "unpublish" ? null : existing?.published ?? null,
        publishedAt: update.mode === "publish" ? now : update.mode === "unpublish" ? null : existing?.publishedAt ?? null,
        updatedAt: now,
      };
      await mkdir(dirname(cfg.path), { recursive: true });
      const temp = `${cfg.path}.${randomUUID()}.tmp`;
      await writeFile(temp, JSON.stringify([entry, ...rows.filter((row) => row.id !== entry.id)]), { mode: 0o600, flag: "wx" });
      await rename(temp, cfg.path);
      return entry.id;
    });
    localQueue = run.catch(() => undefined);
    return run;
  }

  const db = client(cfg.url);
  const content = db.json(update.content);
  if (!update.id) {
    const id = randomUUID();
    const publish = update.mode === "publish";
    const [created] = await db<{ id: string }[]>`
      insert into portfolio_entries (id, section, slug, revision, draft, published, updated_at, published_at)
      values (${id}, ${update.section}, ${update.slug}, 1, ${content},
        case when ${publish} then ${content} else null end, now(),
        case when ${publish} then now() else null end)
      on conflict (section, slug) do nothing
      returning id
    `;
    if (!created) throw new CmsValidationError("That slug is already in use in this section.");
    return created.id;
  }
  const [saved] = await db<{ id: string }[]>`
    update portfolio_entries
    set draft = case when ${update.mode} = 'unpublish' then draft else ${content} end, revision = revision + 1, updated_at = now(),
      published = case ${update.mode} when 'publish' then ${content} when 'unpublish' then null else published end,
      published_at = case ${update.mode} when 'publish' then now() when 'unpublish' then null else published_at end
    where id = ${update.id} and section = ${update.section} and slug = ${update.slug} and revision = ${update.revision}
    returning id
  `;
  if (!saved) throw new CmsValidationError("This entry changed in another tab. Reload it and try again.");
  return saved.id;
}

export type { PublishedEntry };
