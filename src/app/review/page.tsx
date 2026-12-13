import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowDown, ArrowRight, ArrowUpRight, Code2, Layers3, Mail, MoveHorizontal } from "lucide-react";

import { ThemeControl } from "@/components/theme-control";
import { findWorkEntry } from "@/data/work-parity";
import { LabDemo } from "./lab-demo";
import styles from "./review.module.css";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Portfolio directions · Andrew G Miller",
  robots: { index: false, follow: false, noarchive: true },
};

const versions = [
  { id: "a", badge: "A", title: "Baseline", description: "The current introduction-first hierarchy, restaged for this comparison." },
  { id: "b", badge: "B", title: "Evidence first", description: "Surface ownership and decision-making before asking someone to read the full case." },
  { id: "c", badge: "C", title: "Engineering lab", description: "Lead with an interactive artifact, then connect it to the shipped work." },
] as const;
type Variant = (typeof versions)[number];

function allowed() {
  // Preview access is controlled by Vercel Deployment Protection. Never
  // override the Vercel production boundary with the local testing flag.
  if (process.env.VERCEL_ENV) return process.env.VERCEL_ENV === "preview";
  return process.env.NODE_ENV === "development" && process.env.VERCEL !== "1" && process.env.PORTFOLIO_REVIEW === "1";
}

function story(slug: string) {
  const work = findWorkEntry(slug);
  if (!work) throw new Error(`Review story no longer published: ${slug}`);
  return work;
}

export default async function ReviewPage({ searchParams }: { searchParams: Promise<{ version?: string | string[] }> }) {
  if (!allowed()) notFound();
  const { version } = await searchParams;
  const active = versions.find(({ id }) => id === version) ?? versions[0];
  return (
    <div className={styles.shell}>
      <a href="#review-main" className={styles.skip}>Skip to concept</a>
      <header className={styles.toolbar}>
        <div className={styles.bar}>
          <div className={styles.mark}>
            <span className={styles.markIcon} aria-hidden="true">AGM</span>
            <div><strong>Andrew Miller</strong><span>Portfolio review</span></div>
          </div>
          <div className={styles.switcher}>
            <nav aria-label="Portfolio versions" className={styles.nav}>
              {versions.map(({ id, badge, title }) => (
                <Link key={id} href={`/review?version=${id}`} aria-label={`Version ${badge}: ${title}`}
                  aria-current={id === active.id ? "page" : undefined} prefetch={false} scroll={false}>
                  <span className={styles.navBadge}>{badge}</span><span className={styles.navName}>{title}</span><span className={styles.navShort} aria-hidden="true">{id === "a" ? "Intro" : id === "b" ? "Proof" : "Lab"}</span>
                </Link>
              ))}
            </nav>
            <ThemeControl />
          </div>
        </div>
      </header>
      <main id="review-main" className={styles.main} tabIndex={-1}>
        <ReviewCaption active={active} />
        {active.id === "a" ? <Baseline /> : active.id === "b" ? <Evidence /> : <Engineering />}
      </main>
      <footer className={styles.footer}>
        <span>Concepts for review only. No changes to the public homepage.</span>
        <Link href="/">Visit portfolio <ArrowUpRight size={15} aria-hidden="true" /></Link>
      </footer>
    </div>
  );
}

function ReviewCaption({ active }: { active: Variant }) {
  return (
    <div className={styles.reviewNote}>
      <p aria-live="polite" aria-atomic="true"><strong>Version {active.badge}</strong> <span>{active.title}</span></p>
      <p>{active.description}</p>
      <Link href="/contact" className={styles.reviewContact}><Mail size={16} aria-hidden="true" /> Contact Andrew</Link>
    </div>
  );
}

function Baseline() {
  return (
    <>
      <div className={styles.baselineHero}>
        <div>
          <div className={styles.available}><span aria-hidden="true" />Open to new opportunities</div>
          <h1 className="port-page-title">Hi! I&apos;m Andrew.<br />I design <span className={styles.subtle}>products.</span></h1>
          <p className={styles.lead}>AI-native Product Designer and Web Developer specializing in zero-to-one product design and brand strategy.</p>
          <div className={styles.actions}>
            <Link href="/work" className={styles.primary}>Explore work <ArrowRight size={17} aria-hidden="true" /></Link>
          </div>
        </div>
        <div className={styles.collage} aria-label="Selected project screens">
          <Image src="/source-assets/lfyU6DrbEygAreMvCUcLFWl48.png" width={512} height={359}
            alt="Project 76 interface" sizes="(min-width: 900px) 350px, 65vw" />
          <Image src="/source-assets/MArfhJHtfdcq6JSSeNAOMy6IaQ.png" width={512} height={300}
            alt="CareGiver360 interface" sizes="(min-width: 900px) 330px, 65vw" />
        </div>
      </div>
      <section className={styles.selected} id="selected-work" aria-labelledby="selected-work-heading">
        <div className={styles.sectionHead}><h2 id="selected-work-heading" className="port-section-title">Selected work</h2>
          <Link href="/work">See all work <ArrowRight size={16} aria-hidden="true" /></Link></div>
        <div className={styles.grid}><WorkTile slug="ivr-orchestrator-ivr-o" /><WorkTile slug="aperture-shader-studio" /></div>
      </section>
    </>
  );
}

function Evidence() {
  const work = story("ivr-orchestrator-ivr-o");
  return (
    <>
      <div className={styles.evidenceHero}>
        <div>
          <p className={styles.eyebrow}>Featured work · RingCentral</p>
          <h1 className="port-page-title">From scattered prompts to a bulk editing workflow.</h1>
          <p className={styles.lead}>I led design for IVR Orchestrator, a tool for changing the audio callers hear across groups of phone menus.</p>
          <div className={styles.actions}>
            <a href="#evidence" className={styles.primary}>See what changed <ArrowDown size={17} aria-hidden="true" /></a>
            <Link href={work.path} className={styles.secondary}>Read the case study <ArrowRight size={17} aria-hidden="true" /></Link>
          </div>
        </div>
        <figure className={styles.evidenceMedia}>
          <div className={styles.media}>
            <Image src={work.image} alt="IVR Orchestrator project image" fill sizes="(min-width: 941px) 440px, calc(100vw - 42px)" />
          </div>
          <figcaption>01 / Published project image</figcaption>
        </figure>
      </div>
      <section id="evidence" className={styles.evidence} aria-labelledby="evidence-heading">
        <p className={styles.eyebrow}>The evidence</p>
        <h2 id="evidence-heading" className="port-section-title">Problem, role and decision</h2>
        <div className={styles.evidenceGrid}>
          <article><span>01 / Problem</span><h3>Updates were hard to coordinate</h3><p>Account managers needed to replace call prompts quickly across groups of phone menus, often by location.</p></article>
          <article><span>02 / Role</span><h3>Design and project lead</h3><p>I coordinated research and led the design, working with the team to identify constraints and tradeoffs.</p></article>
          <article><span>03 / Decision</span><h3>Combine audio before delivery</h3><p>I proposed composing multiple audio files into one file that could then be managed and scheduled in bulk.</p></article>
        </div>
        <details className={styles.details}>
          <summary>Why it mattered</summary>
          <p>Teams needed both bulk management and control of individual media. The case study documents the constraint, the proposed approach and the delivered product.</p>
          <Link className={styles.detailLink} href={work.path}>Open the published case study <ArrowRight size={16} aria-hidden="true" /></Link>
        </details>
      </section>
    </>
  );
}

function Engineering() {
  const aperture = story("aperture-shader-studio");
  return (
    <>
      <div className={styles.labHero}>
        <div>
          <p className={styles.eyebrow}>Design × engineering</p>
          <h1 className="port-page-title">An idea is better when you can try it.</h1>
          <p className={styles.lead}>Aperture Shader Studio is a browser-based darkroom for real-time photo effects, split comparison and full-resolution export without uploading your image.</p>
          <div className={styles.actions}>
            <a className={styles.primary} href="#lab-heading">Try the split view <ArrowDown size={17} aria-hidden="true" /></a>
            <Link className={styles.secondary} href={aperture.path}>View Aperture</Link>
          </div>
        </div>
        <section className={styles.lab} aria-labelledby="lab-heading">
          <div className={styles.instrumentBar}><h2 id="lab-heading"><MoveHorizontal size={18} aria-hidden="true" /> Before / after</h2><span>Interaction sketch</span></div>
          <LabDemo />
        </section>
      </div>
      <section className={styles.selected} aria-labelledby="engineering-heading">
        <div className={styles.sectionHead}><h2 id="engineering-heading" className="port-section-title">From artifact to product</h2></div>
        <div className={styles.engineeringLinks}>
          <Link href={aperture.path}><Layers3 aria-hidden="true" /><strong>Read the Aperture project</strong><span>The product decision behind the split view.</span><ArrowUpRight className={styles.cardArrow} aria-hidden="true" /></Link>
          <Link href="/design-engineering"><Code2 aria-hidden="true" /><strong>Explore design engineering</strong><span>Tools and working prototypes.</span><ArrowUpRight className={styles.cardArrow} aria-hidden="true" /></Link>
        </div>
      </section>
    </>
  );
}

function WorkTile({ slug }: { slug: string }) {
  const work = story(slug);
  return (
    <article className={styles.workTile}>
      <Link href={work.path} className="port-focus">
        <div className={styles.media}><Image src={work.image} alt="" fill sizes="(min-width: 941px) 440px, calc(100vw - 42px)" /></div>
        <div className={styles.tileBody}>
          <p className={styles.eyebrow}>{work.client}</p>
          <h3 className="port-card-title">{work.title} <ArrowUpRight size={17} aria-hidden="true" /></h3>
          <p className="port-card-meta">{work.description}</p>
        </div>
      </Link>
    </article>
  );
}
