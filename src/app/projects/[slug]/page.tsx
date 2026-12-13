import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { CmsArticle } from "@/components/cms-public";
import { entryMetadata, publishedAt } from "@/lib/cms/public";
import { DetailPage } from "@/components/site-pages";
import { siteData } from "@/data/site-data";
import { canonical } from "@/lib/seo";

export function generateStaticParams() {
  return siteData.projects.map((entry) => ({ slug: entry.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const entry = siteData.projects.find((item) => item.slug === slug);

  if (!entry) {
    const published = await publishedAt("projects", slug);
    return published ? entryMetadata(published) : {};
  }

  return {
    title: entry.metaTitle,
    description: entry.description,
    alternates: {
      canonical: canonical(entry.path),
    },
    openGraph: {
      title: entry.metaTitle,
      description: entry.description,
      url: entry.path,
      images: [entry.image],
    },
  };
}

export default async function ProjectDetailRoute({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const entry = siteData.projects.find((item) => item.slug === slug);

  if (!entry) {
    const published = await publishedAt("projects", slug);
    if (!published) notFound();
    return <CmsArticle section="projects" content={published.content} />;
  }

  return <DetailPage entry={entry} type="projects" />;
}
