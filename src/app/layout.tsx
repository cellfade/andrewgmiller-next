import type { Metadata, Viewport } from "next";
import { PublicAnalytics } from "@/components/public-analytics";
import { Fragment_Mono, Inter } from "next/font/google";
import { canonical, siteUrl } from "@/lib/seo";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const fragmentMono = Fragment_Mono({
  variable: "--font-fragment-mono",
  subsets: ["latin"],
  weight: "400",
  display: "swap",
});

export const viewport: Viewport = { colorScheme: "light dark" };

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: "Andrew Miller - Full-Stack Product Designer & Web Developer",
  description:
    "Andrew Miller is a full-stack product designer and web developer specializing in zero-to-one builds, brand strategy, and AI-native design.",
  alternates: {
    canonical: canonical("/"),
  },
  icons: {
    icon: "/source-assets/O3QipqmJz6dESj0l2XI09paHtI.png",
    apple: "/source-assets/iSTO8VwL7nG0iWXiSCz4haijjGw.png",
  },
  openGraph: {
    title: "Andrew Miller - Full-Stack Product Designer & Web Developer",
    description:
      "Portfolio of Andrew Miller, full-stack product designer, web developer, Framer creator, and AI-native builder.",
    url: siteUrl,
    siteName: "Andrew Miller",
    images: ["/source-assets/vY6PbSXVgtTNrbsEDO3QMhZM.jpeg"],
  },
  twitter: {
    card: "summary_large_image",
    title: "Andrew Miller - Full-Stack Product Designer & Web Developer",
    description:
      "Portfolio of Andrew Miller, full-stack product designer, web developer, Framer creator, and AI-native builder.",
    images: ["/source-assets/vY6PbSXVgtTNrbsEDO3QMhZM.jpeg"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${inter.variable} ${fragmentMono.variable} h-full antialiased`}
    >
      <head>
        {/* eslint-disable-next-line @next/next/no-sync-scripts -- Apply saved appearance before the first paint. */}
        <script src="/portfolio-theme.js" />
      </head>
      <body className="min-h-full bg-background text-foreground">
        {children}
        {process.env.VERCEL_ENV === "production" && process.env.PORTFOLIO_ANALYTICS !== "0" && <PublicAnalytics />}
      </body>
    </html>
  );
}
