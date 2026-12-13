import Image from "next/image";
import { ArrowUpRight } from "lucide-react";

import { CaseStudyMedia } from "@/components/case-study-media";
import { inspectableCaseVisual } from "@/components/case-study-media-selection";
import manifest from "@/data/framer-media.json";

type SourceImage = { width: number; height: number; alt?: string; caption?: string };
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
  return (
    <section className="mt-12" aria-label="Project imagery">
      <div className="grid gap-5">
        {sources.map((src, index) => {
          const name = src.slice(localSource.length);
          const original = media[name];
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
                alt={original?.alt || ""}
                width={intrinsic.width}
                height={intrinsic.height}
                sizes={sizes}
                unoptimized={src.endsWith(".gif") && !motion}
                className="block h-auto w-full rounded-[12px]"
                data-framer-evidence
              />
              {(motion || original?.caption) && (
                <figcaption className="mt-1 flex flex-wrap items-center gap-x-3 text-sm text-muted-foreground">
                  {original?.caption && <span>{original.caption}</span>}
                  {motion && (
                    <a href={`${localSource}recordings/${stem}.mp4`} target="_blank" rel="noopener"
                      aria-label={original?.caption ? `Watch ${original.caption} (opens in a new tab)` : `Open project recording ${index + 1} in a new tab`}
                      className="port-focus inline-flex min-h-11 items-center gap-2 rounded-sm font-medium text-foreground underline underline-offset-4">
                      Watch recording <ArrowUpRight aria-hidden="true" className="size-4" />
                    </a>
                  )}
                </figcaption>
              )}
            </figure>
          );
        })}
      </div>
    </section>
  );
}
