"use client";

import Link from "next/link";
import { useEffect, useLayoutEffect, useRef } from "react";
import styles from "./review.module.css";

type Version = { readonly id: string; readonly badge: string; readonly title: string };

export function ReviewVersionSwitcher({ activeId, versions }: {
  activeId: string;
  versions: readonly Version[];
}) {
  const pending = useRef<string | null>(null);

  useEffect(() => {
    function cancelPending() { pending.current = null; }
    // Back and Forward should keep their own history/fragment restoration.
    window.addEventListener("popstate", cancelPending);
    return () => window.removeEventListener("popstate", cancelPending);
  }, []);

  useLayoutEffect(() => {
    if (pending.current !== activeId) return;
    pending.current = null;
    // Wait until the new version and its history entry are committed.
    // Keep keyboard focus on the chosen switcher link.
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [activeId]);

  return (
    <nav aria-label="Portfolio versions" className={styles.nav}>
      {versions.map(({ id, badge, title }) => (
        <Link key={id} href={`/review?version=${id}`} aria-label={`Version ${badge}: ${title}`}
          aria-current={id === activeId ? "page" : undefined} prefetch={false} scroll={false}
          onNavigate={() => { pending.current = id === activeId ? null : id; }}>
          <span className={styles.navBadge}>{badge}</span>
          <span className={styles.navName}>{title}</span>
          <span className={styles.navShort} aria-hidden="true">{id === "a" ? "Intro" : id === "b" ? "Proof" : "Lab"}</span>
        </Link>
      ))}
    </nav>
  );
}
