import type { Metadata } from "next";

import { StackPage } from "@/components/site-pages";
import { siteData } from "@/data/site-data";
import { canonical } from "@/lib/seo";

export const metadata: Metadata = {
  title: siteData.pages["/stack"].title,
  description: siteData.pages["/stack"].description,
  alternates: {
    canonical: canonical("/stack"),
  },
};

export default function StackRoute() {
  return <StackPage />;
}
