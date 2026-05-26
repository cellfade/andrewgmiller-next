import type { Metadata } from "next";

import { AboutPage } from "@/components/site-pages";
import { siteData } from "@/data/site-data";
import { canonical } from "@/lib/seo";

export const metadata: Metadata = {
  title: siteData.pages["/about"].title,
  description: siteData.pages["/about"].description,
  alternates: {
    canonical: canonical("/about"),
  },
};

export default function AboutRoute() {
  return <AboutPage />;
}
