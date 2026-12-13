import { ArrowLeft, ArrowRight } from "lucide-react";
import Link from "next/link";

import { SiteFrame } from "@/components/site-pages";

const recoveryLinks = [
  { href: "/projects", label: "Projects" },
  { href: "/resources", label: "Resources" },
  { href: "/contact", label: "Contact" },
] as const;

const interaction =
  "focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#161616] motion-safe:transition-[background-color,scale] motion-safe:duration-150 motion-safe:[transition-timing-function:cubic-bezier(0.23,1,0.32,1)] motion-safe:active:scale-[0.97]";

export default function NotFound() {
  return (
    <SiteFrame>
      <section
        aria-labelledby="not-found-title"
        className="grid gap-9 overflow-hidden rounded-xl border border-[#eeeeee] bg-white px-5 py-7 sm:px-8 sm:py-10 md:min-h-[390px] md:grid-cols-[1fr_0.86fr] md:items-center md:gap-10 md:px-12"
      >
        <div>
          <p className="inline-flex items-center gap-2 font-mono text-xs font-medium tracking-[0.12em] text-[#686461] uppercase">
            <span aria-hidden="true" className="size-2 rounded-full bg-[#e22b55]" />
            Error 404
          </p>
          <h1
            id="not-found-title"
            className="mt-4 text-[clamp(2.5rem,6vw,4rem)] leading-[0.98] font-semibold tracking-[-0.045em] text-balance"
          >
            Page not found
          </h1>
          <p className="mt-5 max-w-[38ch] text-[16px] leading-relaxed text-[#55514f]">
            This page may have moved or no longer exists. You can still explore
            the portfolio or get in touch.
          </p>
          <Link
            href="/"
            className={`mt-6 inline-flex min-h-11 items-center justify-center gap-2 rounded-[9px] bg-[#161616] px-4 text-sm font-medium text-white hover:bg-[#303030] ${interaction}`}
          >
            <ArrowLeft aria-hidden="true" className="size-4" />
            Back to home
          </Link>
          <nav aria-label="Find another page" className="mt-4 flex flex-wrap gap-x-2">
            {recoveryLinks.map(({ href, label }) => (
              <Link
                key={href}
                href={href}
                className={`inline-flex min-h-11 items-center gap-1.5 rounded-md px-2 text-sm font-medium text-[#393633] hover:bg-[#f5f5f5] hover:text-[#161616] ${interaction}`}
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
      className="relative isolate grid min-h-[168px] place-items-center overflow-hidden rounded-lg border border-[#eeeeee] bg-[#f8f8f7] md:min-h-[249px]"
    >
      <div className="absolute inset-0 opacity-50 [background-image:radial-gradient(circle,#d2cfcd_1px,transparent_1px)] [background-size:14px_14px] [mask-image:radial-gradient(ellipse_at_center,black,transparent_83%)]" />
      <svg
        viewBox="0 0 280 160"
        focusable="false"
        className="relative h-auto w-full max-w-[280px]"
        fill="none"
      >
        <path
          d="M42 104H100Q112 104 112 92V68Q112 56 124 56H162"
          stroke="#9d9995"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        <path
          d="M206 56H221Q233 56 233 68V94"
          stroke="#9d9995"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeDasharray="3 5"
        />
        <circle cx="42" cy="104" r="9" fill="#e1faed" stroke="#229661" />
        <circle cx="42" cy="104" r="3" fill="#168553" />
        <circle cx="233" cy="98" r="5" fill="#f8f8f7" stroke="#9d9995" />
        <rect x="163" y="39" width="42" height="34" rx="9" fill="#fce7eb" stroke="#eaa8b7" />
        <path
          d="m180 52 8 8m0-8-8 8"
          stroke="#ba2548"
          strokeWidth="1.75"
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
}
