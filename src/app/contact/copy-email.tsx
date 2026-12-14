"use client";

import { Check, Copy } from "lucide-react";
import { useRef, useState, useSyncExternalStore } from "react";

import styles from "./copy-email.module.css";

const subscribe = () => () => {};
const canCopy = () => typeof navigator.clipboard?.writeText === "function";
const serverSnapshot = () => false;

type Feedback = "idle" | "copied" | "unavailable";

export function CopyEmail({ email }: { email: string }) {
  const supported = useSyncExternalStore(subscribe, canCopy, serverSnapshot);
  const request = useRef(0);
  const [feedback, setFeedback] = useState<Feedback>("idle");
  const [usedPointer, setUsedPointer] = useState(false);

  async function copy(pointer: boolean) {
    const current = ++request.current;
    let outcome: Feedback;
    try {
      await navigator.clipboard.writeText(email);
      outcome = "copied";
    } catch {
      outcome = "unavailable";
    }
    if (current !== request.current) return;
    setUsedPointer(pointer);
    setFeedback(outcome);
  }

  return (
    <div className={styles.control} data-feedback={feedback}>
      {supported && <button
        type="button"
        className={styles.button}
        data-pointer={usedPointer || undefined}
        onClick={(event) => void copy(event.detail > 0)}
      >
        <span aria-hidden="true" className={styles.icons}>
          <Copy className={styles.copyIcon} size={15} />
          <Check className={styles.checkIcon} size={15} />
        </span>
        Copy email
      </button>}
      <span role="status" className={styles.status}>
        {feedback === "copied" && "Email address copied."}
        {feedback === "unavailable" && "Couldn’t copy. Select the address."}
      </span>
    </div>
  );
}
