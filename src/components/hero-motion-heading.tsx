"use client";

import { Pause, Play } from "lucide-react";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { heroFrames, heroWords } from "@/lib/hero-motion";
import styles from "./portfolio-hero-motion.module.css";

const reducedQuery = "(prefers-reduced-motion: reduce)";
const pauseChanged = "agm-hero-pause-changed";
const pauseKey = "agm-hero-motion-paused-v1";
const subscribeHydrated = () => () => {};
const clientHydrated = () => true;
const serverHydrated = () => false;
let localPause = false;

function motionState(): "reduced" | "hidden" | "normal" {
  if (window.matchMedia(reducedQuery).matches) return "reduced";
  return document.hidden ? "hidden" : "normal";
}
function subscribeMotion(callback: () => void) {
  const media = window.matchMedia(reducedQuery);
  media.addEventListener("change", callback);
  document.addEventListener("visibilitychange", callback);
  return () => {
    media.removeEventListener("change", callback);
    document.removeEventListener("visibilitychange", callback);
  };
}
function pausePreference() {
  try { return sessionStorage.getItem(pauseKey) === "1"; }
  catch { return localPause; }
}
function subscribePause(callback: () => void) {
  window.addEventListener(pauseChanged, callback);
  return () => window.removeEventListener(pauseChanged, callback);
}
function changePause(next: boolean) {
  localPause = next;
  try {
    if (next) sessionStorage.setItem(pauseKey, "1");
    else sessionStorage.removeItem(pauseKey);
  } catch { /* Still honor the visitor's choice within this document. */ }
  window.dispatchEvent(new Event(pauseChanged));
}

export function HeroMotionHeading() {
  const motion = useSyncExternalStore(subscribeMotion, motionState, () => "hidden");
  const reduced = motion === "reduced";
  const paused = useSyncExternalStore(subscribePause, pausePreference, () => false);
  const hydrated = useSyncExternalStore(subscribeHydrated, clientHydrated, serverHydrated);
  const [inView, setInView] = useState(false);
  const [frameIndex, setFrame] = useState(0);
  const stage = useRef<HTMLDivElement>(null);
  const index = useRef(0);
  const remaining = useRef(heroFrames[0].durationMs);
  const playing = motion === "normal" && inView && !paused;

  useEffect(() => {
    const element = stage.current;
    if (!element) return;
    if (typeof IntersectionObserver === "undefined") {
      const id = window.requestAnimationFrame(() => setInView(true));
      return () => window.cancelAnimationFrame(id);
    }
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting));
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!playing) return;
    let started = performance.now();
    let timer: number;
    function advance() {
      index.current = (index.current + 1) % heroFrames.length;
      remaining.current = heroFrames[index.current].durationMs;
      setFrame(index.current);
      started = performance.now();
      timer = window.setTimeout(advance, remaining.current);
    }
    timer = window.setTimeout(advance, remaining.current);
    return () => {
      window.clearTimeout(timer);
      remaining.current = Math.max(0, remaining.current - (performance.now() - started));
    };
  }, [playing]);

  const frame = heroFrames[frameIndex];
  const shown = paused ? heroWords[frame.wordIndex].length : frame.visibleCharacters;
  function togglePlayback() {
    // Check the live preference as well as the rendered accessible state.
    if (window.matchMedia(reducedQuery).matches) return;
    if (paused) {
      // Pause presents a complete word even halfway through an erase.
      // Resume from that displayed word instead of snapping back to a fragment.
      const completeIndex = heroFrames.findIndex((candidate) =>
        candidate.wordIndex === frame.wordIndex && candidate.visibleCharacters === shown);
      index.current = completeIndex;
      remaining.current = heroFrames[completeIndex].durationMs;
      setFrame(completeIndex);
    }
    changePause(!paused);
  }
  return (
    <div ref={stage} className={styles.motionTitle} data-hero-motion-heading>
      <h1 className="port-page-title port-hero-title">
        <span className="sr-only">Hi! I&apos;m Andrew. I design software, apps and websites.</span>
        <span aria-hidden="true" className={styles.visibleTitle}>
          <span className={styles.intro}>Hi! I&apos;m Andrew.</span>
          <span className={styles.secondaryLine}>
            <span className={styles.prefix}>I design</span>{" "}
            <span className={styles.wordSlot} data-playing={playing || undefined}>
              {heroWords.map((word, wordIndex) => (
                <span className={styles.word} key={word} data-hero-word={word}
                  data-active={wordIndex === frame.wordIndex || undefined}
                  data-empty={wordIndex === frame.wordIndex && shown === 0 || undefined}>
                  {Array.from(word).map((character, position) => (
                    <span className={styles.glyph} key={position}
                      data-shown={wordIndex === frame.wordIndex && position < shown || undefined}
                      data-cursor={wordIndex === frame.wordIndex && position + 1 === shown || undefined}>
                      {character}
                    </span>
                  ))}
                </span>
              ))}
              <span className={styles.staticWord}>software.</span>
            </span>
          </span>
        </span>
      </h1>
      <div className={styles.pauseArea} data-ready={hydrated || undefined}>
        <button className={"port-focus " + styles.pause} type="button"
          aria-label={reduced ? "Headline animation is off" : paused ? "Resume headline animation" : "Pause headline animation"}
          aria-disabled={reduced || undefined}
          onClick={togglePlayback}>
          {!reduced && (paused ? <Play aria-hidden="true" size={15} /> : <Pause aria-hidden="true" size={15} />)}
          <span aria-hidden="true">{reduced ? "Animation off" : paused ? "Resume animation" : "Pause animation"}</span>
        </button>
      </div>
    </div>
  );
}
