import type { Metadata } from "next";

import { StackPage } from "@/components/site-pages";
import { siteData } from "@/data/site-data";

export const metadata: Metadata = {
  title: siteData.pages["/stack"].title,
  description: siteData.pages["/stack"].description,
};

export default function StackRoute() {
  return <StackPage />;
}
