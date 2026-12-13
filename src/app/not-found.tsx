import { ArrowLeft, ArrowRight } from "lucide-react";
import Link from "next/link";

import { SiteFrame } from "@/components/site-pages";

const recoveryLinks = [
  { href: "/projects", label: "Projects" },
  { href: "/resources", label: "Resources" },
  { href: "/contact", label: "Contact" },
] as const;

const interaction =
  "focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring motion-safe:transition-[background-color,scale] motion-safe:duration-150 motion-safe:[transition-timing-function:cubic-bezier(0.23,1,0.32,1)] motion-safe:active:scale-[0.97]";

export default function NotFound() {
  return (
    <SiteFrame>
      <section
        aria-labelledby="not-found-title"
        className="grid gap-9 overflow-hidden rounded-xl border border-border bg-card px-5 py-7 sm:px-8 sm:py-10 md:min-h-[390px] md:grid-cols-[1fr_0.86fr] md:items-center md:gap-10 md:px-12"
      >
        <div>
          <p className="inline-flex items-center gap-2 font-mono text-xs font-medium tracking-[0.12em] text-muted-foreground uppercase">
            <span aria-hidden="true" className="size-2 rounded-full bg-[#e22b55]" />
            Error 404
          </p>
          <h1
            id="not-found-title"
            className="mt-4 port-page-title text-balance"
          >
            Page not found
          </h1>
          <p className="mt-5 max-w-[38ch] text-[16px] leading-relaxed text-muted-foreground">
            This page may have moved or no longer exists. You can still explore
            the portfolio or get in touch.
          </p>
          <Link
            href="/"
            className={`mt-6 inline-flex min-h-11 items-center justify-center gap-2 rounded-[9px] bg-primary px-4 text-sm font-medium text-primary-foreground hover:bg-[var(--primary-hover)] ${interaction}`}
          >
            <ArrowLeft aria-hidden="true" className="size-4" />
            Back to home
          </Link>
          <nav aria-label="Find another page" className="mt-4 flex flex-wrap gap-x-2">
            {recoveryLinks.map(({ href, label }) => (
              <Link
                key={href}
                href={href}
                className={`inline-flex min-h-11 items-center gap-1.5 rounded-md px-2 text-sm font-medium text-foreground hover:bg-muted hover:text-foreground ${interaction}`}
              >
                {label}
                <ArrowRight aria-hidden="true" className="size-3 shrink-0" />
              </Link>
            ))}
          </nav>
        </div>
        <RouteIllustration />
      </section>
    </SiteFrame>
  );
}

function RouteIllustration() {
  return (
    <div
      aria-hidden="true"
      className="relative isolate grid min-h-[168px] place-items-center overflow-hidden rounded-lg border border-border bg-muted md:min-h-[249px]"
    >
      <div className="absolute inset-0 opacity-50 [background-image:radial-gradient(circle,var(--port-route-dots)_1px,transparent_1px)] [background-size:14px_14px] [mask-image:radial-gradient(ellipse_at_center,black,transparent_83%)]" />
      <svg
        viewBox="0 0 280 160"
        focusable="false"
        className="relative h-auto w-full max-w-[280px]"
        fill="none"
      >
        <path
          d="M42 104H100Q112 104 112 92V68Q112 56 124 56H162"
          stroke="var(--port-route-line)"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        <path
          d="M206 56H221Q233 56 233 68V94"
          stroke="var(--port-route-line)"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeDasharray="3 5"
        />
        <circle cx="42" cy="104" r="9" fill="#e1faed" stroke="#229661" />
        <circle cx="42" cy="104" r="3" fill="#168553" />
        <circle cx="233" cy="98" r="5" fill="var(--muted)" stroke="var(--port-route-line)" />
        <rect x="163" y="39" width="42" height="34" rx="9" fill="var(--port-error-bg)" stroke="var(--port-error-border)" />
        <path
          d="m180 52 8 8m0-8-8 8"
          stroke="var(--port-error)"
          strokeWidth="1.75"
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
}
