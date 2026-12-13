import { ArrowLeft, Mail, Network } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import { AnimatedResourceLink, CaseEvidence } from "@/components/case-evidence";
import { CaseStudyMedia } from "@/components/case-study-media";
import { inspectableCaseVisual } from "@/components/case-study-media-selection";
import { PortfolioFooter } from "@/components/portfolio-footer";
import { PortfolioHeader } from "@/components/portfolio-header";
import { siteData, type WorkEntry } from "@/data/site-data";

const portrait = "/source-assets/fEzXikR9kLZplzAUZ1aSe0gILnI.jpg";

export function SiteFrame({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <PortfolioHeader />
      <main id="main-content" tabIndex={-1} className="mx-auto w-full max-w-[972px] px-6 pb-20 pt-14 md:px-7 md:pt-20">
        {children}
      </main>
      <PortfolioFooter />
    </div>
  );
}

export function ListingPage({
  title,
  intro,
  items,
  type,
  children,
}: {
  title: string;
  intro: string;
  items: readonly WorkEntry[];
  type: "projects" | "resources";
  children?: React.ReactNode;
}) {
  return (
    <SiteFrame>
      <PageHero title={title} intro={intro} />
      {children}
      <div className="mt-9 grid gap-x-5 gap-y-10 md:grid-cols-2">
        {items.map((item) => (
          <WorkCard key={`${type}-${item.slug}`} item={item} href={`/${type}/${item.slug}`} />
        ))}
      </div>
    </SiteFrame>
  );
}

export function StackPage() {
  return (
    <SiteFrame>
      <PageHero title="Stack" intro="Tools I use & love that you should check out." />
      <section className="mt-9 rounded-[2px] border border-border bg-card p-5 md:p-6">
        <div className="grid gap-x-8 gap-y-6 md:grid-cols-3">
          {siteData.tools.map((tool) => (
            <div
              key={tool.name}
              className="grid grid-cols-[38px_1fr] items-center gap-3 rounded-[8px] p-1 transition hover:bg-muted"
            >
              <span className="relative flex size-9 overflow-hidden rounded-[8px] bg-muted">
                <Image src={tool.icon} alt="" fill sizes="36px" className="object-cover" />
              </span>
              <span>
                <span className="block text-[14px] font-semibold leading-5">{tool.name}</span>
                <span className="block text-[13px] leading-5 text-muted-foreground">{tool.label}</span>
              </span>
            </div>
          ))}
        </div>
      </section>
    </SiteFrame>
  );
}

export function AboutPage() {
  const page = siteData.pages["/about"];
  return (
    <SiteFrame>
      <section className="grid gap-9 md:grid-cols-[1fr_360px] md:items-start md:gap-16">
        <div>
          <AvailabilityPill />
          <h1 className="mt-5 port-page-title">
            About Andrew
          </h1>
          <p className="mt-6 max-w-[560px] text-[18px] font-medium leading-7 text-foreground">
            {page.paragraphs[0]}
          </p>
          <div className="mt-9 space-y-5 text-[15px] leading-7 text-foreground md:text-[16px]">
            {page.paragraphs.slice(2, 9).map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
        </div>
        <div className="rounded-[12px] border border-border bg-card p-4">
          <div className="relative aspect-[4/3] overflow-hidden rounded-[10px] bg-muted">
            <Image
              src={page.images[0] || portrait}
              alt="Andrew Miller"
              fill
              sizes="360px"
              className="object-cover"
            />
          </div>
          <div className="mt-4 flex items-center gap-3">
            <Image src={portrait} alt="" width={36} height={36} className="rounded-full" />
            <div>
              <p className="text-[13px] font-semibold">Andrew G Miller</p>
              <p className="text-[12px] text-muted-foreground">Product Designer</p>
            </div>
          </div>
        </div>
      </section>
    </SiteFrame>
  );
}

export function ContactPage({ children }: { children: React.ReactNode }) {
  const page = siteData.pages["/contact"];
  return (
    <SiteFrame>
      <section className="grid gap-8 md:grid-cols-[1fr_380px] md:items-start md:gap-14">
        <div>
          <h1 className="port-page-title">
            Contact
          </h1>
          <p className="mt-6 max-w-[520px] text-[18px] font-medium leading-7">
            {page.paragraphs[0]}
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a
              href="mailto:hello@andrewgmiller.com"
              className="inline-flex h-11 items-center gap-2 rounded-[9px] border border-primary bg-primary px-5 text-[13px] font-medium text-primary-foreground transition hover:bg-[var(--primary-hover)]"
            >
              <Mail className="size-4" />
              Send an email
            </a>
            <a
              href="https://www.linkedin.com/in/andrew-miller-288b5059/"
              className="inline-flex h-11 items-center gap-2 rounded-[9px] bg-muted px-5 text-[13px] font-medium transition hover:bg-accent"
            >
              <Network className="size-4" />
              LinkedIn
            </a>
          </div>
        </div>
        {children}
      </section>
    </SiteFrame>
  );
}

export function DetailPage({ entry, type }: { entry: WorkEntry; type: "projects" | "resources" }) {
  const related = (type === "projects" ? siteData.projects : siteData.resourceIndex).filter(
    (item) => item.slug !== entry.slug,
  ).slice(0, 4);

  return (
    <SiteFrame>
      <Link
        href={`/${type}`}
        className="port-focus inline-flex min-h-11 items-center gap-2 rounded-md text-sm font-medium text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft aria-hidden="true" className="size-4" />
        {type === "projects" ? "More Projects" : "More Resources"}
      </Link>
      <article className="mt-7">
        <div className="grid grid-cols-1 gap-7 md:grid-cols-[minmax(0,1fr)_270px] md:gap-10">
          <div>
            <p className="text-[13px] font-medium uppercase tracking-[0.08em] text-muted-foreground">
              {entry.tag}
            </p>
            <h1 className="mt-3 max-w-[760px] port-page-title">
              {entry.title}
            </h1>
            <p className="mt-5 max-w-[680px] text-[17px] font-medium leading-7 text-foreground">
              {entry.description}
            </p>
          </div>
          <div className="rounded-[2px] border border-border bg-card p-4 text-[13px] leading-5">
            <div className="text-muted-foreground">Client / Context</div>
            <div className="mt-1 font-semibold">{entry.client || "AGM Product Design"}</div>
            <div className="mt-4 text-muted-foreground">Discipline</div>
            <div className="mt-1 font-semibold">{entry.tag}</div>
          </div>
        </div>

        <CaseEvidence slug={entry.slug} />
        <div className="relative mt-9 aspect-[1.78] overflow-hidden rounded-[12px] bg-muted">
          <Image
            src={entry.image}
            alt={entry.title}
            fill
            priority
            sizes="(min-width: 768px) 916px, calc(100vw - 48px)"
            className="object-cover"
            unoptimized={entry.image.endsWith(".gif")}
          />
        </div>

        <AnimatedResourceLink slug={entry.slug} />
        <section className="mt-10 max-w-[68ch]" aria-labelledby="article-details">
          <h2 id="article-details" className="port-section-title">{type === "projects" ? "Project details" : "About this resource"}</h2>
          <div className="mt-5 min-w-0 space-y-5 wrap-anywhere text-base leading-7 text-foreground">
            {entry.paragraphs.slice(0, 26).map((paragraph, index) => <p key={index}>{paragraph}</p>)}
          </div>
        </section>

        {entry.gallery.length > 1 && (
          <section className="mt-12 grid gap-5 md:grid-cols-2" aria-label="Additional visuals">
            {entry.gallery.slice(1, 9).map((image, index) => {
              const visual = type === "projects" ? inspectableCaseVisual(entry.slug, image) : undefined;
              if (visual) return <CaseStudyMedia key={`${image}-${index}`} src={image} visual={visual}
                sizes="(min-width: 768px) 448px, calc(100vw - 48px)" />;
              return <div
                key={`${image}-${index}`}
                className="relative aspect-[1.45] overflow-hidden rounded-[12px] bg-muted"
              >
                <Image
                  src={image}
                  alt=""
                  fill
                  sizes="(min-width: 768px) 448px, calc(100vw - 48px)"
                  className="object-cover"
                  unoptimized={image.endsWith(".gif")}
                />
              </div>;
            })}
          </section>
        )}
      </article>

      <section className="mt-16">
        <h2 className="port-section-title">Discover more</h2>
        <div className="mt-5 grid gap-5 md:grid-cols-2">
          {related.map((item) => (
            <WorkCard key={item.slug} item={item} href={`/${type}/${item.slug}`} />
          ))}
        </div>
      </section>
    </SiteFrame>
  );
}

function PageHero({ title, intro }: { title: string; intro: string }) {

  return (
    <section>
      <h1 className="port-page-title">{title}</h1>
      <p className="mt-5 max-w-[610px] text-[17px] font-medium leading-7 text-foreground">{intro}</p>
    </section>
  );
}

function WorkCard({ item, href }: { item: WorkEntry; href: string }) {

  return (
    <article className="group min-w-0">
      <Link href={href} className="port-focus block rounded-[10px]">
        <div className="relative aspect-[1.79] overflow-hidden rounded-[10px] bg-muted">
          <Image
            src={item.image}
            alt=""
            fill
            sizes="(min-width: 768px) 448px, calc(100vw - 48px)"
            className="object-cover port-card-image"
            unoptimized={item.image.endsWith(".gif")}
          />
        </div>
        <div className="mt-3 flex flex-wrap items-start justify-between gap-x-3 gap-y-1.5">
          <div className="min-w-0 flex-[1_1_12rem]">
            <h3 className="port-card-title">{item.title}</h3>
            <p className="mt-1 max-w-[48ch] port-card-meta">{item.client}</p>
          </div>
          <span className="mt-0.5 max-w-full wrap-anywhere rounded-full border border-border px-2 py-0.5 text-xs font-medium leading-4 text-muted-foreground">
            {item.tag}
          </span>
        </div>
      </Link>
    </article>
  );
}

function AvailabilityPill() {
  return (
    <div className="inline-flex h-7 items-center gap-2 rounded-full border border-border bg-card px-3 text-[13px] font-medium text-foreground shadow-[0_1px_2px_rgba(10,9,9,0.04)]">
      <span className="relative flex size-3 items-center justify-center">
        <span className="absolute size-3 rounded-full bg-[#01ff94]/30" />
        <span className="relative size-1.5 rounded-full bg-[#01ff94] shadow-[0_0_10px_rgba(1,255,148,0.65)]" />
      </span>
      Open to new opportunities
    </div>
  );
}
