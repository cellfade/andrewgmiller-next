import { ArrowDown, ArrowRight, ArrowUpRight } from "lucide-react";
import Link from "next/link";

import type { WorkStory } from "@/data/work-parity";

type CaseStory = {
  intro: string;
  problem: string;
  role: string;
  decision: string;
  heading: string;
  explanation: readonly string[];
};

// Editorial summaries of the published project text. Keep the unedited crawl
// in site-data.ts and never use its flattened link labels as article content.
const stories: ReadonlyMap<string, CaseStory> = new Map([
  ["creating-an-ai-chabot-ehr-platform", {
    intro: "I designed CareGiver360’s electronic health record and explored where an AI assistant could help caregivers.",
    problem: "Caregivers needed to track individual goals and everyday observations alongside clinical measures.",
    role: "I led UX and UI design, from mapping care workflows to building the design system.",
    decision: "I recommended phasing in AI. Costs were unpredictable, and introducing a chatbot at the same time as a new record system would complicate onboarding.",
    heading: "The care record came first",
    explanation: [
      "For people with intellectual and developmental disabilities, a number alone can miss important context. I designed patient summaries that bring health measures, behavioral observations and progress toward goals into one view.",
      "For a later phase, I mapped what clinicians, caregivers and administrators would each need from an assistant. I designed prompts that reveal more detail as needed rather than asking everyone the same questions up front.",
    ],
  }],
  ["ivr-orchestrator-ivr-o", {
    intro: "I designed a way for RingCentral admins to schedule the greetings callers hear across multiple phone menus.",
    problem: "A regional update could mean changing the same greeting one phone menu at a time.",
    role: "I led UX and project delivery, coordinated research and worked with engineering on platform constraints.",
    decision: "I proposed combining audio clips into a single file that admins could schedule across a group of phone menus.",
    heading: "An idea from video editing",
    explanation: [
      "The challenge was giving admins control over individual clips while the platform handled one prompt. I borrowed a technique from video editing: arrange the clips first, then export the sequence as a single file.",
      "In the interface, admins could filter phone menus by location or custom values, select a group and schedule the combined audio. The default greeting stayed separate from the scheduled change.",
    ],
  }],
]);

export function caseStory(slug: string) {
  return stories.get(slug);
}

export function CaseEvidence({ story }: { story: CaseStory }) {
  const evidence = [
    ["The problem", story.problem],
    ["My role", story.role],
    ["The design decision", story.decision],
  ];
  return (
    <section aria-labelledby="case-at-a-glance" className="mt-8 rounded-xl border border-border bg-card px-5 py-6 text-card-foreground md:px-7">
      <h2 id="case-at-a-glance" className="port-section-title">Case study at a glance</h2>
      <dl className="mt-5 grid grid-cols-1 gap-5 md:grid-cols-3">
        {evidence.map(([label, detail]) => (
          <div className="min-w-0" key={label}>
            <dt className="text-sm font-semibold">{label}</dt>
            <dd className="mt-1.5 text-sm leading-6 text-muted-foreground">{detail}</dd>
          </div>
        ))}
      </dl>
      <a href="#case-evidence" className="port-focus mt-3 inline-flex min-h-11 scroll-mt-24 items-center gap-2 rounded-sm text-sm font-medium underline underline-offset-4">
        Jump to project screens <ArrowDown aria-hidden="true" size={16} />
      </a>
    </section>
  );
}

export function CaseDecision({ story }: { story: CaseStory }) {
  return (
    <section className="mt-9 max-w-[68ch]" aria-labelledby="case-decision">
      <h2 id="case-decision" className="port-section-title">{story.heading}</h2>
      {story.explanation.map((paragraph) => (
        <p key={paragraph} className="mt-4 text-base leading-7">{paragraph}</p>
      ))}
    </section>
  );
}

export function CaseScreens({ children }: { children: React.ReactNode }) {
  return (
    <>
      <h2 id="case-evidence" tabIndex={-1} className="port-focus port-section-title mt-10 scroll-mt-24 rounded-sm">
        Project screens
      </h2>
      {children}
      <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-border pt-6">
        <p className="port-card-title">Questions about this project?</p>
        <Link href="/contact" className="port-focus inline-flex min-h-11 scroll-mt-24 items-center gap-2 rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground hover:bg-[var(--primary-hover)]">
          Contact Andrew <ArrowRight aria-hidden="true" size={16} />
        </Link>
      </div>
    </>
  );
}

export function AnimatedResourceLink({ slug }: { slug: string }) {
  if (slug !== "animated-led-board-framer-component") return null;
  return (
    <a href="/source-assets/IxPxsWllEWHZYPEiAwBwCLPx8.gif"
      className="mt-4 inline-flex min-h-11 items-center rounded-sm text-sm font-medium underline underline-offset-4">
      Open animated demo (GIF, 2 MB)
    </a>
  );
}

export function PublishedProjectLinks({ links }: { links: WorkStory["links"] }) {
  if (!links.length) return null;
  return (
    <div className="mt-6 flex flex-wrap gap-2">
      {links.map(({ href, label }) => (
        <a
          key={href}
          href={href}
          className="port-focus inline-flex min-h-11 max-w-full items-center gap-2 rounded-lg border border-border bg-card px-4 py-2 text-sm font-medium hover:bg-[var(--port-media)]"
        >
          <span className="min-w-0 wrap-anywhere">{label}</span>
          <ArrowUpRight aria-hidden="true" className="size-4 shrink-0" />
        </a>
      ))}
    </div>
  );
}
