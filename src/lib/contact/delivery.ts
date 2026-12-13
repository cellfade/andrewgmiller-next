import { createHmac } from "node:crypto";
import { clientNetworkPrefix } from "../server/client-network";
import type { Sql } from "postgres";
import { portfolioPostgres } from "../server/postgres";

import type { ContactInput } from "./model";

const limitWindowMs = 15 * 60 * 1000;
const localBuckets = new Map<string, { windowStart: number; count: number }>();
let database: Sql | undefined;

export function contactConfiguration() {
  const webhook = process.env.CONTACT_WEBHOOK_URL;
  const token = process.env.CONTACT_WEBHOOK_TOKEN;
  const databaseUrl = process.env.CONTACT_RATE_DATABASE_URL;
  const development = process.env.NODE_ENV === "development";
  const bucketKey = process.env.CONTACT_BUCKET_KEY ?? (development ? token : undefined);
  if (!webhook || !token || token.length < 24 || token.length > 512 || /[\r\n]/.test(token) ||
      !bucketKey || bucketKey.length < 32 || (!databaseUrl && !development) ||
      (!development && bucketKey === token)) return null;
  try {
    const url = new URL(webhook);
    const localWebhook = development && url.protocol === "http:" && ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname);
    if ((!localWebhook && url.protocol !== "https:") || url.username || url.password || url.hash || url.search) return null;
    return { url, token, bucketKey, databaseUrl };
  } catch {
    return null;
  }
}

type Configuration = NonNullable<ReturnType<typeof contactConfiguration>>;

function anonymousBucket(token: string, group: string, identifier: string) {
  return createHmac("sha256", token).update(`portfolio-contact:${group}:${identifier}`).digest("hex");
}

export async function allowContact(cfg: Configuration, email: string, forwardedFor: string | null) {
  const ip = process.env.VERCEL === "1" ? clientNetworkPrefix(forwardedFor) : null;
  const limits = [
    { key: "global", max: 15 },
    { key: anonymousBucket(cfg.bucketKey, "email", email.toLowerCase()), max: 3 },
    ...(ip ? [{ key: anonymousBucket(cfg.bucketKey, "ip", ip), max: 5 }] : []),
  ];
  const windowStart = Math.floor(Date.now() / limitWindowMs) * limitWindowMs;
  if (!cfg.databaseUrl) {
    // Local development only. Hosted instances share Postgres limits.
    for (const [key, entry] of localBuckets) if (entry.windowStart < windowStart) localBuckets.delete(key);
    if (limits.some(({ key, max }) => (localBuckets.get(key)?.count ?? 0) >= max)) return false;
    for (const { key } of limits) localBuckets.set(key, { windowStart, count: (localBuckets.get(key)?.count ?? 0) + 1 });
    return true;
  }

  const sql = database ??= portfolioPostgres(cfg.databaseUrl, 2);
  const window = new Date(windowStart);
  class Limited extends Error {}
  try {
    await sql.begin(async (tx) => {
      // Consistent ordering avoids lock inversion. If any bucket is full the entire transaction rolls back.
      for (const { key, max } of limits.sort((a, b) => a.key.localeCompare(b.key))) {
        const reserved = await tx`
          insert into portfolio_contact_limits (bucket, window_start, attempts)
          values (${key}, ${window}, 1)
          on conflict (bucket, window_start) do update set attempts = portfolio_contact_limits.attempts + 1
          where portfolio_contact_limits.attempts < ${max}
          returning attempts
        `;
        if (!reserved.length) throw new Limited();
      }
    });
    return true;
  } catch (error) {
    if (error instanceof Limited) return false;
    throw error;
  }
}

export async function deliverContact(cfg: Configuration, input: ContactInput, transport: typeof fetch = fetch) {
  const response = await transport(cfg.url, {
    method: "POST",
    redirect: "error",
    cache: "no-store",
    signal: AbortSignal.timeout(5_000),
    headers: {
      Authorization: `Bearer ${cfg.token}`,
      "Content-Type": "application/json",
      "Cache-Control": "no-store",
    },
    body: JSON.stringify({ event: "portfolio.contact", ...input }),
  });
  await response.body?.cancel().catch(() => undefined);
  if (!response.ok) throw new Error("Contact transport did not acknowledge the message.");
}
