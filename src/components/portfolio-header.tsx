"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";

import { ThemeControl } from "@/components/theme-control";
import { portfolioNavigation } from "@/data/navigation";
import styles from "./portfolio-header-motion.module.css";

const desktopNavigation = portfolioNavigation.filter(({ href }) => href !== "/projects" && href !== "/contact");
const closed = { open: false, pointer: false };

export function PortfolioHeader() {
  const pathname = usePathname();
  const [menu, setMenu] = useState(closed);
  const { open, pointer } = menu;
  const menuId = useId();
  const header = useRef<HTMLElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const menuScroll = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    // The panel stays mounted for motion reversal. A fresh open should still
    // show the top navigation choices, even after scrolling a short viewport.
    if (open && menuScroll.current) menuScroll.current.scrollTop = 0;
  }, [open]);

  useEffect(() => {
    let frame = 0;
    function cancelReveal() {
      window.cancelAnimationFrame(frame);
    }
    function revealTabTarget(event: KeyboardEvent) {
      cancelReveal();
      if (event.key !== "Tab" || event.altKey || event.ctrlKey || event.metaKey) return;
      const previous = document.activeElement;
      frame = window.requestAnimationFrame(() => {
        const current = document.activeElement;
        const bar = header.current;
        if (!(current instanceof HTMLElement) || current === previous || !bar ||
          !current.matches("#main-content :is(a[href], button, input, select, textarea, summary):focus-visible") ||
          current.closest("dialog")) return;
        const headerBottom = bar.getBoundingClientRect().bottom;
        const target = current.getBoundingClientRect();
        // Firefox can ignore scroll-margin when its Tab focus scrolls the page.
        // Leave native placement alone unless the focused control is covered.
        if (headerBottom > 0 && target.height > 0 && target.top < headerBottom) {
          window.scrollBy({ top: Math.floor(target.top - headerBottom - 8), behavior: "instant" });
        }
      });
    }
    document.addEventListener("keydown", revealTabTarget);
    document.addEventListener("pointerdown", cancelReveal, true);
    return () => {
      document.removeEventListener("keydown", revealTabTarget);
      document.removeEventListener("pointerdown", cancelReveal, true);
      cancelReveal();
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    function dismiss(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      trigger.current?.focus({ preventScroll: true });
      setMenu(closed);
    }
    function dismissOutside(event: PointerEvent) {
      if (event.target instanceof Node && !panel.current?.contains(event.target)) {
        setMenu({ open: false, pointer: true });
      }
    }
    document.addEventListener("keydown", dismiss);
    document.addEventListener("pointerdown", dismissOutside);
    return () => {
      document.removeEventListener("keydown", dismiss);
      document.removeEventListener("pointerdown", dismissOutside);
    };
  }, [open]);

  return (
    <header ref={header} className="sticky top-0 z-20 border-b border-border bg-muted/95 backdrop-blur-xl">
      <a href="#main-content" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-40 focus:inline-flex focus:min-h-11 focus:items-center focus:rounded-md focus:bg-primary focus:px-4 focus:text-primary-foreground port-focus">
        Skip to content
      </a>
      <div className="relative mx-auto flex h-[78px] w-full max-w-[972px] items-center justify-between gap-2 px-6 md:px-7">
        <Link href="/" className="flex min-w-0 items-center gap-2.5 rounded-md port-focus">
          <Image src="/source-assets/fEzXikR9kLZplzAUZ1aSe0gILnI.jpg"
            alt="" width={44} height={44} className="size-11 shrink-0 rounded-full" />
          <div className="min-w-0 leading-none">
            <div className="text-[13px] font-semibold tracking-[-0.01em]">Andrew G Miller</div>
            <div className="mt-1 text-xs leading-tight text-muted-foreground">Software Designer</div>
          </div>
        </Link>
        <nav aria-label="Primary" className="hidden items-center gap-1 text-sm font-medium text-muted-foreground lg:flex">
          {desktopNavigation.map(({ label, href }) => (
            <Link key={href} href={href} aria-current={pathname === href ? "page" : undefined} className="port-focus inline-flex min-h-11 items-center rounded-md px-2 hover:text-foreground aria-[current=page]:text-foreground aria-[current=page]:underline aria-[current=page]:underline-offset-4">
              {href === "/design-engineering" ? "Engineering" : label}
            </Link>
          ))}
        </nav>
        <div ref={panel} data-menu-pointer={pointer || undefined}
          onBlur={(event) => {
            if (open && event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) setMenu(closed);
          }}
          className="flex shrink-0 items-center gap-1.5 md:gap-2">
          <Link href="/contact" className="port-focus hidden h-11 items-center justify-center rounded-[10px] bg-primary px-4 text-sm font-semibold text-primary-foreground hover:bg-[var(--primary-hover)] md:inline-flex">
            Get in touch!
          </Link>
          <ThemeControl />
          <button ref={trigger} type="button" aria-label={open ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={open} aria-controls={menuId}
            onClick={(event) => {
              const fromPointer = event.detail > 0;
              setMenu((current) => ({ open: !current.open, pointer: fromPointer }));
            }}
            className={`port-focus inline-grid size-11 place-items-center rounded-md border border-border bg-card text-foreground ${styles.trigger}`}>
            <span className={styles.mark} aria-hidden="true"><span /><span /><span /></span>
          </button>
          <nav id={menuId} ref={menuScroll} inert={!open} data-menu-open={open || undefined} aria-label="Portfolio navigation"
            className={`absolute right-6 top-[66px] z-30 w-[min(220px,calc(100vw-48px))] rounded-xl border border-border bg-popover p-2 text-sm font-medium text-popover-foreground shadow-[var(--port-popover-shadow)] md:right-7 ${styles.panel}`}>
            {portfolioNavigation.map(({ label, href }) => (
              <Link key={href} href={href} prefetch={false} aria-current={pathname === href ? "page" : undefined}
                onClick={() => setMenu(closed)}
                className="port-focus flex min-h-11 items-center rounded-md px-3 py-2 hover:bg-accent aria-[current=page]:bg-accent">
                {label}
              </Link>
            ))}
          </nav>
        </div>
      </div>
    </header>
  );
}
