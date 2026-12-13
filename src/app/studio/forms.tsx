"use client";

import { useActionState, useState } from "react";

import { emptyContent, pathFor, sectionLabels, sections, suggestSlug, type CmsEntry, type EntryContent, type Section } from "@/lib/cms/model";

import { login, saveEntry } from "./actions";
import styles from "./studio.module.css";

export function LoginForm() {
  const [state, submit, pending] = useActionState(login, { error: "" });
  return (
    <form action={submit} className={styles.editor}>
      <label className={styles.label}>
        Owner access key
        <input className={styles.field} name="key" type="password" autoComplete="current-password" required />
      </label>
      {state.error && <p className={styles.error} role="alert">{state.error}</p>}
      <div><button disabled={pending} className={`${styles.button} ${styles.primary}`}>{pending ? "Signing in…" : "Sign in"}</button></div>
    </form>
  );
}

export function EntryForm({ entry, section }: { entry?: CmsEntry; section: Section }) {
  const [state, submit, pending] = useActionState(saveEntry, { error: "" });
  const [content, setContent] = useState(entry?.draft ?? emptyContent);
  const [chosenSection, setSection] = useState(section);
  const [slug, setSlug] = useState(entry?.slug ?? "");
  const [slugEdited, setSlugEdited] = useState(Boolean(entry));
  const set = (key: keyof EntryContent, value: string) => setContent((current) => ({ ...current, [key]: value }));

  return (
    <form action={submit} className={styles.editor}>
      {entry && <input type="hidden" name="id" value={entry.id} />}
      <input type="hidden" name="revision" value={entry?.revision ?? 0} />
      <label className={styles.label}>
        Title
        <input className={styles.field} name="title" value={content.title} onChange={(event) => {
          const title = event.target.value;
          set("title", title);
          if (!slugEdited) setSlug(suggestSlug(title));
        }} required maxLength={120} />
      </label>
      <div className={styles.row}>
        <label className={styles.label}>
          Section
          {entry ? (
            <>
              <input type="hidden" name="section" value={entry.section} />
              <input className={styles.field} value={sectionLabels[entry.section]} readOnly />
            </>
          ) : (
            <select className={styles.field} name="section" value={chosenSection} onChange={(event) => setSection(event.target.value as Section)}>
              {sections.map((value) => <option key={value} value={value}>{sectionLabels[value]}</option>)}
            </select>
          )}
        </label>
        <label className={styles.label}>
          URL slug
          <input className={styles.field} name="slug" value={slug} onChange={(event) => { setSlugEdited(true); setSlug(event.target.value); }} readOnly={Boolean(entry)}
            required maxLength={80} pattern="[a-z0-9]+(?:-[a-z0-9]+)*" autoCapitalize="none" spellCheck={false}
            placeholder="example-title" aria-describedby="studio-slug-help" />
          <span className={styles.muted} id="studio-slug-help">
            <code className="break-all">{pathFor(chosenSection, slug || "your-slug")}</code><br />
            {entry ? "This address is fixed." : "Suggested from the title. You can change it until the first save."}
          </span>
        </label>
      </div>
      <label className={styles.label}>
        Summary
        <textarea className={styles.field} style={{ minHeight: "5rem" }} name="description"
          value={content.description} onChange={(event) => set("description", event.target.value)} maxLength={240} aria-describedby="studio-description-help" />
        <span className={styles.muted} id="studio-description-help">Used on cards, in search results and in link previews.</span>
      </label>
      <div className={styles.row}>
        <label className={styles.label}>
          Card label <span className={styles.muted}>(optional)</span>
          <input className={styles.field} name="label" value={content.label} onChange={(event) => set("label", event.target.value)} maxLength={60} placeholder="Case study" />
        </label>
        <label className={styles.label}>
          Cover image <span className={styles.muted}>(optional)</span>
          <input className={styles.field} name="cover" value={content.cover} onChange={(event) => set("cover", event.target.value)} maxLength={1000}
            placeholder="https://… or /source-assets/…" autoCapitalize="none" spellCheck={false} />
        </label>
      </div>
      <label className={styles.label}>
        Cover image description <span className={styles.muted}>(required when using a cover)</span>
        <input className={styles.field} name="coverAlt" value={content.coverAlt} onChange={(event) => set("coverAlt", event.target.value)} maxLength={200} />
      </label>
      <label className={styles.label}>
        Body
        <span className={styles.muted} id="studio-body-help">Separate paragraphs with a blank line. Start headings with ## and list items with a hyphen.</span>
        <textarea className={styles.field} name="body" value={content.body} onChange={(event) => set("body", event.target.value)} maxLength={40_000}
          aria-describedby="studio-body-help" />
      </label>
      {state.error && <p className={styles.error} role="alert">{state.error}</p>}
      <div className={styles.actions}>
        <button className={styles.button} type="submit" name="mode" value="draft" disabled={pending}>Save draft</button>
        <button className={`${styles.button} ${styles.primary}`} type="submit" name="mode" value="publish" disabled={pending}>Publish to site</button>
        {entry?.published && (
          <button className={styles.button} type="submit" name="mode" value="unpublish" formNoValidate disabled={pending}>Unpublish from site</button>
        )}
        {pending && <span className={styles.muted} role="status">Saving…</span>}
      </div>
    </form>
  );
}
