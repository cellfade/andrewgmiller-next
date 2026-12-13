import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { WorkArticle } from "@/components/work-parity-pages";
import { findWorkEntry, workEntries } from "@/data/work-parity";

type WorkPageProps = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return workEntries.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: WorkPageProps): Promise<Metadata> {
  const entry = findWorkEntry((await params).slug);
  if (!entry) return {};

  return {
    title: entry.title,
    description: entry.description,
    alternates: { canonical: entry.path },
    openGraph: {
      title: entry.title,
      description: entry.description,
      url: entry.path,
      images: [entry.image],
    },
  };
}

export default async function WorkDetailPage({ params }: WorkPageProps) {
  const entry = findWorkEntry((await params).slug);
  if (!entry) notFound();

  return <WorkArticle entry={entry} />;
}
