import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

import { CaseStudyMedia } from "@/components/case-study-media";
import { inspectableCaseVisual } from "@/components/case-study-media-selection";
import { caseMediaEditorial, type EditorialMedia } from "@/data/case-media-editorial";
import manifest from "@/data/framer-media.json";
import showcase from "@/data/showcase-imagery.json";

type SourceImage = { width: number; height: number; alt?: string; caption?: string };
export const showcaseSlug = showcase.slug;
export const showcaseIntro = showcase.intro;
const showcaseDescriptions: Readonly<Partial<Record<string, EditorialMedia>>> = showcase.media;
const sizes = "(min-width: 972px) 916px, (min-width: 768px) calc(100vw - 56px), calc(100vw - 48px)";
const media = manifest.media as Readonly<Record<string, SourceImage | undefined>>;
const galleries = manifest.galleries as Readonly<Record<string, readonly string[] | undefined>>;
const legacy: Readonly<Record<string, readonly number[] | undefined>> = manifest.legacy;
const localSource = "/source-assets/";

export function FramerCaseImagery({
  slug, banner, legacyImages,
}: {
  slug: string;
  banner: string;
  legacyImages: readonly string[];
}) {
  // This allowlist was captured from the published article body, not its
  // related-work strip, metadata image or duplicated breakpoint markup.
  const published = galleries[slug];
  const sources = published
    ? published.map((name) => `${localSource}${name}`)
    : [...new Set(legacyImages)].filter((image) => image !== banner);
  if (!sources.length) return null;
  const editorialMedia = slug === showcaseSlug ? showcaseDescriptions : caseMediaEditorial[slug];
  const figures = sources.map((src, index) => {
    const name = src.slice(localSource.length);
    const original = media[name];
    const description = editorialMedia?.[name];
    const caption = description?.caption ?? original?.caption;
    const dimensions = legacy[name];
    const intrinsic = original ?? (dimensions ? { width: dimensions[0], height: dimensions[1] } : null);
    const visual = inspectableCaseVisual(slug, src);
    if (visual) return <CaseStudyMedia key={src} src={src} visual={visual} sizes={sizes} />;
    if (!intrinsic) return null;
    const motion = published && name.endsWith(".gif");
    const stem = name.slice(0, -4);
    return (
      <figure key={src} className="mx-auto w-full min-w-0"
        style={{ maxWidth: intrinsic.height > intrinsic.width ? `${Math.min(620, intrinsic.width)}px` : undefined }}>
        <Image
          src={motion ? `${localSource}recordings/${stem}.webp` : src}
          alt={description?.alt ?? original?.alt ?? ""}
          width={intrinsic.width}
          height={intrinsic.height}
          sizes={sizes}
          unoptimized={src.endsWith(".gif") && !motion}
          className="block h-auto w-full rounded-[12px]"
          data-framer-evidence
        />
        {(motion || caption) && (
          <figcaption className="mt-1 flex flex-wrap items-center gap-x-3 text-sm text-muted-foreground">
            {caption && <span>{caption}</span>}
            {motion && (
              <a href={`${localSource}recordings/${stem}.mp4`} target="_blank" rel="noopener"
                aria-label={description?.recording || caption
                  ? `Watch ${description?.recording ?? caption} (opens in a new tab)`
                  : `Open project recording ${index + 1} in a new tab`}
                className="port-focus inline-flex min-h-11 scroll-mt-24 items-center gap-2 rounded-sm font-medium text-foreground underline underline-offset-4">
                {description?.recording ? `Watch ${description.recording}` : "Watch recording"} <ArrowUpRight aria-hidden="true" className="size-4" />
              </a>
            )}
          </figcaption>
        )}
      </figure>
    );
  });
  // Restore the headings that surrounded these exact figures in the source
  // article. The flat manifest remains the single inventoried media sequence.
  const groups = slug === showcaseSlug
    ? showcase.groups.map(({ startsAt, ...group }) => ({ ...group, start: sources.indexOf(`${localSource}${startsAt}`) }))
    : [];
  const grouped = groups.length > 0 && groups[0].start === 0 &&
    groups.every(({ start }, index) => index === 0 || start > groups[index - 1].start);
  return (
    <section className="mt-12" aria-label="Project imagery">
      {grouped ? (
        <>
          <h2 className="port-section-title">Project imagery</h2>
          <nav aria-label="Jump to showcase section" className="mt-3">
            <ul role="list" className="flex flex-wrap gap-x-4">
              {groups.map(({ id, heading }) => id && heading && (
                <li key={id}>
                  <a href={`#showcase-${id}`} className="port-focus inline-flex min-h-11 scroll-mt-24 items-center rounded-sm text-sm font-medium underline underline-offset-4">{heading}</a>
                </li>
              ))}
            </ul>
          </nav>
          <div className="mt-5 space-y-12">
            {groups.map(({ id, heading, description, start }, index) => {
              const items = figures.slice(start, groups[index + 1]?.start ?? figures.length);
              if (!id || !heading) return <div key={start} className="grid gap-5">{items}</div>;
              return (
                <section key={id} aria-labelledby={`showcase-${id}`}>
                  <div className="mb-4">
                    <h3 id={`showcase-${id}`} tabIndex={-1} className="port-card-title scroll-mt-24">{heading}</h3>
                    <p className="mt-2 max-w-[65ch] text-sm leading-6 text-muted-foreground">{description}</p>
                    {id === "ringcentral" && (
                      <Link href="/work/ivr-orchestrator-ivr-o"
                        className="port-focus inline-flex min-h-11 scroll-mt-24 items-center rounded-sm text-sm font-medium underline underline-offset-4">
                        Read the IVR Orchestrator case study
                      </Link>
                    )}
                  </div>
                  <div className="grid gap-5">{items}</div>
                </section>
              );
            })}
          </div>
        </>
      ) : <div className="grid gap-5">{figures}</div>}
    </section>
  );
}
