import postgres from "postgres";

export function portfolioPostgres(url: string, max: number) {
  return postgres(url, {
    max,
    prepare: false,
    idle_timeout: 20,
    connect_timeout: 5,
    // Vercel Preview and Production must authenticate both the certificate
    // authority and the host, even if a provider URI suggests sslmode=require.
    ...(process.env.VERCEL_ENV === "preview" || process.env.VERCEL_ENV === "production"
      ? { ssl: "verify-full" as const }
      : {}),
  });
}
