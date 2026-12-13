import type { Metadata } from "next";
import Link from "next/link";
import { ThemeControl } from "@/components/theme-control";

import { authConfigured, hasStudioSession } from "@/lib/cms/auth";
import { isSection, pathFor, sectionLabels, uuidPattern, type CmsEntry } from "@/lib/cms/model";
import { listStudioEntries, storeConfigured } from "@/lib/cms/store";

import { logout } from "./actions";
import { EntryForm, LoginForm } from "./forms";
import styles from "./studio.module.css";

export const metadata: Metadata = {
  title: "Portfolio Studio",
  robots: { index: false, follow: false },
};

const statusCopy: Record<string, string> = {
  draft: "Draft saved. The public version hasn’t changed.",
  publish: "Published. The entry is available on the site.",
  unpublish: "Unpublished. The draft is still saved here.",
};

function entryStatus(entry: CmsEntry) {
  if (!entry.published) return "Draft";
  return Object.keys(entry.draft).some((key) => entry.draft[key as keyof CmsEntry["draft"]] !== entry.published?.[key as keyof CmsEntry["draft"]])
    ? "Published · draft changes"
    : "Published";
}

export default async function StudioPage({
  searchParams,
}: {
  searchParams: Promise<{ id?: string; section?: string; status?: string }>;
}) {
  const configured = authConfigured() && storeConfigured();
  const allowed = configured && await hasStudioSession();
  const query = await searchParams;
  let entries: CmsEntry[] = [];
  let unavailable = false;
  if (allowed) {
    try {
      entries = await listStudioEntries();
    } catch {
      unavailable = true;
      console.error("Portfolio CMS: could not load the Studio.");
    }
  }
  const selected = query.id && uuidPattern.test(query.id) ? entries.find((entry) => entry.id === query.id) : undefined;
  const section = selected?.section ?? (query.section && isSection(query.section) ? query.section : "projects");

  const status = selected && query.status && Object.hasOwn(statusCopy, query.status) &&
    (query.status !== "publish" || Boolean(selected.published)) &&
    (query.status !== "unpublish" || !selected.published)
    ? statusCopy[query.status]
    : undefined;

  return (
    <main className={styles.shell}>
      <header className={styles.top}>
        <div>
          <p className={styles.kicker}>AGM Product Design</p>
          <h1 className={styles.title}>Portfolio Studio</h1>
        </div>
        <div className={styles.actions}>
          <ThemeControl />
          <Link href="/" className={styles.button}>View site</Link>
          {allowed && <form action={logout}><button className={styles.button}>Sign out</button></form>}
        </div>
      </header>
      {!configured ? (
        <section className={`${styles.panel} ${styles.login}`}>
          <h2 className={styles.panelTitle}>Studio is unavailable</h2>
          <p className={styles.muted}>This deployment hasn’t enabled the editor. Your portfolio is still available.</p>
        </section>
      ) : !allowed ? (
        <section className={`${styles.panel} ${styles.login}`} aria-labelledby="studio-sign-in">
          <h2 id="studio-sign-in" className={`${styles.panelTitle} mb-3`}>Sign in to edit</h2>
          <LoginForm />
        </section>
      ) : unavailable ? (
        <section className={styles.panel}>
          <h2 className={styles.panelTitle}>Studio couldn’t load your content</h2>
          <p className={styles.muted}>Reload to retry. Nothing was changed.</p>
        </section>
      ) : (
        <div className={styles.workspace}>
          <nav className={styles.panel} aria-label="Studio entries">
            <h2 className={styles.panelTitle}>Entries</h2>
            <Link href={`/studio?section=${section}`} className={`${styles.button} mt-3`}>New entry</Link>
            {entries.length === 0 ? (
              <p className={`${styles.muted} mt-4`}>No entries yet. Your original Framer content stays read-only here.</p>
            ) : (
              <ul className={styles.list}>
                {entries.map((entry) => (
                  <li key={entry.id}>
                    <Link href={`/studio?id=${entry.id}`} className={styles.entry}
                      aria-current={selected?.id === entry.id ? "page" : undefined}>
                      <span className="block font-semibold">{entry.draft.title}</span>
                      <span className={styles.muted}>{sectionLabels[entry.section]} · {entryStatus(entry)}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </nav>
          <section aria-labelledby="studio-editor" className={styles.panel}>
            <div className="mb-4">
              <h2 id="studio-editor" className={styles.panelTitle}>{selected ? "Edit entry" : "Create an entry"}</h2>
              <p className={styles.muted}>Saving a draft never updates a published page.</p>
              {status && (
                <p className={styles.status} role="status">{status}</p>
              )}
              {selected && (
                <div className={`${styles.actions} mt-3`}>
                  <Link href={`/studio/preview/${selected.id}`} className={styles.button}>Preview saved draft</Link>
                  {selected.published && <Link href={pathFor(selected.section, selected.slug)} className={styles.button}>View published</Link>}
                </div>
              )}
            </div>
            <EntryForm key={selected ? `${selected.id}:${selected.revision}` : section} entry={selected} section={section} />
          </section>
        </div>
      )}
    </main>
  );
}
