import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { DetailPage } from "@/components/site-pages";
import { siteData } from "@/data/site-data";

export function generateStaticParams() {
  return siteData.resources.map((entry) => ({ slug: entry.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const entry = siteData.resources.find((item) => item.slug === slug);

  if (!entry) {
    return {};
  }

  return {
    title: entry.metaTitle,
    description: entry.description,
    openGraph: {
      title: entry.metaTitle,
      description: entry.description,
      images: [entry.image],
    },
  };
}

export default async function ResourceDetailRoute({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const entry = siteData.resources.find((item) => item.slug === slug);

  if (!entry) {
    notFound();
  }

  return <DetailPage entry={entry} type="resources" />;
}
