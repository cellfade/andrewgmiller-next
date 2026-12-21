"use client";

import { Maximize2, X } from "lucide-react";
import Image from "next/image";
import { useId, useRef, useState, type MouseEvent } from "react";

import styles from "./case-study-media.module.css";

export type CaseVisual = {
  title: string;
  alt: string;
  width: number;
  height: number;
};

export function CaseStudyMedia({ src, visual, sizes }: { src: string; visual: CaseVisual; sizes: string }) {
  const id = useId();
  const opener = useRef<HTMLAnchorElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const close = useRef<HTMLButtonElement>(null);
  const returnPoint = useRef<{ left: number; top: number } | null>(null);
  const [open, setOpen] = useState(false);
  const [actualSize, setActualSize] = useState(false);

  function inspect(event: MouseEvent<HTMLAnchorElement>) {
    // Retain the original link for no-JS, unsupported browsers and modified clicks.
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
    const viewer = dialog.current;
    if (!viewer || typeof viewer.showModal !== "function") return;
    const point = { left: window.scrollX, top: window.scrollY };
    try { viewer.showModal(); }
    catch { return; }
    event.preventDefault();
    returnPoint.current = point;
    setActualSize(false);
    setOpen(true);
    close.current?.focus({ preventScroll: true });
  }

  return (
    <figure className={styles.visual}>
      <div className={styles.thumbnail} style={{ aspectRatio: `${visual.width} / ${visual.height}` }}>
        <Image src={src} alt={visual.alt} fill sizes={sizes} className={styles.poster} />
      </div>
      <figcaption className={styles.caption}>
        <span>{visual.title}</span>
        <a ref={opener} href={src} onClick={inspect} className={styles.control}
          aria-label={`Inspect screenshot: ${visual.title}`}>
          <Maximize2 aria-hidden="true" size={16} /> Inspect
        </a>
      </figcaption>
      <dialog ref={dialog} aria-labelledby={id} className={styles.dialog}
        onClose={() => {
          // A queued close event may arrive after the dialog has reopened.
          if (dialog.current?.open) return;
          setOpen(false);
          setActualSize(false);
          opener.current?.focus({ preventScroll: true });
          // Native showModal and focus changes can shift the underlying page
          // near the edge of a tall case. Restore the actual activation offset.
          if (returnPoint.current) {
            window.scrollTo({ ...returnPoint.current, behavior: "instant" });
            returnPoint.current = null;
          }
        }}>
        <div className={styles.bar}>
          <h2 id={id}>{visual.title}</h2>
          <button ref={close} type="button" onClick={() => dialog.current?.close()}
            aria-label="Close screenshot" className={styles.control}>
            <X aria-hidden="true" size={20} /> Close
          </button>
        </div>
        <div className={styles.actions}>
          <button type="button" onClick={() => setActualSize(!actualSize)} className={styles.control}
            aria-pressed={actualSize}>Actual size</button>
          <a href={src} target="_blank" rel="noopener" className={styles.control}>Open original (new tab)</a>
        </div>
        <div className={styles.art} data-actual-size={actualSize || undefined}
          role={actualSize ? "region" : undefined} aria-label={actualSize ? "Screenshot at actual size. Scroll to explore." : undefined}
          tabIndex={actualSize ? 0 : undefined}>
          {open && <Image
            unoptimized
            loading="eager"
            src={src}
            alt={visual.alt}
            width={visual.width}
            height={visual.height}
            style={actualSize ? { width: visual.width, height: visual.height, maxWidth: "none", maxHeight: "none" } : undefined}
            className={styles.original}
          />}
        </div>
      </dialog>
    </figure>
  );
}
