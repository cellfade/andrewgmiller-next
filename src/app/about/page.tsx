import type { Metadata } from "next";

import { AboutPage } from "@/components/site-pages";
import { siteData } from "@/data/site-data";

export const metadata: Metadata = {
  title: siteData.pages["/about"].title,
  description: siteData.pages["/about"].description,
};

export default function AboutRoute() {
  return <AboutPage />;
}
