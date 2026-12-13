import type { Metadata } from "next";

import { CmsCards } from "@/components/cms-public";
import { WorkListing } from "@/components/work-parity-pages";
import { workEntries } from "@/data/work-parity";
import { publishedFor } from "@/lib/cms/public";

export const metadata: Metadata = {
  title: "Work – Andrew Miller, Product Designer",
  description: "Selected design-engineering work, product surfaces, launch systems, local commerce sites, AI-assisted workflows, and interactive tools designed and built end-to-end.",
  alternates: { canonical: "/work" },
};

export default async function WorkPage() {
  const entries = (await publishedFor()).filter((entry) =>
    entry.section === "engineering" || entry.section === "projects" || entry.section === "resources",
  );
  return (
    <WorkListing
      title="The work"
      intro="Partnered with inspiring collaborators, innovators and brands."
      entries={workEntries}
    >
      <CmsCards entries={entries} />
    </WorkListing>
  );
}
