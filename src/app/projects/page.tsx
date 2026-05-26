import type { Metadata } from "next";

import { ListingPage } from "@/components/site-pages";
import { siteData } from "@/data/site-data";

export const metadata: Metadata = {
  title: siteData.pages["/projects"].title,
  description: siteData.pages["/projects"].description,
};

export default function ProjectsPage() {
  return (
    <ListingPage
      title="Projects"
      intro="Partnered with inspiring collaborators, innovators and brands."
      items={siteData.projects.slice(5)}
      type="projects"
    />
  );
}
