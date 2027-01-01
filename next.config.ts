import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  typescript: {
    ignoreBuildErrors: true,
  },
  // inlineCss was inlining ~171 KB of stylesheet into every document, which made
  // /blog a 1 MB HTML response and starved crawl budget (Search Console had not
  // recrawled /blog since 2026-08-05). Keep CSS as a cacheable external file.
  experimental: {},
  // PostHog reverse-proxy: the SDK posts to /ingest so no ad-blocker hostname is needed.
  skipTrailingSlashRedirect: true,
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "i.pravatar.cc" },
      { protocol: "https", hostname: "picsum.photos" },
      { protocol: "https", hostname: "images.unsplash.com" },
      { protocol: "https", hostname: "i.ytimg.com" },
      { protocol: "https", hostname: "yt3.ggpht.com" },
      { protocol: "https", hostname: "yt3.googleusercontent.com" },
      { protocol: "https", hostname: "lh3.googleusercontent.com" },
      { protocol: "https", hostname: "*.googleusercontent.com" },
      { protocol: "https", hostname: "*.ggpht.com" },
      { protocol: "https", hostname: "*.ytimg.com" },
    ],
  },
  async redirects() {
    return [
      {
        source: "/privacy",
        destination: "/legal/privacy",
        permanent: true,
      },
      {
        source: "/terms",
        destination: "/legal/terms",
        permanent: true,
      },
      {
        source: "/cookies",
        destination: "/legal/cookies",
        permanent: true,
      },
      {
        source: "/product",
        destination: "/features",
        permanent: true,
      },
      {
        source: "/resources",
        destination: "/blog",
        permanent: true,
      },
      {
        source: "/about/data",
        destination: "/intelligence",
        permanent: true,
      },
      {
        source: "/help",
        destination: "/help-center",
        permanent: true,
      },
      {
        source: "/register",
        destination: "/signup",
        permanent: true,
      },
      {
        source: "/guides",
        destination: "/blog",
        permanent: true,
      },
      {
        // The 2026 CTR report was published twice: a legacy blog page and the
        // benchmark page. They were near-identical and both indexable. Keep the
        // benchmark URL as the canonical report and send the old URL there.
        source: "/blog/yt-thumbnail-ctr-benchmark-report-2026",
        destination: "/benchmark/yt-thumbnail-ctr-report",
        permanent: true,
      },
      {
        // Near-duplicate truncation post. The custom /blog/youtube-title-cut-off
        // page is the stronger canonical resource; redirect the overlapping slug.
        source: "/blog/mobile-viewport-truncation-youtube-titles",
        destination: "/blog/youtube-title-cut-off",
        permanent: true,
      },
      {
        source: "/sitemap-main.xml",
        destination: "/sitemap.xml",
        permanent: true,
      },
      {
        // Search Console reported these as 404s that Google had crawled. The
        // posts live under /blog/; send the bare slugs there instead of a 404.
        source: "/why-are-my-youtube-views-dropping",
        destination: "/blog/why-are-my-youtube-views-dropping",
        permanent: true,
      },
      {
        source: "/why-is-my-new-youtube-video-not-getting-views",
        destination: "/blog/why-is-my-new-youtube-video-not-getting-views",
        permanent: true,
      },
      // Jan 2027 consolidation of overlapping posts (approved; each source
      // checked in Search Console to have no distinct clicking queries).
      {
        source: "/blog/how-to-improve-youtube-thumbnail-ctr",
        destination: "/blog/why-high-impressions-low-ctr-youtube",
        statusCode: 301,
      },
      {
        source: "/blog/what-is-the-best-youtube-title-length",
        destination: "/blog/youtube-title-cut-off",
        statusCode: 301,
      },
      {
        source: "/blog/youtube-title-character-counter",
        destination: "/youtube-title-character-counter",
        statusCode: 301,
      },
      {
        source: "/blog/how-to-choose-between-two-youtube-thumbnails",
        destination: "/blog/how-to-test-thumbnails-before-publishing",
        statusCode: 301,
      },
      {
        source: "/blog/youtube-thumbnail-a-b-test",
        destination: "/blog/how-to-test-thumbnails-before-publishing",
        statusCode: 301,
      },
      {
        source: "/blog/youtube-thumbnail-feed-preview",
        destination: "/tools/youtube-feed-preview",
        statusCode: 301,
      },
      {
        source: "/blog/what-is-an-outlier-video",
        destination: "/blog/how-to-find-outlier-youtube-videos",
        statusCode: 301,
      },
    ];
  },
  async headers() {
    return [
      {
        source: "/sitemap.xml",
        headers: [
          {
            key: "Content-Type",
            value: "application/xml; charset=utf-8",
          },
        ],
      },
      {
        source: "/sitemap_index.xml",
        headers: [
          {
            key: "Content-Type",
            value: "application/xml; charset=utf-8",
          },
        ],
      },
      {
        source: "/sitemap-main.xml",
        headers: [
          {
            key: "Content-Type",
            value: "application/xml; charset=utf-8",
          },
        ],
      },
      {
        source: "/_next/static/:path*",
        headers: [
          { key: "Access-Control-Allow-Origin", value: "*" },
          { key: "Access-Control-Allow-Methods", value: "GET, OPTIONS" },
        ],
      },
      {
        source: "/_next/image",
        headers: [
          { key: "Access-Control-Allow-Origin", value: "*" },
          { key: "Access-Control-Allow-Methods", value: "GET, OPTIONS" },
        ],
      },
      {
        source: "/:path*/opengraph-image",
        headers: [
          // These are image endpoints, not pages. Google was crawling them as
          // documents and filing them under "Crawled - currently not indexed".
          // noindex keeps them fetchable for social previews but out of the index.
          { key: "X-Robots-Tag", value: "noindex" },
        ],
      },
      {
        source: "/:path*/twitter-image",
        headers: [{ key: "X-Robots-Tag", value: "noindex" }],
      },
      {
        source: "/opengraph-image",
        headers: [{ key: "X-Robots-Tag", value: "noindex" }],
      },
      {
        source: "/twitter-image",
        headers: [{ key: "X-Robots-Tag", value: "noindex" }],
      },
      {
        source: "/:path*\\.(png|jpg|jpeg|gif|webp|svg|ico)",
        headers: [
          { key: "Access-Control-Allow-Origin", value: "*" },
          { key: "Cache-Control", value: "public, max-age=86400" },
        ],
      },
    ];
  },
  async rewrites() {
    return {
      beforeFiles: [],
      afterFiles: [
        {
          source: "/ingest/static/:path*",
          destination: "https://us-assets.i.posthog.com/static/:path*",
        },
        {
          source: "/ingest/:path*",
          destination: "https://us.i.posthog.com/:path*",
        },
      ],
      fallback: [],
    };
  },
};

export default nextConfig;
