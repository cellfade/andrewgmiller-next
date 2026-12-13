import type { Metadata } from "next";

import { CmsCollection } from "@/components/cms-public";
import { publishedFor } from "@/lib/cms/public";
import { canonical } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Pages | AGM Product Design",
  alternates: { canonical: canonical("/pages") },
};

export default async function CollectionPage() {
  const entries = await publishedFor("pages");
  return <CmsCollection section="pages" entries={entries} />;
}
