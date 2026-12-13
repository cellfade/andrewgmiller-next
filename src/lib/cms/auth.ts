import { createHash, createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

const cookieName = "agm-studio-session";
const lifespan = 8 * 60 * 60;

function ownerKey() {
  const key = process.env.CMS_OWNER_KEY;
  return key && key.length >= 32 ? key : undefined;
}

export function authConfigured() {
  return Boolean(ownerKey());
}

function digest(value: string) {
  return createHash("sha256").update(value).digest();
}

function sign(value: string, key: string) {
  return createHmac("sha256", key).update(`agm-studio-session-v1:${value}`).digest("base64url");
}

export async function hasStudioSession() {
  const key = ownerKey();
  if (!key) return false;
  const token = (await cookies()).get(cookieName)?.value;
  if (!token || !/^\d{10}\.[A-Za-z0-9_-]{22}\.[A-Za-z0-9_-]{43}$/.test(token)) return false;
  const [expiry, nonce, signature] = token.split(".");
  if (Number(expiry) <= Math.floor(Date.now() / 1000)) return false;
  return timingSafeEqual(digest(signature), digest(sign(`${expiry}.${nonce}`, key)));
}

export async function createStudioSession(candidate: string) {
  const key = ownerKey();
  if (!key || candidate.length > 512 || !timingSafeEqual(digest(candidate), digest(key))) return false;
  const expiry = Math.floor(Date.now() / 1000) + lifespan;
  const data = `${expiry}.${randomBytes(16).toString("base64url")}`;
  (await cookies()).set(cookieName, `${data}.${sign(data, key)}`, {
    httpOnly: true,
    sameSite: "strict",
    secure: process.env.NODE_ENV === "production",
    path: "/studio",
    maxAge: lifespan,
  });
  return true;
}

export async function deleteStudioSession() {
  (await cookies()).set(cookieName, "", {
    httpOnly: true,
    sameSite: "strict",
    secure: process.env.NODE_ENV === "production",
    path: "/studio",
    maxAge: 0,
  });
}
