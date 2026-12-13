import { createHmac } from "node:crypto";
import { clientNetworkPrefix } from "../server/client-network.ts";
import type { Sql } from "postgres";
import { portfolioPostgres } from "../server/postgres.ts";

export const studioLoginMaxAttempts = 5;
export const studioLoginWindowMs = 15 * 60 * 1000;

type Decision = "allowed" | "limited" | "unavailable";

let sql: Sql | undefined;
let development: { expiresAt: number; attempts: number } | undefined;

export const studioClientPrefix = clientNetworkPrefix;

export function studioLoginBucket(prefix: string, secret: string) {
  return createHmac("sha256", secret).update(`agm-studio-login-rate-v1:${prefix}`).digest("hex");
}

export function studioDevelopmentAttempt(now: number): Decision {
  if (!development || development.expiresAt <= now) {
    development = { expiresAt: now + studioLoginWindowMs, attempts: 0 };
  }
  if (development.attempts >= studioLoginMaxAttempts) return "limited";
  development.attempts += 1;
  return "allowed";
}

export async function consumeStudioLoginAttempt(trustedHeader: string | null): Promise<Decision> {
  if (process.env.NODE_ENV === "development") return studioDevelopmentAttempt(Date.now());
  const dbUrl = process.env.CMS_DATABASE_URL;
  const key = process.env.CMS_OWNER_KEY;
  // This deployment relies only on Vercel's edge-controlled value. Never
  // accept the generic X-Forwarded-For or a client-supplied fallback.
  const prefix = process.env.VERCEL === "1" && studioClientPrefix(trustedHeader);
  if (!dbUrl || !key || key.length < 32 || !prefix) return "unavailable";
  const bucket = studioLoginBucket(prefix, key);

  try {
    const db = sql ??= portfolioPostgres(dbUrl, 1);
    const [row] = await db<{ attempts: number }[]>`
      insert into portfolio_studio_login_limits (bucket, attempts, expires_at)
      values (${bucket}, 1, now() + (${studioLoginWindowMs}::integer * interval '1 millisecond'))
      on conflict (bucket) do update
      set attempts = case when portfolio_studio_login_limits.expires_at <= now()
          then 1 else portfolio_studio_login_limits.attempts + 1 end,
        expires_at = case when portfolio_studio_login_limits.expires_at <= now()
          then excluded.expires_at else portfolio_studio_login_limits.expires_at end
      where portfolio_studio_login_limits.expires_at <= now()
        or portfolio_studio_login_limits.attempts < ${studioLoginMaxAttempts}
      returning attempts
    `;
    return row ? "allowed" : "limited";
  } catch {
    console.error("Portfolio CMS: login protection is unavailable.");
    return "unavailable";
  }
}
