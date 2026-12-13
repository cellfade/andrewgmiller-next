const ringCentralEvidence = [
  {
    label: "The problem",
    detail: "Enterprise admins needed to update what callers heard across groups of phone menus without editing each menu individually.",
  },
  {
    label: "My role",
    detail: "I led UX and the project, coordinated research and worked with engineering to identify constraints and trade-offs.",
  },
  {
    label: "The design decision",
    detail: "I proposed combining audio clips into a single scheduled file. Admins could then manage prompt changes in bulk using the existing platform.",
  },
] as const;

export function CaseEvidence({ slug }: { slug: string }) {
  if (slug !== "ivr-orchestrator-ivr-o") return null;
  return (
    <section aria-label="Case study at a glance" className="mt-8 rounded-xl border border-border bg-card px-5 py-6 text-card-foreground md:px-7">
      <h2 className="port-section-title">Case study at a glance</h2>
      <dl className="mt-5 grid grid-cols-1 gap-5 md:grid-cols-3">
        {ringCentralEvidence.map(({ label, detail }) => (
          <div className="min-w-0" key={label}>
            <dt className="text-sm font-semibold">{label}</dt>
            <dd className="mt-1.5 text-sm leading-6 text-muted-foreground">{detail}</dd>
          </div>
        ))}
      </dl>
    </section>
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
