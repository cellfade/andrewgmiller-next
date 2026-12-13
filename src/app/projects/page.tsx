import type { Metadata } from "next";

import { CmsCards } from "@/components/cms-public";
import { publishedFor } from "@/lib/cms/public";
import { ListingPage } from "@/components/site-pages";
import { framerProjectIndex } from "@/data/framer-index";
import { siteData } from "@/data/site-data";
import { canonical } from "@/lib/seo";

export const metadata: Metadata = {
  title: siteData.pages["/projects"].title,
  description: siteData.pages["/projects"].description,
  alternates: {
    canonical: canonical("/projects"),
  },
};

export default async function ProjectsPage() {
  const published = await publishedFor("projects");
  return (
    <ListingPage
      title="Projects"
      intro="Partnered with inspiring collaborators, innovators and brands."
      items={framerProjectIndex}
      type="projects"
    >
      <CmsCards entries={published} />
    </ListingPage>
  );
}
