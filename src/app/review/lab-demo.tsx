"use client";

import { useState } from "react";
import styles from "./review.module.css";

export function LabDemo() {
  const [split, setSplit] = useState(50);
  return (
    <div className={styles.labDemo}>
      <div className={styles.labPreview} aria-hidden="true">
        <div className={styles.labOriginal} />
        <div className={styles.labTreatment} style={{ clipPath: `inset(0 ${100 - split}% 0 0)` }} />
        <div className={styles.labSeam} style={{ transform: `translateX(${split}%)` }} />
        <div className={styles.labPreviewLabel}><span>Treatment</span><span>Original</span></div>
      </div>
      <div className={styles.labControls}>
        <label className={styles.labControlLabel} htmlFor="review-comparison">Show treatment</label>
        <span className={styles.labReadout}>{split}%</span>
        <input className={styles.labSlider} type="range" min="0" max="100" step="5" id="review-comparison" value={split}
          aria-valuetext={`${split}% treatment visible`} onChange={(event) => setSplit(event.currentTarget.valueAsNumber)} />
        <button className={styles.reset} type="button" onClick={() => setSplit(50)}>Reset</button>
      </div>
      <p className={styles.caption}>An illustrative swatch. No photo upload, tracking or live shader.</p>
    </div>
  );
}
