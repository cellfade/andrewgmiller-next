import type { Metadata } from "next";

import { CmsCollection } from "@/components/cms-public";
import { publishedFor } from "@/lib/cms/public";
import { canonical } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Posts | AGM Product Design",
  alternates: { canonical: canonical("/posts") },
};

export default async function CollectionPage() {
  const entries = await publishedFor("posts");
  return <CmsCollection section="posts" entries={entries} />;
}
