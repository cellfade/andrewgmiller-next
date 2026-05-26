import type { Metadata } from "next";

import { ListingPage } from "@/components/site-pages";
import { siteData } from "@/data/site-data";
import { canonical } from "@/lib/seo";

export const metadata: Metadata = {
  title: siteData.pages["/resources"].title,
  description: siteData.pages["/resources"].description,
  alternates: {
    canonical: canonical("/resources"),
  },
};

export default function ResourcesPage() {
  return (
    <ListingPage
      title="Resources"
      intro="I also like to build useful tools, design resources and tutorials."
      items={siteData.resourceIndex}
      type="resources"
    />
  );
}
