// The published Framer script configures a 2s hold plus its queue overhead.
// Observed complete words held for about 2.37s in Chromium. Range-based
// natural delays become repeatable while keeping the typed/erased cadence.
export const heroWords = ["software.", "apps.", "websites."] as const;
export const heldWordMs = 2340;
const typingRhythm = [133, 148, 124, 156, 141, 127, 151, 137, 145] as const;
const deletingRhythm = [76, 66, 91, 77, 69, 84, 71, 89, 78] as const;
const betweenWordsMs = 280;

export type HeroFrame = {
  wordIndex: number;
  visibleCharacters: number;
  durationMs: number;
};

export const heroFrames: readonly HeroFrame[] = (() => {
  const frames: HeroFrame[] = [];
  // Render the first complete word on the server: no empty headline,
  // typing flash or layout shift while hydration catches up.
  heroWords.forEach((word, wordIndex) => {
    frames.push({ wordIndex, visibleCharacters: word.length, durationMs: heldWordMs });
    for (let count = word.length - 1; count >= 0; count--) {
      frames.push({
        wordIndex, visibleCharacters: count,
        durationMs: count === 0 ? betweenWordsMs : deletingRhythm[word.length - 1 - count],
      });
    }
    const nextIndex = (wordIndex + 1) % heroWords.length;
    for (let count = 1; count < heroWords[nextIndex].length; count++) {
      frames.push({ wordIndex: nextIndex, visibleCharacters: count, durationMs: typingRhythm[count] });
    }
  });
  return frames;
})();
