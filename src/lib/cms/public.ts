import type { Metadata } from "next";
import { connection } from "next/server";
import { cache } from "react";

import { canonical } from "@/lib/seo";

import { pathFor, slugPattern, type Section } from "./model";
import { findPublishedEntry, listPublishedEntries, publicStoreConfigured, type PublishedEntry } from "./store";

export async function publishedFor(section?: Section) {
  if (!publicStoreConfigured()) return [];
  await connection();
  try {
    return await listPublishedEntries(section);
  } catch {
    // Keep the original portfolio lists and sitemap available if the optional database is down.
    console.error("Portfolio CMS: could not load published entries.");
    return [];
  }
}

export const publishedAt = cache(async (section: Section, slug: string) => {
  if (!publicStoreConfigured() || slug.length > 80 || !slugPattern.test(slug)) return null;
  await connection();
  return findPublishedEntry(section, slug);
});

export function entryMetadata(entry: PublishedEntry): Metadata {
  const path = pathFor(entry.section, entry.slug);
  const title = `${entry.content.title} | AGM Product Design`;
  return {
    title,
    description: entry.content.description,
    alternates: { canonical: canonical(path) },
    openGraph: {
      title,
      description: entry.content.description,
      url: path,
      ...(entry.content.cover ? { images: [entry.content.cover] } : {}),
    },
  };
}
