"use client";

import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import {
  AtSign,
  Code2,
  ExternalLink,
  Mail,
  Menu,
  Network,
  Sparkle,
  X,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import { portfolioNavigation } from "@/data/navigation";
import { cn } from "@/lib/utils";

const asset = (name: string) => `/source-assets/${name}`;
const avatar = asset("fEzXikR9kLZplzAUZ1aSe0gILnI.jpg");

const projectSlugs: Record<string, string> = {
  "My UI Showcase": "my-ui-showcase",
  "Creating an AI Chatbot EHR Platform":
    "creating-an-ai-chabot-ehr-platform",
  "Project 76 - Zero to one with Defi and Tangible Goods creation":
    "project-76-zero-to-one-with-defi-and-tangible-goods-creation",
  "4X Conversion - SaaS Unified Consumer Funnel":
    "4x-conversion-saas-unified-consumer-funnel",
  "Zero-to-One: Web3 Music Marketplace and Streaming":
    "zero-to-one-web3-music-marketplace-and-streaming",
  "EcoBee - Reimagined with Simplicity": "ecobee-reimagined-with-simplicity",
};

const resourceSlugs: Record<string, string> = {
  "Animated LED Board Framer Component": "animated-led-board-framer-component",
  "Glowing Badge Framer Component": "glowing-badge-framer-component",
  "Gaia Product Concepts: AI/Community": "gaia-product-concepts-ai-community",
  "Visual AI Workflow - Perplexity advertisment style":
    "visual-ai-workflow-perplexity-advertisment-style",
};

const projects = [
  {
    title: "My UI Showcase",
    client: "Porch, RingCentral and others",
    tag: "UX/UI",
    image: "OAXddahYAKVHnQkMvWTW2sQqXaU.png",
  },
  {
    title: "Creating an AI Chatbot EHR Platform",
    client: "CareGiver360",
    tag: "Product Design",
    image: "tKHB7lacq6UOu5yGsnhTJzrapQ.png",
  },
  {
    title: "Project 76 - Zero to one with Defi and Tangible Goods creation",
    client: "76 Industries",
    tag: "Web Design",
    image: "RvGlimIRSzKtKN59eeXhtUXoI.png",
  },
  {
    title: "4X Conversion - SaaS Unified Consumer Funnel",
    client: "Porch, Inc",
    tag: "Product Design",
    image: "GqFiCcK2RbYxQuKGdWs5isVYz70.png",
  },
  {
    title: "Zero-to-One: Web3 Music Marketplace and Streaming",
    client: "Music LFG",
    tag: "Product Design",
    image: "z5yQX0aZ1sDbYMm1K4ImEZUOlc.jpeg",
  },
  {
    title: "EcoBee - Reimagined with Simplicity",
    client: "Case Study",
    tag: "Product Design",
    image: "JCePZA8JCpkpMhd6nNtJnlvAVIA.png",
  },
];

const resources = [
  {
    title: "Animated LED Board Framer Component",
    description:
      "A retro-inspired LED display for Framer with adjustable grid size, glowing motion, and marquee text.",
    tag: "Label",
    image: "IxPxsWllEWHZYPEiAwBwCLPx8.gif",
  },
  {
    title: "Glowing Badge Framer Component",
    description:
      "My first submitted and approved component for the Framer Marketplace.",
    tag: "Label",
    image: "YXahEJ0GqbK3vpG5WGHNF5oSC1M.jpeg",
  },
  {
    title: "Gaia Product Concepts: AI/Community",
    description:
      "Three product concepts scoped for quick MVP delivery and grounded in user needs.",
    tag: "Label",
    image: "Xhr9bOc3fwRgt3LBuN9BZaTKh6U.png",
  },
  {
    title: "Visual AI Workflow - Perplexity advertisment style",
    description:
      "In this exploration, I lean into the world of generative AI and cinematic rendering using a range of tools to re-create a famous ad.",
    tag: "Label",
    image: "nLJszxppNPYirXsYOuatlyWFU.png",
  },
];

const tools = [
  {
    name: "Figma",
    label: "Design Tool",
    icon: "UJQFHax3WT0PCXi9y6uveeW7hVw.png",
  },
  {
    name: "Claude",
    label: "LLM and Coding",
    icon: "gDW4IHpsvnAq6XtaffQOlp0TNk.png",
  },
  {
    name: "Cursor",
    label: "LLM and IDE",
    icon: "ZvJfB470RgfNF6cMDo5IRCJhbE.png",
  },
  {
    name: "Framer",
    label: "Website Builder",
    icon: "9YBxcLrl9OtB45jW68DLYa6mjE.jpg",
  },
  {
    name: "Chat GPT",
    label: "LLM and Coding",
    icon: "2fSH7Y6aXwmYTCy28Z6Znbz90.jpg",
  },
  {
    name: "Vercel v0",
    label: "LLM and Coding",
    icon: "mgVauIVylA8vE4iiteEsyHHWcTw.jpeg",
  },
  {
    name: "Adobe Creative Suite",
    label: "Design Tool Suite",
    icon: "mgVauIVylA8vE4iiteEsyHHWcTw.jpeg",
  },
  {
    name: "FLORA",
    label: "LLM Design Tool",
    icon: "9YBxcLrl9OtB45jW68DLYa6mjE.jpg",
  },
  {
    name: "Sketch",
    label: "Design Tool",
    icon: "za3ZEo15KK7aSToAocyAOpSfo.png",
  },
];

const fadeUp = {
  hidden: { opacity: 0, y: 14 },
  show: { opacity: 1, y: 0 },
};

export function PortfolioHome() {
  return (
    <div className="min-h-screen bg-[#fdfdfc] text-[#161616]">
      <SiteHeader />
      <main className="mx-auto w-full max-w-[972px] px-6 pb-20 pt-14 md:px-7 md:pt-24">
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
      <Footer />
    </div>
  );
}

function SiteHeader() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <header className="sticky top-0 z-20 border-b border-[#eeeeee] bg-[#f5f5f5]/95 backdrop-blur-xl">
      <div className="relative mx-auto flex h-[78px] w-full max-w-[972px] items-center justify-between px-6 md:px-7">
        <Link href="/" className="flex items-center gap-3">
          <Image
            src={avatar}
            alt="Andrew G Miller"
            width={44}
            height={44}
            className="rounded-full"
            priority
          />
          <div className="leading-none">
            <div className="text-[13px] font-semibold tracking-[-0.01em]">
              Andrew G Miller
            </div>
            <div className="mt-1 text-[12px] text-[#7d7f83]">
              Software Designer
            </div>
          </div>
        </Link>
        <div className="flex items-center gap-3">
          <Link
            href="/contact"
            className="hidden h-12 items-center justify-center rounded-[12px] border border-[#161616] bg-[#161616] px-7 text-[18px] font-medium text-[#e8e3e3] shadow-[0_1px_4px_rgba(1,3,5,0.14),0_3px_9px_rgba(51,47,47,0.18)] transition hover:bg-[#262626] md:inline-flex"
          >
            Get in touch!
          </Link>
          <Button
            type="button"
            variant="outline"
            size="icon-lg"
            aria-label={isOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={isOpen}
            onClick={() => setIsOpen((open) => !open)}
            className="h-11 w-11 rounded-[6px] border-[#eeeeee] bg-white text-[#7d7f83] hover:bg-[#f5f5f5]"
          >
            {isOpen ? <X className="size-4" /> : <Menu className="size-4" />}
          </Button>
        </div>
        {isOpen && (
          <nav aria-label="Portfolio navigation" className="absolute right-6 top-[66px] z-30 w-[220px] rounded-[12px] border border-[#eeeeee] bg-white p-2 text-[14px] font-medium text-[#161616] shadow-[0_18px_45px_rgba(10,9,9,0.12)] md:right-7">
            {portfolioNavigation.map(({ label, href }) => (
              <Link
                key={href}
                href={href}
                onClick={() => setIsOpen(false)}
                className="flex min-h-11 items-center rounded-[8px] px-3 py-2 hover:bg-[#f5f5f5] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#161616]"
              >
                {label}
              </Link>
            ))}
          </nav>
        )}
      </div>
    </header>
  );
}

function Hero() {
  const reducedMotion = useReducedMotion();
  return (
    <section className="grid items-center gap-9 md:grid-cols-[1fr_420px] md:gap-14">
      <motion.div
        initial="hidden"
        animate="show"
        variants={fadeUp}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        className="order-1"
      >
        <AvailabilityPill />
        <h1 className="mt-5 max-w-[540px] text-[44px] font-semibold leading-[0.98] tracking-[-0.045em] text-[#0a0909] md:text-[52px]">
          Hi! I&apos;m Andrew.
          <br />I design{" "}
          <span className="inline-flex text-[#737272]">
            <RotatingWord />
          </span>
        </h1>
        <p className="mt-7 max-w-[510px] text-[15px] font-medium leading-6 text-[#161616] md:text-[16px]">
          AI-native Product Designer and Web Developer specializing in
          zero-to-one product design and brand strategy.
        </p>
        <p className="mt-5 max-w-[510px] text-[15px] font-medium leading-6 text-[#161616] md:text-[16px]">
          Need a design partner? Drop me a line and let&apos;s chat!
        </p>
        <div className="mt-6 flex items-center gap-3">
          <a
            href="/contact"
            className="inline-flex h-12 items-center justify-center rounded-[10px] border border-[#161616] bg-[#161616] px-6 text-[18px] font-medium text-[#e8e3e3] shadow-[0_1px_4px_rgba(1,3,5,0.14),0_3px_9px_rgba(51,47,47,0.18)] transition hover:bg-[#262626]"
          >
            Get in touch!
          </a>
          <a
            href="mailto:hello@andrewgmiller.com"
            className="inline-flex h-12 items-center justify-center gap-2 rounded-[10px] border border-[#eeeeee] bg-white px-6 text-[18px] font-medium text-[#161616] shadow-[0_1px_2px_rgba(10,9,9,0.04)] transition hover:bg-[#f5f5f5]"
          >
            <Mail className="size-4" />
            E-Mail
          </a>
        </div>
      </motion.div>
      <motion.div
        initial={{ opacity: 0, scale: 0.98, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={
          reducedMotion
            ? { duration: 0 }
            : { duration: 0.55, delay: 0.08, ease: [0.16, 1, 0.3, 1] }
        }
        className="order-2 mx-auto h-[315px] w-full max-w-[390px] md:h-[390px] md:max-w-[420px]"
      >
        <HeroCollage />
      </motion.div>
    </section>
  );
}

function RotatingWord() {
  const reducedMotion = useReducedMotion();
  const words = ["websites.", "software.", "products."];
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (reducedMotion) {
      return;
    }

    const interval = window.setInterval(() => {
      setIndex((current) => (current + 1) % words.length);
    }, 2200);

    return () => window.clearInterval(interval);
  }, [reducedMotion, words.length]);

  return (
    <>
      {reducedMotion ? "websites." : words[index]}
      <span className="typing-caret">|</span>
    </>
  );
}

function AvailabilityPill() {
  return (
    <div className="inline-flex h-9 items-center gap-2 rounded-full border border-[#7d7f83] bg-white px-4 text-[15px] font-medium text-[#161616] shadow-[0_1px_2px_rgba(10,9,9,0.04)]">
      <span className="relative flex size-3 items-center justify-center">
        <span className="absolute size-3 rounded-full bg-[#01ff94]/30" />
        <span className="relative size-1.5 rounded-full bg-[#01ff94] shadow-[0_0_10px_rgba(1,255,148,0.65)]" />
      </span>
      Open to new opportunities
    </div>
  );
}

function HeroCollage() {
  const reducedMotion = useReducedMotion();

  return (
    <div className="relative h-full w-full">
      <Image
        src={asset("oFNWEi4T5pBWijpUx3fH0Vy2b2c.png")}
        alt=""
        fill
        sizes="420px"
        className="object-contain opacity-80"
        priority
      />
      <motion.div
        animate={reducedMotion ? undefined : { y: [0, -5, 0] }}
        transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
        className="absolute right-[14%] top-[7%] h-[120px] w-[170px] overflow-hidden rounded-[10px] shadow-[0_18px_50px_rgba(30,30,40,0.12)] md:h-[138px] md:w-[195px]"
      >
        <Image
          src={asset("lfyU6DrbEygAreMvCUcLFWl48.png")}
          alt="Project 76 interface"
          fill
          sizes="220px"
          className="object-cover"
          priority
        />
      </motion.div>
      <motion.div
        animate={reducedMotion ? undefined : { y: [0, 5, 0] }}
        transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
        className="absolute bottom-[26%] left-[14%] h-[170px] w-[98px] overflow-hidden rounded-[18px] shadow-[0_18px_40px_rgba(10,9,9,0.14)] md:h-[190px] md:w-[112px]"
      >
        <Image
          src={asset("z6keYG71dAJD3NxiSPna5YsbnQ.png")}
          alt="EcoBee mobile interface"
          fill
          sizes="120px"
          className="object-cover object-center"
          priority
        />
      </motion.div>
      <motion.div
        animate={reducedMotion ? undefined : { y: [0, -4, 0] }}
        transition={{ duration: 6.5, repeat: Infinity, ease: "easeInOut" }}
        className="absolute bottom-[17%] right-[5%] h-[116px] w-[202px] overflow-hidden rounded-[10px] bg-white shadow-[0_18px_50px_rgba(30,30,40,0.12)] md:h-[132px] md:w-[230px]"
      >
        <Image
          src={asset("MArfhJHtfdcq6JSSeNAOMy6IaQ.png")}
          alt="CareGiver360 interface"
          fill
          sizes="250px"
          className="object-cover"
          priority
        />
      </motion.div>
    </div>
  );
}

type WorkItem = {
  title: string;
  client?: string;
  description?: string;
  tag: string;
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
      <h2 className="text-[17px] font-semibold tracking-[-0.015em] text-[#161616] md:text-[20px]">
        {title}
      </h2>
      <div className="mt-5 grid gap-x-5 gap-y-9 md:grid-cols-2 md:gap-y-10">
        {items.map((item, index) => (
          <PortfolioCard
            key={item.title}
            item={item}
            index={index}
            resource={resource}
            className={
              mobileLimit && index >= mobileLimit ? "hidden md:block" : ""
            }
          />
        ))}
      </div>
      <Link
        href={resource ? "/resources" : "/projects"}
        className="mt-8 inline-flex h-11 w-full items-center justify-center rounded-[8px] bg-[#f5f5f5] text-[13px] font-semibold text-[#161616] transition hover:bg-[#eeeeee]"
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
  index: number;
  resource?: boolean;
  className?: string;
}) {
  return (
    <motion.article
      whileHover={{ y: -2 }}
      transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
      className={cn("group", className)}
    >
      <Link
        href={
          resource
            ? `/resources/${resourceSlugs[item.title]}`
            : `/projects/${projectSlugs[item.title]}`
        }
        className="block"
      >
        <div className="relative aspect-[1.79] overflow-hidden rounded-[10px] bg-[#f5f5f5]">
          <Image
            src={asset(item.image)}
            alt={item.title}
            fill
            sizes="(min-width: 768px) 448px, calc(100vw - 48px)"
            className="object-cover transition duration-500 group-hover:scale-[1.02]"
            loading="eager"
            unoptimized={item.image.endsWith(".gif")}
          />
        </div>
        <div className="mt-3 grid grid-cols-[1fr_auto] items-start gap-3">
          <div>
            <h3 className="text-[13px] font-semibold leading-4 tracking-[-0.01em] text-[#161616]">
              {item.title}
            </h3>
            <p className="mt-1 max-w-[34ch] text-[13px] leading-[18px] text-[#7d7f83]">
              {resource ? item.description : item.client}
            </p>
          </div>
          <span className="mt-0.5 whitespace-nowrap rounded-full border border-[#eeeeee] px-2 py-0.5 text-[9px] font-medium uppercase leading-4 tracking-[0.02em] text-[#7d7f83]">
            {item.tag}
          </span>
        </div>
      </Link>
    </motion.article>
  );
}

function TechStack() {
  return (
    <section className="mt-14 rounded-[2px] border border-[#eeeeee] bg-white p-5 md:mt-16 md:p-6">
      <h2 className="text-[17px] font-semibold tracking-[-0.015em] text-[#161616] md:text-[20px]">
        Tech Stack
      </h2>
      <p className="mt-1 text-[13px] leading-5 text-[#7d7f83]">
        Software and resources I use regularly.
      </p>
      <div className="mt-6 grid gap-x-8 gap-y-5 md:grid-cols-3">
        {tools.map((tool) => (
          <div
            key={tool.name}
            className="grid grid-cols-[32px_1fr] items-center gap-3 rounded-[6px] transition hover:opacity-70"
          >
            <span className="relative flex size-8 items-center justify-center overflow-hidden rounded-[7px] bg-[#f5f5f5]">
              <Image
                src={asset(tool.icon)}
                alt=""
                fill
                sizes="32px"
                className="object-cover"
              />
            </span>
            <span>
              <span className="block text-[13px] font-semibold leading-4 text-[#161616]">
                {tool.name}
              </span>
              <span className="block text-[12px] leading-4 text-[#7d7f83]">
                {tool.label}
              </span>
            </span>
          </div>
        ))}
      </div>
      <Link
        href="/stack"
        className="mt-7 inline-flex h-10 w-full items-center justify-center rounded-[8px] bg-[#f5f5f5] text-[13px] font-semibold text-[#161616] transition hover:bg-[#eeeeee]"
      >
        See All Tools
      </Link>
    </section>
  );
}

function About() {
  return (
    <section className="mt-10 rounded-[2px] border border-[#eeeeee] bg-white p-5 md:p-6">
      <h2 className="text-[17px] font-semibold tracking-[-0.015em] text-[#161616] md:text-[20px]">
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
          <div className="text-[13px] font-semibold leading-4 text-[#161616]">
            Andrew G Miller
          </div>
          <div className="text-[12px] leading-4 text-[#7d7f83]">
            Product Designer
          </div>
        </div>
      </div>
      <p className="mt-5 max-w-[820px] text-[14px] leading-6 text-[#161616] md:text-[16px] md:leading-7">
        I&apos;m a full-stack product designer with 10+ years of experience
        building thoughtful, scalable tools across fintech, healthcare and B2B
        SaaS. I design from the ground up-aligning UX, brand and front-end to
        turn complex systems into clear, usable products.
      </p>
      <Link
        href="/about"
        className="mt-6 inline-flex h-10 w-full items-center justify-center rounded-[8px] bg-[#f5f5f5] text-[13px] font-semibold text-[#161616] transition hover:bg-[#eeeeee]"
      >
        Learn More
      </Link>
    </section>
  );
}

function Footer() {
  return (
    <footer className="border-t border-[#eeeeee] bg-[#fdfdfc] px-6 py-10">
      <div className="mx-auto flex w-full max-w-[972px] flex-col items-center">
        <div className="mb-7 flex items-center gap-2">
          {Array.from({ length: 10 }).map((_, index) => (
            <span
              key={`footer-dot-${index}`}
              className={cn(
                "size-1.5 rounded-full bg-[#ccc7c6]",
                index === 5 && "bg-[#e22b55]",
                index === 6 && "bg-[#ff6485]",
              )}
            />
          ))}
        </div>
        <div className="flex w-full flex-col items-center justify-between gap-5 text-[13px] leading-6 text-[#7d7f83] md:flex-row">
          <span>©2026 Andrew G Miller</span>
          <div className="flex items-center gap-5 text-[#ccc7c6]">
            <a aria-label="X" href="https://x.com/cellmetax">
              <X className="size-4" />
            </a>
            <a aria-label="GitHub" href="https://github.com/cellfade">
              <Code2 className="size-4" />
            </a>
            <a aria-label="Contact" href="mailto:hello@andrewgmiller.com">
              <AtSign className="size-4" />
            </a>
            <a
              aria-label="LinkedIn"
              href="https://www.linkedin.com/in/andrew-miller-288b5059/"
            >
              <Network className="size-4" />
            </a>
            <a aria-label="Bento" href="https://bento.me/cellfade">
              <Sparkle className="size-4" />
            </a>
          </div>
          <span className="flex items-center gap-1.5">
            <span className="text-[#161616]">Built in</span>
            <a
              href="https://framer.link/cellmetax"
              className="inline-flex items-center gap-1 text-[#7d7f83]"
            >
              Framer <ExternalLink className="size-3" />
            </a>
          </span>
        </div>
      </div>
    </footer>
  );
}
