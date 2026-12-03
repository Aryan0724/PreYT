import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/theme-provider";
import { AnalyticsScripts } from "@/components/telemetry/analytics-scripts";
import { PostHogProvider } from "./posthog-provider";
import PostHogPageView from "./posthog-pageview";
import { VisitorTracker } from "@/components/telemetry/visitor-tracker";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
};

export const metadata: Metadata = {
  metadataBase: new URL("https://preyt.integralgroups.in"),
  title: {
    default: "PreYT — Test YouTube Titles & Thumbnails Before You Upload (Free)",
    template: "%s | PreYT"
  },
  description: "PreYT is a YouTube content intelligence platform: research topics, evaluate video packaging, and make more informed content decisions with creator intelligence tools.",
  icons: {
    icon: [
      { url: '/favicon.ico?v=2', sizes: '48x48 32x32 16x16', type: 'image/x-icon' },
      { url: '/favicon-48x48.png?v=2', type: 'image/png', sizes: '48x48' },
      { url: '/favicon-96x96.png?v=2', type: 'image/png', sizes: '96x96' },
      { url: '/icon-192.png?v=2', type: 'image/png', sizes: '192x192' },
      { url: '/icon-512.png?v=2', type: 'image/png', sizes: '512x512' },
    ],
    apple: [
      { url: '/apple-icon.png?v=2', sizes: '180x180', type: 'image/png' },
    ],
    shortcut: '/favicon.ico?v=2',
  },
  openGraph: {
    title: "PreYT - YouTube Content Intelligence & Video Analysis",
    description: "Research YouTube topics, evaluate video packaging, and make more informed content decisions with PreYT's creator intelligence tools.",
    url: "https://preyt.integralgroups.in",
    siteName: "PreYT",
    locale: "en_US",
    type: "website",
    images: [
      {
        url: "/preyt-logo-dark.png",
        width: 1200,
        height: 630,
        alt: "PreYT YouTube Intelligence Platform",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "PreYT - YouTube Content Intelligence & Video Analysis",
    description: "Research YouTube topics, evaluate video packaging, and make more informed content decisions with PreYT's creator intelligence tools.",
    creator: "@preYTAI",
    images: ["/preyt-logo-dark.png"],
  },
  alternates: {
    canonical: "./",
    types: {
      "application/rss+xml": "/feed.xml",
    },
  },
  verification: {
    google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION || undefined,
    other: {
      "velzio-site-verification": "9a41f545f72b8759180f9ce34042fb65",
    },
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${inter.variable} font-sans antialiased bg-background text-foreground`} suppressHydrationWarning>
        <AnalyticsScripts />
        <ThemeProvider
          attribute="class"
          defaultTheme="light"
          forcedTheme="light"
          disableTransitionOnChange
        >
          <PostHogProvider>
            <PostHogPageView />
            <VisitorTracker />
            {children}
          </PostHogProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
