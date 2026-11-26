import type { MetadataRoute } from "next"

/**
 * Single source of truth for /robots.txt.
 *
 * Do not add a public/robots.txt: a static file there shadows this route and
 * the two drift apart (that is exactly what happened before this audit).
 *
 * Disallow values are prefixes. `/dashboard` covers `/dashboard` and every
 * child route, so the trailing slash is intentionally omitted.
 */
const PRIVATE_PATHS = [
  "/api",
  "/dashboard",
  "/onboarding",
  "/admin",
  "/login",
  "/signup",
  "/register",
  "/spec",
]

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: PRIVATE_PATHS,
      },
      {
        // Search engines: make the allow explicit so a crawler audit can see
        // that Googlebot and Bingbot are not accidentally caught by a
        // third-party rule. The wildcard rule already covers them.
        userAgent: ["Googlebot", "Bingbot"],
        allow: "/",
        disallow: PRIVATE_PATHS,
      },
      {
        // AI search and assistant crawlers. OAI-SearchBot controls ChatGPT
        // Search eligibility; GPTBot is the separate training control. Both
        // are allowed on public content and blocked from private surfaces.
        userAgent: [
          "OAI-SearchBot",
          "GPTBot",
          "ChatGPT-User",
          "PerplexityBot",
          "ClaudeBot",
          "Google-Extended",
          "Applebot-Extended",
        ],
        allow: "/",
        disallow: PRIVATE_PATHS,
      },
    ],
    sitemap: "https://preyt.integralgroups.in/sitemap.xml",
  }
}
