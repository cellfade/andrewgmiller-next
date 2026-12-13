import { ArrowLeft, ArrowUpRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import { SiteFrame } from "@/components/site-pages";
import { articleBlocks, pathFor, sectionLabels, type EntryContent, type Section } from "@/lib/cms/model";
import type { PublishedEntry } from "@/lib/cms/store";

const linkClass = "inline-flex min-h-11 items-center gap-2 rounded-sm text-sm font-medium text-muted-foreground hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring";

function Cover({ content, sizes }: { content: EntryContent; sizes: string }) {
  if (!content.cover) return null;
  return (
    <div className="relative aspect-video overflow-hidden rounded-[10px] bg-[var(--port-success-bg)]">
      <Image unoptimized fill src={content.cover} alt={content.coverAlt} sizes={sizes}
        referrerPolicy="no-referrer" className="object-cover" />
    </div>
  );
}

export function CmsCards({ entries }: { entries: readonly PublishedEntry[] }) {
  if (!entries.length) return null;
  return (
    <ul className="mt-9 grid gap-x-5 gap-y-4 md:grid-cols-2">
      {entries.map(({ id, section, slug, content }) => (
        <li key={id} className="min-w-0">
          <Link href={pathFor(section, slug)}
            className="group block h-full rounded-[10px] border border-border bg-card p-4 hover:border-input focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring">
            <Cover content={content} sizes="(min-width: 768px) 440px, calc(100vw - 80px)" />
            <div className={content.cover ? "mt-4" : undefined}>
              <span className="text-xs font-medium uppercase tracking-[.07em] text-muted-foreground">{content.label || sectionLabels[section]}</span>
              <h2 className="mt-1 flex items-start justify-between gap-2 text-lg font-semibold tracking-tight [overflow-wrap:anywhere]">
                {content.title}
                <ArrowUpRight aria-hidden="true" className="mt-1 size-4 shrink-0 text-muted-foreground" />
              </h2>
              <p className="mt-2 text-sm leading-6 text-muted-foreground [overflow-wrap:anywhere]">{content.description}</p>
            </div>
          </Link>
        </li>
      ))}
    </ul>
  );
}

export function CmsCollection({ section, entries }: { section: "posts" | "pages"; entries: readonly PublishedEntry[] }) {
  return (
    <SiteFrame>
      <h1 className="port-page-title">{sectionLabels[section]}</h1>
      <p className="mt-5 max-w-xl text-base leading-7 text-muted-foreground">
        {section === "posts" ? "Notes on product design, building tools and the work in between." : "More from AGM Product Design."}
      </p>
      <CmsCards entries={entries} />
      {!entries.length && <p className="mt-8 text-sm leading-6 text-muted-foreground">Nothing has been published here yet.</p>}
    </SiteFrame>
  );
}

export function CmsArticle({
  section, content, previewId,
}: {
  section: Section; content: EntryContent; previewId?: string;
}) {
  const sectionPath = section === "engineering" ? "/design-engineering" : `/${section}`;
  const privateRemoteCover = Boolean(previewId && content.cover.startsWith("https://"));
  return (
    <SiteFrame>
      <Link href={previewId ? `/studio?id=${previewId}` : sectionPath} className={linkClass}>
        <ArrowLeft aria-hidden="true" className="size-4" />
        {previewId ? "Back to editor" : `All ${sectionLabels[section]}`}
      </Link>
      {previewId && <p className="mt-3 rounded-md bg-[var(--port-success-bg)] p-3 text-sm text-[var(--port-success)]">Draft preview · only available in Studio</p>}
      <article className="mt-6">
        <header className="max-w-3xl">
          <p className="font-mono text-xs uppercase tracking-[.07em] text-muted-foreground [overflow-wrap:anywhere]">{content.label || sectionLabels[section]}</p>
          <h1 className="mt-3 port-page-title">{content.title}</h1>
          {content.description && <p className="mt-5 text-lg leading-7 text-foreground [overflow-wrap:anywhere]">{content.description}</p>}
        </header>
        {privateRemoteCover ? (
          <p className="mt-9 rounded-md border border-border bg-[var(--port-success-bg)] p-4 text-sm text-[var(--port-success)]">
            External cover hidden in private preview. It loads on the public page after publishing.
          </p>
        ) : content.cover && <div className="mt-9"><Cover content={content} sizes="(min-width: 768px) 916px, calc(100vw - 48px)" /></div>}
        <div className="mt-9 max-w-prose space-y-5 text-base leading-7 text-foreground [overflow-wrap:anywhere]">
          {articleBlocks(content.body).map((block, index) => {
            if (block.kind === "heading") return <h2 key={index} className="pt-4 port-section-title">{block.text}</h2>;
            if (block.kind === "list") return <ul key={index} className="list-disc space-y-2 ps-6">{block.items.map((item, i) => <li key={i}>{item}</li>)}</ul>;
            return <p key={index} className="whitespace-pre-line">{block.text}</p>;
          })}
        </div>
      </article>
    </SiteFrame>
  );
}
