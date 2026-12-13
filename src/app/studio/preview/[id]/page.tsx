import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { CmsArticle } from "@/components/cms-public";
import { hasStudioSession } from "@/lib/cms/auth";
import { uuidPattern } from "@/lib/cms/model";
import { findStudioEntry } from "@/lib/cms/store";

export const metadata: Metadata = {
  title: "Studio Draft Preview",
  robots: { index: false, follow: false },
};

export default async function DraftPreview({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!uuidPattern.test(id) || !(await hasStudioSession())) notFound();
  const entry = await findStudioEntry(id);
  if (!entry) notFound();
  return <CmsArticle section={entry.section} content={entry.draft} previewId={id} />;
}
