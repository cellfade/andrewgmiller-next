export type SearchEntry = Readonly<{
  path: string;
  title: string;
  category: "Page" | "Work" | "Design engineering" | "Resource";
  summary: string;
  aliases?: readonly string[];
}>;

export function normalizeSearch(value: string) {
  return value.normalize("NFKD").replace(/\p{M}/gu, "").toLowerCase()
    .replace(/\band\b|&/gu, " ").replace(/[^\p{L}\p{N}]+/gu, " ").trim().replace(/\s+/gu, " ");
}

function score(entry: SearchEntry, phrase: string, words: string[]) {
  const title = normalizeSearch(entry.title);
  const aliases = [...(entry.aliases ?? [])].map(normalizeSearch);
  if (title === phrase) return 1000;
  if (aliases.includes(phrase)) return 850;
  if (title.startsWith(phrase)) return 700;
  if (title.includes(phrase)) return 600;
  const titleWords = title.split(" ");
  const aliasWords = aliases.flatMap((alias) => alias.split(" "));
  const summaryWords = normalizeSearch(`${entry.category} ${entry.summary}`).split(" ");
  let points = 0;
  for (const word of words) {
    if (titleWords.includes(word)) points += 12;
    else if (aliasWords.includes(word)) points += 9;
    else if (word.length >= 2 && titleWords.some((part) => part.startsWith(word))) points += 6;
    else if (summaryWords.includes(word)) points += 3;
    else if (word.length >= 3 && [...aliasWords, ...summaryWords].some((part) => part.startsWith(word))) points += 1;
    else return 0;
  }
  return Math.min(500, points);
}

// Offer a compact, deterministic typo recovery only for a single long
// token and only when ordinary spelling, titles and aliases found nothing.
function oneEdit(a: string, b: string) {
  if (Math.abs(a.length - b.length) > 1 || a === b) return false;
  if (a.length > b.length) return oneEdit(b, a);
  let i = 0;
  while (i < a.length && a[i] === b[i]) i++;
  if (a.length !== b.length) return a.slice(i) === b.slice(i + 1);
  if (a.slice(i + 1) === b.slice(i + 1)) return true;
  return a[i] === b[i + 1] && b[i] === a[i + 1] && a.slice(i + 2) === b.slice(i + 2);
}

export function rankSearch(entries: readonly SearchEntry[], query: string) {
  const phrase = normalizeSearch(query.slice(0, 120));
  if (!phrase) return [];
  const words = [...new Set(phrase.split(/\s+/u))];
  const direct = entries
    .map((entry, order) => ({ entry, order, score: score(entry, phrase, words) }))
    .filter((match) => match.score > 0)
    .sort((a, b) => b.score - a.score || a.order - b.order)
    .map(({ entry }) => entry);
  if (direct.length || words.length !== 1 || phrase.length < 7 || phrase.length > 32) return direct;
  return entries.filter((entry) =>
    [entry.title, ...(entry.aliases ?? [])].some((label) =>
      normalizeSearch(label).split(" ").some((part) => part.length >= 7 && oneEdit(phrase, part))
    )
  );
}
