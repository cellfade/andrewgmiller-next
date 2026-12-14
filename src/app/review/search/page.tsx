import type { Metadata } from "next";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";

import { ThemeControl } from "@/components/theme-control";

import { reviewAllowed } from "../access";
import reviewStyles from "../review.module.css";
import { portfolioSearchCatalog } from "./catalog";
import { SearchBox } from "./search-box";
import styles from "./search.module.css";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Search portfolio · Andrew G Miller",
  robots: { index: false, follow: false, noarchive: true },
};

export default async function PortfolioSearchPage({ searchParams }: { searchParams: Promise<{ version?: string }> }) {
  if (!reviewAllowed()) notFound();
  const { version } = await searchParams;
  const back = version === "b" || version === "c" ? `/review?version=${version}` : "/review";
  return (
    <div className={reviewStyles.shell}>
      <main className={styles.main}>
        <div className={styles.top}>
          <Link href={back} className={styles.back} prefetch={false}><ArrowLeft size={16} aria-hidden="true" /> Back to review</Link>
          <ThemeControl />
        </div>
        <header className={styles.header}>
          <p className={reviewStyles.eyebrow}>Portfolio review · Search prototype</p>
          <h1 className="port-page-title">Find something specific.</h1>
          <p>Find a case study, tool or resource without scrolling through the whole portfolio.</p>
        </header>
        <SearchBox entries={portfolioSearchCatalog()} />
      </main>
    </div>
  );
}
