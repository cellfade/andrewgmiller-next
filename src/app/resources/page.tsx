import type { Metadata } from "next";

import { CmsCards } from "@/components/cms-public";
import { publishedFor } from "@/lib/cms/public";
import { ListingPage } from "@/components/site-pages";
import { framerResourceIndex } from "@/data/framer-index";
import { siteData } from "@/data/site-data";
import { canonical } from "@/lib/seo";

export const metadata: Metadata = {
  title: siteData.pages["/resources"].title,
  description: siteData.pages["/resources"].description,
  alternates: {
    canonical: canonical("/resources"),
  },
};

export default async function ResourcesPage() {
  const published = await publishedFor("resources");
  return (
    <ListingPage
      title="Resources"
      intro="I also like to build useful tools, design resources and tutorials."
      items={framerResourceIndex}
      type="resources"
    >
      <CmsCards entries={published} />
    </ListingPage>
  );
}
