"use client";

import { Input } from "@base-ui/react/input";
import { ArrowUpRight, Search, X } from "lucide-react";
import Link from "next/link";
import { useRef, useState } from "react";

import { rankSearch, type SearchEntry } from "./rank";
import styles from "./search.module.css";

const suggested = ["Work", "Design Engineering", "Resources"];
const maxResults = 12;

export function SearchBox({ entries }: { entries: readonly SearchEntry[] }) {
  const [query, setQuery] = useState("");
  const input = useRef<HTMLInputElement>(null);
  const firstResult = useRef<HTMLAnchorElement>(null);
  const active = Boolean(query.trim());
  const matches = active ? rankSearch(entries, query) : suggested.flatMap((title) => entries.find((entry) => entry.title === title) ?? []);
  const visible = matches.slice(0, maxResults);

  function clear() {
    setQuery("");
    input.current?.focus();
  }

  return (
    <section role="search" aria-label="Portfolio" className={styles.box}>
      <label htmlFor="portfolio-search" className={styles.label}>Search by project, company or topic</label>
      <div className={styles.field}>
        <Search size={20} aria-hidden="true" />
        <Input id="portfolio-search" ref={input} type="search" value={query} autoComplete="off" maxLength={120}
          placeholder="Try “Aperture” or “RingCentral”"
          onValueChange={setQuery}
          onKeyDown={(event) => {
            if (event.nativeEvent.isComposing) return;
            if (event.key === "Escape" && query) { event.preventDefault(); clear(); }
            if (event.key === "Enter" && active && firstResult.current) {
              event.preventDefault();
              firstResult.current.focus();
            }
          }} />
        {query && <button type="button" className={styles.clear} onClick={clear}><X size={17} aria-hidden="true" /> Clear</button>}
      </div>

      <noscript><p className={styles.status}>Enable JavaScript to filter. You can still use the browse links below.</p></noscript>
      <p className={styles.status} role="status" aria-atomic="true">
        {!active ? "Start with a section" : matches.length > maxResults ? `Showing ${maxResults} of ${matches.length} results` : matches.length === 0
          ? "No results. Try a shorter term or browse Work."
          : `${matches.length} ${matches.length === 1 ? "result" : "results"}`}
      </p>
      {visible.length > 0 ? (
        <ul className={styles.results} aria-label={active ? "Search results" : "Suggested sections"}>
          {visible.map(({ path, title, category, summary }, index) => (
            <li key={path}>
              <Link href={path} prefetch={false} ref={index === 0 ? firstResult : undefined}>
                <span className={styles.copy}>
                  <span className={styles.title}>{title}</span>
                  <span className={styles.summary}>{summary}</span>
                </span>
                <span className={styles.category}>{category}</span>
                <ArrowUpRight size={17} aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ul>
      ) : <Link href="/work" className={styles.browse} prefetch={false}>Browse Work <ArrowUpRight size={16} aria-hidden="true" /></Link>}
    </section>
  );
}
