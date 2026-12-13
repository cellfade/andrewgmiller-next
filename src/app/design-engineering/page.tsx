import type { Metadata } from "next";

import { CmsCards } from "@/components/cms-public";
import { WorkListing } from "@/components/work-parity-pages";
import { designEngineeringEntries } from "@/data/work-parity";
import { publishedFor } from "@/lib/cms/public";

export const metadata: Metadata = {
  title: "Design Engineering – Andrew Miller",
  description: "Selected websites and full-stack applications Andrew Miller designed and built with coding tools and LLMs.",
  alternates: { canonical: "/design-engineering" },
};

export default async function DesignEngineeringPage() {
  const entries = await publishedFor("engineering");
  return (
    <WorkListing
      title="Design Engineering"
      intro="Using coding tools and LLMs to create websites and full-stack applications."
      entries={designEngineeringEntries}
    >
      <CmsCards entries={entries} />
    </WorkListing>
  );
}
