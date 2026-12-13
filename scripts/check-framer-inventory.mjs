import { readFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";

const publicOrigin = "https://andrewgmiller.com";
const unescapeXml = (value) => value.replaceAll("&amp;", "&").replaceAll("&lt;", "<")
  .replaceAll("&gt;", ">").replaceAll("&quot;", '"').replaceAll("&apos;", "'");

export function sitemapPaths(xml) {
  if (!/<urlset(?:\s|>)/i.test(xml)) throw new Error("Expected a sitemap URL set, not an index or HTML response.");
  const paths = [...new Set(Array.from(xml.matchAll(/<loc\s*>([^<]+)<\/loc\s*>/gi), ([, loc]) => {
    const url = new URL(unescapeXml(loc.trim()));
    if (url.origin !== publicOrigin || url.search || url.hash || url.username || url.password || url.pathname.startsWith("//")) {
      throw new Error("Unexpected location in the portfolio sitemap.");
    }
    return url.pathname;
  }))].sort();
  if (!paths.includes("/") || paths.length < 2) throw new Error("The portfolio sitemap is empty or missing its homepage.");
  return paths;
}

export function compareInventory(source, candidate, redirects = {}) {
  const paths = new Set(candidate);
  const missing = source.filter((path) => !paths.has(path));
  const invalid = [];
  for (const [from, to] of Object.entries(redirects)) {
    if (!source.includes(from) || paths.has(from) || !paths.has(to) || to === "/" || from === to) invalid.push(from);
  }
  return {
    missing: missing.filter((path) => !Object.hasOwn(redirects, path)),
    mapped: missing.filter((path) => Object.hasOwn(redirects, path)),
    invalid,
    added: candidate.filter((path) => !source.includes(path)),
  };
}

async function main([snapshot, base, redirectsFile, ...rest]) {
  if (!snapshot || !base || rest.length) {
    throw new Error("Usage: node scripts/check-framer-inventory.mjs <legacy-sitemap.xml> <candidate-origin> [redirects.json]");
  }
  const candidate = new URL(base);
  if (!["http:", "https:"].includes(candidate.protocol) || candidate.username || candidate.password ||
      candidate.pathname !== "/" || candidate.search || candidate.hash) {
    throw new Error("Provide a clean candidate origin without credentials or a path.");
  }
  const request = (path) => fetch(new URL(path, candidate), { redirect: "manual", signal: AbortSignal.timeout(15_000) });
  const sitemap = await request("/sitemap.xml");
  if (sitemap.status !== 200) throw new Error(`Candidate sitemap HTTP ${sitemap.status}; check preview access.`);
  const legacy = sitemapPaths(await readFile(snapshot, "utf8"));
  const current = sitemapPaths(await sitemap.text());
  const redirects = redirectsFile ? JSON.parse(await readFile(redirectsFile, "utf8")) : {};
  if (!redirects || typeof redirects !== "object" || Array.isArray(redirects)) throw new Error("Expected a JSON object of exact path-to-path redirects.");
  const result = compareInventory(legacy, current, redirects);
  const invalidRedirects = [];
  for (const from of result.mapped) {
    if (result.invalid.includes(from)) continue;
    const response = await request(from);
    await response.body?.cancel();
    const location = response.headers.get("location");
    const target = location ? new URL(location, candidate) : null;
    if (![301, 308].includes(response.status) || target?.href !== new URL(redirects[from], candidate).href) {
      invalidRedirects.push(from);
      continue;
    }
    const final = await request(redirects[from]);
    await final.body?.cancel();
    if (final.status !== 200) invalidRedirects.push(from);
  }
  console.log(JSON.stringify({ candidate: candidate.origin, legacyCount: legacy.length, candidateCount: current.length, ...result, invalidRedirects }, null, 2));
  if (result.missing.length || result.invalid.length || invalidRedirects.length) process.exitCode = 1;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main(process.argv.slice(2)).catch((error) => { console.error(error.message); process.exitCode = 2; });
}
