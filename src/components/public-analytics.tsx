"use client";

import { Analytics, type BeforeSend } from "@vercel/analytics/next";
import { usePathname } from "next/navigation";

const isStudio = (path: string) => path === "/studio" || path.startsWith("/studio/");

const beforeSend: BeforeSend = (event) => {
  if (isStudio(window.location.pathname)) return null;
  try {
    return isStudio(new URL(event.url, window.location.origin).pathname) ? null : event;
  } catch {
    return null;
  }
};

export function PublicAnalytics() {
  const pathname = usePathname();
  return pathname && !isStudio(pathname) ? <Analytics beforeSend={beforeSend} /> : null;
}
