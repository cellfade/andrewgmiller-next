import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { CmsArticle } from "@/components/cms-public";
import { entryMetadata, publishedAt } from "@/lib/cms/public";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const entry = await publishedAt("engineering", (await params).slug);
  return entry ? entryMetadata(entry) : {};
}

export default async function PublishedPage({ params }: Props) {
  const entry = await publishedAt("engineering", (await params).slug);
  if (!entry) notFound();
  return <CmsArticle section={entry.section} content={entry.content} />;
}
