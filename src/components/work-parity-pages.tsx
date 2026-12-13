import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight } from "lucide-react";

import { CaseEvidence } from "@/components/case-evidence";
import { CaseStudyMedia } from "@/components/case-study-media";
import { inspectableCaseVisual } from "@/components/case-study-media-selection";
import { SiteFrame } from "@/components/site-pages";
import { designEngineeringEntries, workEntries, type WorkStory } from "@/data/work-parity";

const gridClass = "grid grid-cols-1 gap-x-5 gap-y-9 md:grid-cols-2";
const linkAffordance = "focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring";

function WorkCard({ entry, heading: Heading = "h2" }: { entry: WorkStory; heading?: "h2" | "h3" }) {
  return (
    <Link href={entry.path} className={`group block min-w-0 rounded-[12px] ${linkAffordance}`}>
      <div className="relative aspect-[1.65] overflow-hidden rounded-[12px] border border-border bg-[var(--port-media)]">
        <Image
          src={entry.image}
          alt=""
          fill
          unoptimized={entry.image.endsWith(".gif")}
          sizes="(min-width: 972px) 448px, (min-width: 768px) 46vw, calc(100vw - 48px)"
          className="object-cover port-card-image"
        />
      </div>
      <div className="mt-3 flex items-start justify-between gap-4">
        <Heading className="min-w-0 port-card-title">
          {entry.title}
        </Heading>
        <ArrowUpRight aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
      </div>
      <p className="mt-1.5 text-sm leading-6 text-muted-foreground">{entry.description}</p>
      <p className="mt-2 text-xs font-medium text-muted-foreground">{entry.client || entry.tag}</p>
    </Link>
  );
}

export function WorkListing({
  title,
  intro,
  entries,
  children,
}: {
  title: string;
  intro: string;
  entries: readonly WorkStory[];
  children?: React.ReactNode;
}) {
  return (
    <SiteFrame>
      <section>
        <h1 className="port-page-title">
          {title}
        </h1>
        <p className="mt-4 max-w-2xl text-base leading-7 text-muted-foreground md:text-lg">{intro}</p>
        <div className={`mt-9 ${gridClass}`}>
          {entries.map((entry) => <WorkCard key={entry.slug} entry={entry} />)}
        </div>
      </section>
      {children}
    </SiteFrame>
  );
}

export function WorkArticle({ entry }: { entry: WorkStory }) {
  const relatedPool = designEngineeringEntries.some((story) => story.slug === entry.slug)
    ? designEngineeringEntries
    : workEntries;
  const related = relatedPool.filter((story) => story.slug !== entry.slug).slice(0, 4);

  return (
    <SiteFrame>
      <Link
        href="/work"
        className={`inline-flex min-h-11 items-center gap-2 rounded-sm text-sm font-medium text-muted-foreground hover:text-foreground ${linkAffordance}`}
      >
        <ArrowLeft aria-hidden="true" className="size-4" /> All work
      </Link>
      <article className="mt-4">
        <div>
          <p className="text-sm font-medium text-muted-foreground">{entry.client || entry.tag}</p>
          <h1 className="mt-3 max-w-4xl port-page-title">
            {entry.title}
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-7 text-muted-foreground md:text-lg">{entry.description}</p>
          {entry.date && <p className="mt-3 text-sm text-muted-foreground">{entry.date}</p>}
        </div>
        <CaseEvidence slug={entry.slug} />
        <div className="relative mt-8 aspect-[1.62] overflow-hidden rounded-[12px] border border-border bg-[var(--port-media)]">
          <Image
            src={entry.image}
            alt={entry.title}
            fill
            priority
            unoptimized={entry.image.endsWith(".gif")}
            sizes="(min-width: 972px) 916px, calc(100vw - 48px)"
            className="object-contain"
          />
        </div>
        <section className="mt-8 max-w-[68ch]" aria-labelledby="project-details">
          <h2 id="project-details" className="port-section-title">Project details</h2>
          <div className="mt-4 space-y-4 wrap-anywhere text-base leading-7 text-foreground">
            {entry.paragraphs.map((paragraph, index) => <p key={index}>{paragraph}</p>)}
          </div>
        </section>
        {entry.links.length > 0 && (
          <div className="mt-6 flex flex-wrap gap-2">
            {entry.links.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className={`inline-flex min-h-11 items-center gap-2 rounded-lg border border-border bg-card px-4 text-sm font-medium hover:bg-[var(--port-media)] ${linkAffordance}`}
              >
                {link.label} <ArrowUpRight aria-hidden="true" className="size-4" />
              </a>
            ))}
          </div>
        )}
        {entry.gallery.length > 1 && (
          <div className={`mt-10 ${gridClass}`}>
            {entry.gallery.filter((image) => image !== entry.image).map((image, index) => {
              const visual = inspectableCaseVisual(entry.slug, image);
              if (visual) return <CaseStudyMedia key={`${image}-${index}`} src={image} visual={visual}
                sizes="(min-width: 972px) 448px, (min-width: 768px) 46vw, calc(100vw - 48px)" />;
              return <div key={`${image}-${index}`} className="relative aspect-[1.45] overflow-hidden rounded-[12px] bg-[var(--port-media)]">
                <Image
                  src={image}
                  alt=""
                  fill
                  unoptimized={image.endsWith(".gif")}
                  sizes="(min-width: 972px) 448px, (min-width: 768px) 46vw, calc(100vw - 48px)"
                  className="object-contain"
                />
              </div>;
            })}
          </div>
        )}
      </article>
      <section className="mt-16" aria-labelledby="related-work">
        <h2 id="related-work" className="mb-5 port-section-title">Discover more</h2>
        <div className={gridClass}>
          {related.map((story) => <WorkCard key={story.slug} entry={story} heading="h3" />)}
        </div>
      </section>
    </SiteFrame>
  );
}
