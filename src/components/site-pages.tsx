"use client";

import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowLeft,
  AtSign,
  Code2,
  ExternalLink,
  Mail,
  Menu,
  Network,
  Send,
  Sparkle,
  X,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import { portfolioNavigation } from "@/data/navigation";
import { siteData, type WorkEntry } from "@/data/site-data";
import { cn } from "@/lib/utils";

const portrait = "/source-assets/fEzXikR9kLZplzAUZ1aSe0gILnI.jpg";

export function SiteFrame({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-[#fdfdfc] text-[#161616]">
      <Header />
      <main className="mx-auto w-full max-w-[972px] px-6 pb-20 pt-14 md:px-7 md:pt-20">
        {children}
      </main>
      <Footer />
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
      <section className="mt-9 rounded-[2px] border border-[#eeeeee] bg-white p-5 md:p-6">
        <div className="grid gap-x-8 gap-y-6 md:grid-cols-3">
          {siteData.tools.map((tool) => (
            <div
              key={tool.name}
              className="grid grid-cols-[38px_1fr] items-center gap-3 rounded-[8px] p-1 transition hover:bg-[#f5f5f5]"
            >
              <span className="relative flex size-9 overflow-hidden rounded-[8px] bg-[#f5f5f5]">
                <Image src={tool.icon} alt="" fill sizes="36px" className="object-cover" />
              </span>
              <span>
                <span className="block text-[14px] font-semibold leading-5">{tool.name}</span>
                <span className="block text-[13px] leading-5 text-[#7d7f83]">{tool.label}</span>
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
          <h1 className="mt-5 text-[44px] font-semibold leading-none tracking-[-0.045em] md:text-[64px]">
            About Andrew
          </h1>
          <p className="mt-6 max-w-[560px] text-[18px] font-medium leading-7 text-[#161616]">
            {page.paragraphs[0]}
          </p>
          <div className="mt-9 space-y-5 text-[15px] leading-7 text-[#262626] md:text-[16px]">
            {page.paragraphs.slice(2, 9).map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
        </div>
        <div className="rounded-[12px] border border-[#eeeeee] bg-white p-4">
          <div className="relative aspect-[4/3] overflow-hidden rounded-[10px] bg-[#f5f5f5]">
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
              <p className="text-[12px] text-[#7d7f83]">Product Designer</p>
            </div>
          </div>
        </div>
      </section>
    </SiteFrame>
  );
}

export function ContactPage() {
  const page = siteData.pages["/contact"];
  return (
    <SiteFrame>
      <section className="grid gap-8 md:grid-cols-[1fr_380px] md:items-start md:gap-14">
        <div>
          <h1 className="text-[44px] font-semibold leading-none tracking-[-0.045em] md:text-[64px]">
            Contact
          </h1>
          <p className="mt-6 max-w-[520px] text-[18px] font-medium leading-7">
            {page.paragraphs[0]}
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a
              href="mailto:hello@andrewgmiller.com"
              className="inline-flex h-11 items-center gap-2 rounded-[9px] border border-[#2b2b2b] bg-[#0a0909] px-5 text-[13px] font-medium text-white transition hover:bg-[#262626]"
            >
              <Mail className="size-4" />
              Send an email
            </a>
            <a
              href="https://www.linkedin.com/in/andrew-miller-288b5059/"
              className="inline-flex h-11 items-center gap-2 rounded-[9px] bg-[#f5f5f5] px-5 text-[13px] font-medium transition hover:bg-[#eeeeee]"
            >
              <Network className="size-4" />
              LinkedIn
            </a>
          </div>
        </div>
        <form
          action="mailto:hello@andrewgmiller.com"
          method="post"
          encType="text/plain"
          className="rounded-[2px] border border-[#eeeeee] bg-white p-5 md:p-6"
        >
          <h2 className="text-[20px] font-semibold tracking-[-0.015em]">Send a message</h2>
          <div className="mt-5 space-y-4">
            <Field label="Name" placeholder="Your name" />
            <Field label="Email" placeholder="you@example.com" />
            <label className="block">
              <span className="text-[13px] font-medium">Message</span>
              <textarea
                className="mt-2 min-h-28 w-full rounded-[8px] border border-[#eeeeee] bg-[#fdfdfc] px-3 py-3 text-[14px] outline-none transition focus:border-[#ccc7c6]"
                placeholder="Tell me what you are building"
              />
            </label>
          </div>
          <Button className="mt-5 h-10 w-full rounded-[8px] bg-[#0a0909] text-[13px] text-white hover:bg-[#262626]">
            <Send className="size-4" />
            Send
          </Button>
        </form>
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
        className="inline-flex items-center gap-2 text-[13px] font-medium text-[#7d7f83] transition hover:text-[#161616]"
      >
        <ArrowLeft className="size-4" />
        {type === "projects" ? "More Projects" : "More Resources"}
      </Link>
      <article className="mt-7">
        <div className="grid gap-7 md:grid-cols-[1fr_270px] md:gap-10">
          <div>
            <p className="text-[13px] font-medium uppercase tracking-[0.08em] text-[#7d7f83]">
              {entry.tag}
            </p>
            <h1 className="mt-3 max-w-[760px] text-[40px] font-semibold leading-[1.02] tracking-[-0.045em] md:text-[58px]">
              {entry.title}
            </h1>
            <p className="mt-5 max-w-[680px] text-[17px] font-medium leading-7 text-[#262626]">
              {entry.description}
            </p>
          </div>
          <div className="rounded-[2px] border border-[#eeeeee] bg-white p-4 text-[13px] leading-5">
            <div className="text-[#7d7f83]">Client / Context</div>
            <div className="mt-1 font-semibold">{entry.client || "AGM Product Design"}</div>
            <div className="mt-4 text-[#7d7f83]">Discipline</div>
            <div className="mt-1 font-semibold">{entry.tag}</div>
          </div>
        </div>

        <div className="relative mt-9 aspect-[1.78] overflow-hidden rounded-[12px] bg-[#f5f5f5]">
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

        <div className="mt-10 grid gap-8 md:grid-cols-[220px_1fr] md:gap-12">
          <aside className="space-y-3">
            {[...entry.h4, ...entry.h5].slice(0, 10).map((heading) => (
              <div
                key={heading}
                className="rounded-full border border-[#eeeeee] bg-white px-3 py-2 text-[12px] font-medium text-[#7d7f83]"
              >
                {heading}
              </div>
            ))}
          </aside>
          <div className="space-y-5 text-[15px] leading-7 text-[#262626] md:text-[16px]">
            {entry.paragraphs.slice(0, 26).map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
        </div>

        {entry.gallery.length > 1 && (
          <section className="mt-12 grid gap-5 md:grid-cols-2">
            {entry.gallery.slice(1, 9).map((image, index) => (
              <div
                key={`${image}-${index}`}
                className="relative aspect-[1.45] overflow-hidden rounded-[12px] bg-[#f5f5f5]"
              >
                <Image
                  src={image}
                  alt=""
                  fill
                  sizes="(min-width: 768px) 448px, calc(100vw - 48px)"
                  className="object-cover"
                  unoptimized={image.endsWith(".gif")}
                />
              </div>
            ))}
          </section>
        )}
      </article>

      <section className="mt-16">
        <h2 className="text-[20px] font-semibold tracking-[-0.015em]">Discover more</h2>
        <div className="mt-5 grid gap-5 md:grid-cols-2">
          {related.map((item) => (
            <WorkCard key={item.slug} item={item} href={`/${type}/${item.slug}`} />
          ))}
        </div>
      </section>
    </SiteFrame>
  );
}

function Header() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <header className="sticky top-0 z-20 border-b border-[#eeeeee] bg-[#f5f5f5]/95 backdrop-blur-xl">
      <div className="relative mx-auto flex h-[78px] w-full max-w-[972px] items-center justify-between px-6 md:px-7">
        <Link href="/" className="flex items-center gap-3">
          <Image src={portrait} alt="Andrew G Miller" width={44} height={44} className="rounded-full" />
          <div className="leading-none">
            <div className="text-[13px] font-semibold tracking-[-0.01em]">Andrew G Miller</div>
            <div className="mt-1 text-[12px] text-[#7d7f83]">Software Designer</div>
          </div>
        </Link>
        <nav aria-label="Primary" className="hidden items-center gap-5 text-[13px] font-medium text-[#626468] lg:flex">
          <Link href="/work" className="hover:text-[#161616]">Work</Link>
          <Link href="/design-engineering" className="hover:text-[#161616]">Engineering</Link>
          <Link href="/resources" className="hover:text-[#161616]">Resources</Link>
          <Link href="/stack" className="hover:text-[#161616]">Stack</Link>
          <Link href="/about" className="hover:text-[#161616]">About</Link>
        </nav>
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

function Footer() {
  return (
    <footer className="border-t border-[#eeeeee] bg-[#fdfdfc] px-6 py-10">
      <div className="mx-auto flex w-full max-w-[972px] flex-col items-center">
        <div className="mb-7 flex items-center gap-2">
          {Array.from({ length: 10 }).map((_, index) => (
            <span key={`dot-${index}`} className={cn("size-1.5 rounded-full bg-[#ccc7c6]", index === 5 && "bg-[#e22b55]", index === 6 && "bg-[#ff6485]")} />
          ))}
        </div>
        <div className="flex w-full flex-col items-center justify-between gap-5 text-[13px] leading-6 text-[#7d7f83] md:flex-row">
          <span>©2026 Andrew G Miller</span>
          <div className="flex items-center gap-5 text-[#ccc7c6]">
            <a aria-label="X" href="https://x.com/cellmetax"><X className="size-4" /></a>
            <a aria-label="GitHub" href="https://github.com/cellfade"><Code2 className="size-4" /></a>
            <a aria-label="Contact" href="mailto:hello@andrewgmiller.com"><AtSign className="size-4" /></a>
            <a aria-label="LinkedIn" href="https://www.linkedin.com/in/andrew-miller-288b5059/"><Network className="size-4" /></a>
            <a aria-label="Bento" href="https://bento.me/cellfade"><Sparkle className="size-4" /></a>
          </div>
          <span className="flex items-center gap-1.5">
            <span className="text-[#161616]">Built in</span>
            <a href="https://framer.link/cellmetax" className="inline-flex items-center gap-1 text-[#7d7f83]">Framer <ExternalLink className="size-3" /></a>
          </span>
        </div>
      </div>
    </footer>
  );
}

function PageHero({ title, intro }: { title: string; intro: string }) {
  const reducedMotion = useReducedMotion();

  return (
    <motion.section
      initial={reducedMotion ? false : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={reducedMotion ? { duration: 0 } : { duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
    >
      <h1 className="text-[44px] font-semibold leading-none tracking-[-0.045em] md:text-[64px]">{title}</h1>
      <p className="mt-5 max-w-[610px] text-[17px] font-medium leading-7 text-[#262626]">{intro}</p>
    </motion.section>
  );
}

function WorkCard({ item, href }: { item: WorkEntry; href: string }) {
  const reducedMotion = useReducedMotion();

  return (
    <motion.article whileHover={reducedMotion ? undefined : { y: -2 }} transition={{ duration: 0.2 }} className="group">
      <Link href={href} className="block">
        <div className="relative aspect-[1.79] overflow-hidden rounded-[10px] bg-[#f5f5f5]">
          <Image
            src={item.image}
            alt={item.title}
            fill
            sizes="(min-width: 768px) 448px, calc(100vw - 48px)"
            className="object-cover transition duration-500 group-hover:scale-[1.02]"
            unoptimized={item.image.endsWith(".gif")}
          />
        </div>
        <div className="mt-3 grid grid-cols-[1fr_auto] items-start gap-3">
          <div>
            <h3 className="text-[13px] font-semibold leading-4 tracking-[-0.01em]">{item.title}</h3>
            <p className="mt-1 max-w-[36ch] text-[13px] leading-[18px] text-[#7d7f83]">{item.client}</p>
          </div>
          <span className="mt-0.5 whitespace-nowrap rounded-full border border-[#eeeeee] px-2 py-0.5 text-[9px] font-medium uppercase leading-4 tracking-[0.02em] text-[#7d7f83]">
            {item.tag}
          </span>
        </div>
      </Link>
    </motion.article>
  );
}

function AvailabilityPill() {
  return (
    <div className="inline-flex h-7 items-center gap-2 rounded-full border border-[#eeeeee] bg-white px-3 text-[13px] font-medium text-[#161616] shadow-[0_1px_2px_rgba(10,9,9,0.04)]">
      <span className="relative flex size-3 items-center justify-center">
        <span className="absolute size-3 rounded-full bg-[#01ff94]/30" />
        <span className="relative size-1.5 rounded-full bg-[#01ff94] shadow-[0_0_10px_rgba(1,255,148,0.65)]" />
      </span>
      Open to new opportunities
    </div>
  );
}

function Field({ label, placeholder }: { label: string; placeholder: string }) {
  return (
    <label className="block">
      <span className="text-[13px] font-medium">{label}</span>
      <input
        className="mt-2 h-10 w-full rounded-[8px] border border-[#eeeeee] bg-[#fdfdfc] px-3 text-[14px] outline-none transition focus:border-[#ccc7c6]"
        placeholder={placeholder}
      />
    </label>
  );
}
