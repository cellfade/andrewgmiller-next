import type { Metadata } from "next";

import { ContactPage } from "@/components/site-pages";
import { siteData } from "@/data/site-data";
import { canonical } from "@/lib/seo";

export const metadata: Metadata = {
  title: siteData.pages["/contact"].title,
  description: siteData.pages["/contact"].description,
  alternates: {
    canonical: canonical("/contact"),
  },
};

export default function ContactRoute() {
  return <ContactPage />;
}
