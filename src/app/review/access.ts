type ReviewEnvironment = Partial<Record<"VERCEL_ENV" | "VERCEL" | "NODE_ENV" | "PORTFOLIO_REVIEW", string>>;

/** Review routes exist only on protected deployment previews or opted-in local dev. */
export function reviewAllowed(environment: ReviewEnvironment = process.env) {
  if (environment.VERCEL_ENV) return environment.VERCEL_ENV === "preview";
  return environment.NODE_ENV === "development" && environment.VERCEL !== "1" && environment.PORTFOLIO_REVIEW === "1";
}
