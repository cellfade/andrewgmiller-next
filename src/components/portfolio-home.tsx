import { ArrowRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import { HeroMotionHeading } from "@/components/hero-motion-heading";
import { PortfolioFooter } from "@/components/portfolio-footer";
import { PortfolioHeader } from "@/components/portfolio-header";
import { ToolList } from "@/components/tool-list";
import { featuredTools } from "@/data/portfolio-tools";
import { cn } from "@/lib/utils";
import heroMotion from "./portfolio-hero-motion.module.css";

const asset = (name: string) => `/source-assets/${name}`;
const avatar = asset("fEzXikR9kLZplzAUZ1aSe0gILnI.jpg");

const projects = [
  {
    slug: "my-ui-showcase",
    title: "My UI Showcase",
    client: "Porch, RingCentral and others",
    tag: "UX/UI",
    image: "OAXddahYAKVHnQkMvWTW2sQqXaU.png",
  },
  {
    slug: "creating-an-ai-chabot-ehr-platform",
    title: "Creating an AI Chatbot EHR Platform",
    client: "CareGiver360",
    tag: "Product Design",
    image: "tKHB7lacq6UOu5yGsnhTJzrapQ.png",
  },
  {
    slug: "4x-conversion-saas-unified-consumer-funnel",
    title: "4X Conversion - SaaS Unified Consumer Funnel",
    client: "Porch, Inc",
    tag: "Product Design",
    image: "GqFiCcK2RbYxQuKGdWs5isVYz70.png",
  },
  {
    slug: "project-76-zero-to-one-with-defi-and-tangible-goods-creation",
    title: "Project 76 - Zero to one with Defi and Tangible Goods creation",
    client: "76 Industries",
    tag: "Web Design",
    image: "RvGlimIRSzKtKN59eeXhtUXoI.png",
  },
  {
    slug: "zero-to-one-web3-music-marketplace-and-streaming",
    title: "Zero-to-One: Web3 Music Marketplace and Streaming",
    client: "Music LFG",
    tag: "Product Design",
    image: "z5yQX0aZ1sDbYMm1K4ImEZUOlc.jpeg",
  },
  {
    slug: "ecobee-reimagined-with-simplicity",
    title: "EcoBee - Reimagined with Simplicity",
    client: "Case Study",
    tag: "Product Design",
    image: "JCePZA8JCpkpMhd6nNtJnlvAVIA.png",
  },
];

const resources = [
  {
    slug: "animated-led-board-framer-component",
    title: "Animated LED Board Framer Component",
    description:
      "A retro-inspired LED display for Framer with adjustable grid size, glowing motion, and marquee text.",
    image: "animated-led-board-poster.webp",
  },
  {
    slug: "glowing-badge-framer-component",
    title: "Glowing Badge Framer Component",
    description:
      "My first submitted and approved component for the Framer Marketplace.",
    image: "YXahEJ0GqbK3vpG5WGHNF5oSC1M.jpeg",
  },
  {
    slug: "gaia-product-concepts-ai-community",
    title: "Gaia Product Concepts: AI/Community",
    description:
      "Three product concepts scoped for quick MVP delivery and grounded in user needs.",
    image: "Xhr9bOc3fwRgt3LBuN9BZaTKh6U.png",
  },
  {
    slug: "visual-ai-workflow-perplexity-advertisment-style",
    title: "Visual AI workflow: Recreating a Perplexity ad",
    description:
      "In this exploration, I lean into the world of generative AI and cinematic rendering using a range of tools to re-create a famous ad.",
    image: "nLJszxppNPYirXsYOuatlyWFU.png",
  },
];

export function PortfolioHome() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <PortfolioHeader />
      <main id="main-content" tabIndex={-1} className="mx-auto w-full max-w-[972px] px-6 pb-20 pt-14 md:px-7 md:pt-24">
        <Hero />
        <WorkSection
          className="mt-14 md:mt-16"
          title="Projects and Design Work"
          items={projects}
          buttonText="See All Projects"
          mobileLimit={3}
        />
        <WorkSection
          className="mt-14 md:mt-16"
          title="Resources and Extras"
          items={resources}
          buttonText="See All Resources"
          resource
          mobileLimit={3}
        />
        <TechStack />
        <About />
      </main>
      <PortfolioFooter />
    </div>
  );
}

function Hero() {
  return (
    <section className="grid items-center gap-9 lg:grid-cols-[minmax(0,1fr)_420px] lg:gap-14">
      <div className="order-1 min-w-0">
        <AvailabilityPill />
        <HeroMotionHeading />
        <p className="mt-2 max-w-[510px] text-[15px] font-medium leading-6 text-foreground md:text-[16px]">
          AI-native Product Designer and Web Developer specializing in
          zero-to-one product design and brand strategy.
        </p>
        <p className="mt-5 max-w-[510px] text-[15px] font-medium leading-6 text-foreground md:text-[16px]">
          Need a design partner? Drop me a line and let&apos;s chat!
        </p>
        <div className="mt-6 flex flex-wrap items-center gap-3">
          <Link
            href="/work"
            className="inline-flex min-h-12 items-center justify-center rounded-[10px] border border-primary bg-primary px-4 text-base font-medium text-primary-foreground shadow-[0_1px_4px_rgba(1,3,5,0.14),0_3px_9px_rgba(51,47,47,0.18)] transition-colors hover:bg-[var(--primary-hover)]"
          >
            Explore work <ArrowRight aria-hidden="true" className="ml-2 size-4" />
          </Link>
          <Link
            href="/contact"
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-[10px] border border-border bg-card px-4 text-base font-medium text-foreground shadow-[0_1px_2px_rgba(10,9,9,0.04)] transition-colors hover:bg-muted"
          >
            Get in touch
          </Link>
        </div>
      </div>
      <div className={`order-2 mx-auto w-full ${heroMotion.collageFrame}`}>
        <HeroCollage />
      </div>
    </section>
  );
}

function AvailabilityPill() {
  return (
    <div className="inline-flex h-9 items-center gap-2 rounded-full border border-input bg-card px-4 text-[15px] font-medium text-foreground shadow-[0_1px_2px_rgba(10,9,9,0.04)]">
      <span className="relative flex size-3 items-center justify-center">
        <span className="absolute size-3 rounded-full bg-[#01ff94]/30" />
        <span className="relative size-1.5 rounded-full bg-[#01ff94] shadow-[0_0_10px_rgba(1,255,148,0.65)]" />
      </span>
      Open to new opportunities
    </div>
  );
}

function HeroCollage() {
  return (
    <div className="relative h-full w-full">
      <Image
        aria-hidden="true"
        src={asset("oFNWEi4T5pBWijpUx3fH0Vy2b2c.png")}
        alt=""
        fill
        sizes="(min-width: 810px) 327px, (min-width: 360px) 312px, calc(100vw - 48px)"
        className="object-contain opacity-80"
      />
      <div
        className={`absolute rounded-[10px] shadow-[0_18px_50px_rgba(30,30,40,0.12)] ${heroMotion.collageCard} ${heroMotion.collageTop}`}
      >
        <Link href="/projects/project-76-zero-to-one-with-defi-and-tangible-goods-creation" prefetch={false} aria-label="View Project 76" className={`port-focus ${heroMotion.previewLink}`}>
          <Image
            src={asset("lfyU6DrbEygAreMvCUcLFWl48.png")}
            alt="Project 76 interface"
            fill
            sizes="182px"
            className="object-cover object-top"
          />
        </Link>
      </div>
      <div
        className={`absolute rounded-[18px] shadow-[0_18px_40px_rgba(10,9,9,0.14)] ${heroMotion.collageCard} ${heroMotion.collageLeft}`}
      >
        <Link href="/projects/ecobee-reimagined-with-simplicity" prefetch={false} aria-label="View EcoBee" className={`port-focus ${heroMotion.previewLink}`}>
          <Image
            src={asset("z6keYG71dAJD3NxiSPna5YsbnQ.png")}
            alt="EcoBee mobile interface"
            fill
            sizes="(min-width: 810px) 440px, (min-width: 360px) 377px, 330px"
            className="object-cover object-center"
          />
        </Link>
      </div>
      <div
        className={`absolute rounded-[10px] bg-card shadow-[0_18px_50px_rgba(30,30,40,0.12)] ${heroMotion.collageCard} ${heroMotion.collageRight}`}
      >
        <Link href="/projects/creating-an-ai-chabot-ehr-platform" prefetch={false} aria-label="View CareGiver360" className={`port-focus ${heroMotion.previewLink}`}>
          <Image
            src={asset("MArfhJHtfdcq6JSSeNAOMy6IaQ.png")}
            alt="CareGiver360 interface"
            fill
            sizes="189px"
            className="object-cover"
          />
        </Link>
      </div>
    </div>
  );
}

type WorkItem = {
  slug: string;
  title: string;
  client?: string;
  description?: string;
  tag?: string;
  image: string;
};

function WorkSection({
  title,
  items,
  buttonText,
  resource = false,
  mobileLimit,
  className,
}: {
  title: string;
  items: WorkItem[];
  buttonText: string;
  resource?: boolean;
  mobileLimit?: number;
  className?: string;
}) {
  return (
    <section className={className}>
      <h2 className="port-section-title">
        {title}
      </h2>
      <div className="mt-5 grid gap-x-5 gap-y-9 md:grid-cols-2 md:gap-y-10">
        {items.map((item, index) => (
          <PortfolioCard
            key={item.slug}
            item={item}
            resource={resource}
            className={
              mobileLimit && index >= mobileLimit ? "hidden md:block" : ""
            }
          />
        ))}
      </div>
      <Link
        href={resource ? "/resources" : "/projects"}
        className="mt-8 inline-flex h-11 w-full items-center justify-center rounded-[8px] bg-muted text-[13px] font-semibold text-foreground transition-colors hover:bg-accent"
      >
        {buttonText}
      </Link>
    </section>
  );
}

function PortfolioCard({
  item,
  resource,
  className,
}: {
  item: WorkItem;
  resource?: boolean;
  className?: string;
}) {
  return (
    <article className={cn("group min-w-0", className)}>
      <Link
        href={`/${resource ? "resources" : "projects"}/${item.slug}`}
        className="port-focus block rounded-[10px]"
      >
        <div className="relative aspect-[1.8] overflow-hidden rounded-[10px] bg-muted">
          <Image
            src={asset(item.image)}
            alt=""
            fill
            sizes="(min-width: 768px) 448px, calc(100vw - 48px)"
            className="object-cover port-card-image"
            unoptimized={item.image.endsWith(".gif")}
          />
        </div>
        <div className="mt-3">
          <div className="flex flex-wrap items-start justify-between gap-x-3 gap-y-1.5">
            <h3 className="min-w-0 flex-[1_1_12rem] port-card-title">{item.title}</h3>
            {item.tag && (
              <span className="mt-0.5 max-w-full wrap-anywhere rounded-full border border-border px-2 py-0.5 text-xs font-medium leading-4 text-muted-foreground">
                {item.tag}
              </span>
            )}
          </div>
          <p className="mt-1 max-w-[48ch] port-card-meta">
            {resource ? item.description : item.client}
          </p>
        </div>
      </Link>
    </article>
  );
}

function TechStack() {
  return (
    <section className="mt-14 rounded-[2px] border border-border bg-card p-5 md:mt-16 md:p-6">
      <h2 className="port-section-title">
        Tech Stack
      </h2>
      <p className="mt-1 text-[13px] leading-5 text-muted-foreground">
        Software and resources I use regularly.
      </p>
      <ToolList items={featuredTools} className="mt-4 sm:grid-cols-2 md:grid-cols-3" />
      <Link
        href="/stack"
        className="mt-7 inline-flex h-11 w-full items-center justify-center rounded-[8px] bg-muted text-[13px] font-semibold text-foreground transition-colors hover:bg-accent"
      >
        See All Tools
      </Link>
    </section>
  );
}

function About() {
  return (
    <section className="mt-10 rounded-[2px] border border-border bg-card p-5 md:p-6">
      <h2 className="port-section-title">
        About Me
      </h2>
      <div className="mt-5 flex items-center gap-3">
        <Image
          src={avatar}
          alt="Andrew G Miller"
          width={34}
          height={34}
          className="rounded-full"
        />
        <div>
          <div className="text-[13px] font-semibold leading-4 text-foreground">
            Andrew G Miller
          </div>
          <div className="text-[12px] leading-4 text-muted-foreground">
            Product Designer
          </div>
        </div>
      </div>
      <p className="mt-5 max-w-[820px] text-[14px] leading-6 text-foreground md:text-[16px] md:leading-7">
        I&apos;m a full-stack product designer with 10+ years of experience
        building thoughtful, scalable tools across fintech, healthcare and B2B
        SaaS. I design from the ground up-aligning UX, brand and front-end to
        turn complex systems into clear, usable products.
      </p>
      <Link
        href="/about"
        className="mt-6 inline-flex h-11 w-full items-center justify-center rounded-[8px] bg-muted text-[13px] font-semibold text-foreground transition-colors hover:bg-accent"
      >
        Learn More
      </Link>
    </section>
  );
}
