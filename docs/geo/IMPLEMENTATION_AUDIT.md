# PreYT GEO / AI-Search Implementation Audit

**Run 1 â€” Steps 0â€“13: repository, crawler, Cloudflare and Vercel audit**
**Date:** 27 November 2026
**Branch:** `feature/geo-ai-search-optimization`
**Site:** https://preyt.integralgroups.in
**Repo:** `D:\research\diamond-intelligence-next` (`Aryan0724/yt-ml`)

This document records what was checked, what was changed, what passed, and what is still blocked. A step is only marked complete when its verification passed. Code being written is not treated as completion.

---

## 1. Environment and stack (verified, not assumed)

| Item | Verified value | How |
|---|---|---|
| Framework | Next.js `16.2.6` | `package.json`, build output |
| UI | React 19 | `package.json` |
| Hosting | Vercel | `Server: Vercel`, `X-Vercel-Id`, `X-Vercel-Cache` |
| DNS | `preyt.integralgroups.in` CNAME â†’ `d99418406dacfa33.vercel-dns-017.com` | `Resolve-DnsName` |
| DNS provider for zone | Cloudflare nameservers (`harley.ns.cloudflare.com`, `tia.ns.cloudflare.com`) | `Resolve-DnsName -Type NS integralgroups.in` |
| Cloudflare proxy for this host | **Off** â€” no `cf-ray` header, direct Vercel response | live headers |
| Published blog posts | 56 (`isPublished: true`) | `lib/blog-data.ts` |
| Sitemap URLs before Run 1 | 91 | live `/sitemap.xml` |
| Sitemap URLs after Run 1 | 92 | local build |
| API routes | 48 route handlers under `app/api` | route inventory |
| Page routes | 60 `page.tsx` files | route inventory |

**Important correction to the blueprint assumption:** Cloudflare is the DNS provider for `integralgroups.in`, but this subdomain is a DNS-only CNAME to Vercel. Cloudflare WAF, bot management, cache rules, and transform rules are **not** in the request path today. Any Cloudflare step that assumes proxying is blocked until the record is changed in the Cloudflare dashboard.

---

## 2. Baseline evidence (before changes)

### 2.1 Crawl access

| Check | Result |
|---|---|
| `robots.txt` | 200 |
| `sitemap.xml` | 200, `application/xml`, 91 URLs |
| Googlebot UA on `/`, `/blog`, `/robots.txt`, `/sitemap.xml` | 200 on all four |
| Bingbot UA on `/`, `/blog`, `/robots.txt`, `/sitemap.xml` | 200 on all four |
| `OAI-SearchBot` in robots | allowed |
| `GPTBot`, `ChatGPT-User`, `PerplexityBot`, `ClaudeBot`, `Google-Extended`, `Applebot-Extended` | allowed |
| `/llms.txt` | 200, 19,469 bytes, generated from 56 posts |
| `/feed.xml` | 200, `application/rss+xml`, 31,443 bytes |

### 2.2 Sitemap URL audit

All **91** URLs in the live sitemap were fetched and parsed:

- Non-200: **0**
- Missing canonical: **0**
- `noindex` in sitemap: **0**
- Canonical different from the sitemap URL: **0**

This is the strongest part of the current setup. The sitemap is not advertising broken or non-canonical URLs.

### 2.3 Private route behaviour

| Route | Before Run 1 |
|---|---|
| `/dashboard` | 307 â†’ `/login?redirect=%2Fdashboard` (proxy) |
| `/onboarding` | 307 â†’ login (proxy) |
| `/admin` | **200, indexable**, rendered the admin telemetry component |
| `/api/admin/overview` (no auth) | 401 |
| `/login`, `/signup` | 200, `noindex, follow` |
| `/register` | 308 â†’ `/signup` |

---

## 3. Blockers found and fixed in Run 1

### 3.1 Two robots.txt sources; the static one was winning

**Finding:** `app/robots.ts` and `public/robots.txt` both existed. The live file matched `public/robots.txt`, not the generated route. The static file allowed `/login`, `/signup`, and `/register` for AI crawlers while the wildcard rule disallowed them. `/admin` was disallowed by neither file.

**Fix:**
- Deleted `public/robots.txt`.
- Rewrote `app/robots.ts` as the single source of truth.
- Added explicit `Googlebot` / `Bingbot` groups.
- Added `/admin`, `/onboarding`, and `/spec` to the private list.
- Used prefix disallows (`/api`, `/dashboard`) so both the bare path and children are covered.

**Local verification:** `next start` serves the generated route; the output contains all private paths and the sitemap line.

### 3.2 Two llms.txt sources; the static one was stale

**Finding:** `public/llms.txt` (2,703 bytes) and `app/llms.txt/route.ts` (19,469 bytes live) both existed. The live response came from the route, but the duplicate static file was a stale, shorter map that still listed the benchmark report and omitted most posts. This is the same drift risk as robots.

**Fix:**
- Deleted `public/llms.txt`.
- Kept the generated route, which already derives every guide from `BLOG_POSTS`.
- Added the benchmark report to the generated file under a new `## Research` section.

**Local verification:** `/llms.txt` contains the benchmark URL and 56 blog URLs.

### 3.3 `/admin` was a public, indexable admin surface

**Finding:** `/admin` returned 200 with `<meta name="robots" content="index, follow">` and rendered `app/dashboard/admin/page.tsx` directly. The API behind it returns 401 without auth, but the route itself was indexable and outside the proxy matcher.

**Fix:**
- `app/admin/page.tsx` now redirects (307) to `/dashboard/admin`.
- `/dashboard/admin` is covered by the existing proxy and redirects unauthenticated visitors to `/login`.
- `/admin` is disallowed in robots.

**Local verification:** `/admin` â†’ 307 `/dashboard/admin` â†’ 307 `/login?redirect=%2Fdashboard%2Fadmin`.

**Still open:** the admin auth module contains a hardcoded master password and session secret. See Â§5.1. That is a credential-rotation task, not a routing task, and was not changed silently.

### 3.4 The CTR benchmark report was published twice

**Finding:**
- `/blog/yt-thumbnail-ctr-benchmark-report-2026` â€” 200, indexable, not in the sitemap, not in `BLOG_POSTS`, not linked from the blog index.
- `/benchmark/yt-thumbnail-ctr-report` â€” 200, indexable, not in the sitemap.
- The two pages were near-identical (same title, description, data, methodology; different canonical and breadcrumb).
- Both were absent from the sitemap, so neither was being actively submitted.

**Fix:**
- Added a permanent (308) redirect from the legacy blog URL to the benchmark URL in `next.config.ts`.
- Deleted the duplicate `app/blog/yt-thumbnail-ctr-benchmark-report-2026/page.tsx`.
- Added `/benchmark/yt-thumbnail-ctr-report` to `app/sitemap.ts`.

**Local verification:** legacy URL â†’ 308 â†’ benchmark URL; sitemap contains the benchmark URL and not the duplicate.

### 3.5 Broken breadcrumb to `/benchmark`

**Finding:** the benchmark page's `BreadcrumbSchema` included `{ name: "Benchmark", url: "/benchmark" }`, but `/benchmark` returns 404.

**Fix:** removed the dead breadcrumb item. The structured data now goes Home â†’ report.

**Local verification:** built HTML no longer contains `"url":"/benchmark"`.

### 3.6 Stale and incomplete sitemap metadata

**Finding:**
- Most static routes had `lastModified: 2026-11-11`, even though the site changed after that date.
- `/pricing` used `new Date()` while everything else was frozen.
- Niche and category pages used `2026-11-03`.
- The benchmark report was missing.
- `sitemap_index.xml` had a hardcoded `2026-10-30` lastmod.

**Fix:**
- Added one `LAST_UPDATED = 2026-11-27` constant for static pages, niche pages, and category pages.
- Kept per-post dates from `post.updatedAt || post.publishedAt`.
- Added the benchmark URL.
- `sitemap_index.xml` now emits a build-time lastmod.

**Local verification:** sitemap has 92 URLs; static lastmod is `2026-11-27T00:00:00.000Z`; benchmark present; duplicate absent.

### 3.7 Dead Vercel cron

**Finding:** `vercel.json` scheduled `/api/cron/reset-credits` daily, but there is no `app/api/cron` directory and no such route. The cron was hitting a 404 every day.

**Fix:** removed the dead cron entry. `vercel.json` is now `{}`. If credit resets are still wanted, the route must be implemented first and the cron restored with a secret check.

---

## 4. Step status â€” Run 1 (Steps 0â€“13)

The titles below are the audit themes for this run. A step is not complete unless the verification column passed.

| Step | Theme | Status | Evidence / blocker |
|---:|---|---|---|
| 0 | Branch, baseline type check, baseline lint | **COMPLETED** | Branch created; `npx tsc --noEmit` clean before and after. Lint baseline is not clean (926 problems / 453 errors), mostly pre-existing `no-explicit-any`. |
| 1 | Repository and stack verification | **COMPLETED** | Next.js 16.2.6, React 19, Vercel, Cloudflare DNS-only. See Â§1. |
| 2 | Route inventory (public vs private) | **COMPLETED** | 60 page routes, 48 API routes. See Â§1 and Â§2.3. |
| 3 | Metadata and canonical audit | **COMPLETED** | All 91 sitemap URLs had a canonical; 0 mismatches. Root `metadataBase` is correct. |
| 4 | robots.txt audit | **COMPLETED** | Two-source conflict found and fixed; generated route verified locally. |
| 5 | sitemap.xml audit | **COMPLETED** | 91/91 URLs 200, 0 noindex, 0 canonical mismatch; missing benchmark and stale lastmod fixed. |
| 6 | AI crawler access | **COMPLETED** | `OAI-SearchBot`, `GPTBot`, `ChatGPT-User`, `PerplexityBot`, `ClaudeBot`, `Google-Extended`, `Applebot-Extended` allowed; private paths blocked. Verified live after deploy. |
| 7 | Googlebot / Bingbot crawl simulation | **COMPLETED** | Both UAs returned 200 on `/`, `/blog`, `/robots.txt`, `/sitemap.xml`. |
| 8 | Private route protection | **PARTIAL** | `/dashboard`, `/onboarding`, `/api/admin/*` protected. `/admin` fixed by redirect. **Hardcoded admin credentials remain** (Â§5.1). |
| 9 | Structured data baseline | **COMPLETED (baseline)** | Breadcrumb JSON-LD present; dead `/benchmark` item fixed. Full schema audit belongs to Run 2. |
| 10 | Cloudflare configuration audit | **BLOCKED** | No Cloudflare proxy on this host; dashboard access required to change. See Â§5.2. |
| 11 | Vercel configuration audit | **COMPLETED (audit + dead cron fix)** | Cache/HSTS/domain verified; dead cron removed. Project-level settings and deployment protection still need dashboard access. |
| 12 | Search Console / Bing Webmaster verification | **COMPLETED** | Both properties were already verified and API-reachable. GSC service account `preyt-gsc@preyt-seo.iam.gserviceaccount.com` is `siteOwner` on `sc-domain:preyt.integralgroups.in`; Bing API key works on `https://preyt.integralgroups.in/`. See Â§5.3. |
| 13 | Baseline documentation and blocker register | **COMPLETED** | This document plus `IMPLEMENTATION_LOG.md`. |

---

## 5. Unresolved problems and exact blockers

### 5.1 CRITICAL â€” hardcoded admin credentials in source

`app/api/admin/auth/route.ts` contains:

- a hardcoded master password,
- a hardcoded session secret,
- a hardcoded PIN list with an env fallback,
- a whitelist of admin emails.

This is a committed secret. If the repository is public, the admin surface must be treated as compromised until the password and session secret are rotated. Changing this code without setting the environment variables first would lock the owner out, so it was not changed in Run 1.

**Required action (owner):**
1. Rotate the admin password and session secret.
2. Set `ADMIN_MASTER_PASSWORD`, `ADMIN_MASTER_PIN`, and `ADMIN_SESSION_SECRET` in Vercel â†’ Project â†’ Settings â†’ Environment Variables (Production and Preview).
3. Remove the hardcoded values and the `"aryan0724"` fallbacks from `app/api/admin/auth/route.ts`.
4. Invalidate existing `preyt_admin_session` cookies by changing the secret.
5. Re-test: `/api/admin/overview` without a cookie must stay 401; with the new session it must return 200.

This is not marked complete. It is a security blocker independent of GEO.

### 5.2 Cloudflare proxy is off

**Evidence:** `preyt.integralgroups.in` is a CNAME to `d99418406dacfa33.vercel-dns-017.com`; responses carry `Server: Vercel` and no `cf-ray`.

**Consequence:** Cloudflare WAF, bot fight mode, cache rules, transform rules, and AI-crawler controls are not applied. Any blueprint step that assumes Cloudflare is in front of the site is not executable in the current architecture.

**Owner action (choose one):**
- **Option A â€” keep direct-to-Vercel (recommended unless there is a specific Cloudflare need).** Do nothing; document that Cloudflare is DNS-only. Vercel already provides TLS, HSTS, and edge caching.
- **Option B â€” proxy through Cloudflare.** In the Cloudflare dashboard, change the `preyt` CNAME to proxied (orange cloud). Then re-test: `cf-ray` should appear, Vercel should still serve the origin, and SSL/TLS mode must be Full (strict). Watch for double-cache and redirect-loop issues. This requires dashboard ownership.

No Cloudflare change was made.

### 5.3 Search Console and Bing Webmaster verification

**Corrected 2026-11-27.** The earlier "BLOCKED" verdict in this section was wrong: it looked for verification meta tags and repo-local code, and missed the working credentials that live outside the repo at `D:\research\gsc-key.json` + `gsc-client.js` and `D:\research\bing-key.txt` + `bing-client.js`.

**Verified access:**
- `gsc-client.js sites` returns `sc-domain:preyt.integralgroups.in` with `permissionLevel: siteOwner` (service account `preyt-gsc@preyt-seo.iam.gserviceaccount.com`).
- `gsc-client.js sitemaps` returns `https://preyt.integralgroups.in/sitemap.xml`, `errors: 0`, `warnings: 0`.
- `bing-client.js sites` returns `https://preyt.integralgroups.in/` with `IsVerified: true`.
- The GSC UI is also reachable in the user's Chrome session (property `integralgroups.in`, account `aryantiwari0724@gmail.com`).

**Crawl and index findings (same date, via URL Inspection API + UI):**

| Measurement | Result |
|---|---|
| Manual actions | **None** ("No issues detected") |
| Pages indexed | 117 |
| Pages not indexed | 44 (22 "Crawled - currently not indexed", 10 404, 5 redirect, 3 noindex, 2 robots, 2 canonical) |
| Homepage last crawl | 2026-11-21 |
| `/blog` last crawl | **2026-08-05** (four months stale) |
| 19 newest posts (2026-11-27) | **all "URL is unknown to Google"** |
| Posts crawled 2026-11-01/06/16 | indexed (`PASS`, `Submitted and indexed`) |
| Sitemap referral for new URLs | **"No referring sitemaps detected"** |

**Root cause found:** every document shipped ~171 KB of inline CSS because `next.config.ts` had `experimental.inlineCss: true`, making `/blog` a 1,020 KB HTML response. Google had not recrawled the blog hub since August, so the 19 new URLs had no discovery path (no sitemap referral, no crawled referring page).

**Actions taken:**
1. Removed `experimental.inlineCss`; CSS is now a cacheable 169 KB immutable file. Live `/blog` dropped 1,020 KB → 502 KB.
2. Added 308 redirects for `/why-are-my-youtube-views-dropping` and `/why-is-my-new-youtube-video-not-getting-views` (both were crawled as 404).
3. Resubmitted the sitemap (`PUT` 204) after the deploy.
4. Requested indexing in the GSC UI for 12 of the 19 URLs; Google's daily quota was then exhausted. The remaining 7 are queued for the next quota window.
5. Submitted all 19 URLs to Bing (`SubmitUrlBatch` 200) and pinged IndexNow (200).

**Still open:** the remaining 7 URL-inspection requests, and Google's actual crawl of the 19 URLs. Neither can be forced faster than Google's queue.

### 5.4 Type and lint baseline is not clean

- `next.config.ts` has `typescript.ignoreBuildErrors: true`.
- `npx tsc --noEmit` is clean, so the flag is currently masking nothing new.
- `npx eslint app components lib` reports 926 problems (453 errors, 473 warnings), mostly `@typescript-eslint/no-explicit-any`.
- The benchmark page has pre-existing `react/no-unescaped-entities` errors.

This does not block the GEO work, but it weakens the safety net. It should be reduced before larger content or component changes.

### 5.5 Content and conversion issues deferred to Run 2

These were observed during the route audit and are intentionally **not** changed in Run 1:

- Seven legacy posts have their own hand-built page that shadows `app/blog/[slug]/page.tsx`:
  `is-my-youtube-thumbnail-good`, `is-thumbnail-tester-safe`, `why-high-impressions-low-ctr-youtube`, `youtube-thumbnail-blurry-on-mobile`, `youtube-thumbnail-contrast`, `youtube-thumbnail-score-meaning`, `youtube-title-cut-off`.
  They have canonicals and tools, but they do not use the newer `BlogToolCta`, `BlogSidebarCta`, or `EmailCaptureForm` components. The shared template's funnel does not reach them.
- `/help-center` is `noindex` and still contains â€œbeing builtâ€ copy while presenting a knowledge-base navigation. It needs a single verified feature/plan source of truth before it can be indexed or rewritten.
- `/intelligence` contains predictive claims (CTR lifts, confidence intervals) that need source-code or ML-pipeline evidence, or a rewrite as heuristics.
- `/waitlist` is indexable and canonical but absent from the sitemap. Decide whether it is a public landing page (add to sitemap) or a conversion form (noindex).
- `/manifest.webmanifest` returns 404. Not a GEO blocker.
- `/llms-full.txt` returns 404. Optional; not required by Google or Bing.

---

## 6. Files changed in Run 1

| File | Change |
|---|---|
| `app/robots.ts` | Rewritten as the single robots source; added Googlebot/Bingbot groups, `/admin`, `/onboarding`, `/spec`. |
| `public/robots.txt` | Deleted (was shadowing the generated route). |
| `app/llms.txt/route.ts` | Added the benchmark report under `## Research`. |
| `public/llms.txt` | Deleted (stale duplicate). |
| `app/sitemap.ts` | Added benchmark URL; replaced stale hardcoded dates with `LAST_UPDATED`; kept per-post dates. |
| `app/sitemap_index.xml/route.ts` | Lastmod is now build-time. |
| `app/admin/page.tsx` | Redirects to protected `/dashboard/admin` instead of rendering the admin UI publicly. |
| `app/benchmark/yt-thumbnail-ctr-report/page.tsx` | Removed the dead `/benchmark` breadcrumb item. |
| `app/blog/yt-thumbnail-ctr-benchmark-report-2026/page.tsx` | Deleted; the URL now 308s to the benchmark report. |
| `next.config.ts` | Added the benchmark 308 redirect. |
| `vercel.json` | Removed the dead `/api/cron/reset-credits` cron. |

**Not committed:** the pre-existing uncommitted WIP in `app/api/creator/*`, `app/dashboard/*`, `components/dashboard/*`, `lib/*`, `backend/storage/visitor_events.json`, `tsconfig.tsbuildinfo`, and the untracked keyword/SERP scripts. Those are the user's work in progress.

---

## 7. Verification commands and results

### Local production build

```
npm run build   # passed; /robots.txt, /sitemap.xml, /llms.txt, /sitemap_index.xml generated
npx tsc --noEmit  # clean
```

### Local `next start` checks

| Check | Result |
|---|---|
| `/robots.txt` | Generated route; includes `/admin`, `/spec`, Googlebot/Bingbot/AI groups, sitemap line |
| `/sitemap.xml` | 92 URLs; benchmark present; duplicate absent; lastmod `2026-11-27` |
| `/llms.txt` | Benchmark present; 56 blog URLs |
| `/admin` | 307 â†’ `/dashboard/admin` |
| `/dashboard/admin` | 307 â†’ `/login?redirect=%2Fdashboard%2Fadmin` |
| `/blog/yt-thumbnail-ctr-benchmark-report-2026` | 308 â†’ `/benchmark/yt-thumbnail-ctr-report` |
| `/benchmark/yt-thumbnail-ctr-report` | 200; canonical correct; no `/benchmark` breadcrumb |
| `/sitemap_index.xml` | Valid index; build-time lastmod |

### Production (verified 2026-11-27 after Vercel deploy)

| Check | Live result |
|---|---|
| `/robots.txt` | 200, 753 bytes; generated rules include `/admin`, `/spec`, Googlebot/Bingbot and AI groups |
| `/sitemap.xml` | 200, 92 URLs; benchmark present; duplicate absent; static lastmod `2026-11-27T00:00:00.000Z` |
| Full sitemap crawl | 92/92 URLs 200; 0 missing canonical; 0 `noindex`; 0 canonical mismatch |
| `/llms.txt` | 200, 19,680 bytes; benchmark present; 56 blog URLs |
| `/admin` | 307 â†’ `/dashboard/admin` â†’ 307 â†’ `/login?redirect=%2Fdashboard%2Fadmin`; final 200 `noindex, follow` |
| `/blog/yt-thumbnail-ctr-benchmark-report-2026` | 308 â†’ `/benchmark/yt-thumbnail-ctr-report` |
| `/benchmark/yt-thumbnail-ctr-report` | 200; self-canonical; no `/benchmark` breadcrumb |
| Googlebot UA on `/`, `/blog`, `/robots.txt`, `/sitemap.xml`, `/llms.txt` | 200 on all five |
| Bingbot UA on the same five | 200 on all five |
| `/dashboard` | 307 â†’ `/login?redirect=%2Fdashboard` |
| Cloudflare proxy | still off (no `cf-ray`); unchanged |

---

## 8. What â€œdoneâ€ means for Run 1

Run 1 is **done for the technical discovery scope** because every code-level check passed locally and in production:

1. Deployed to production on `main` (`66ecae8`). âœ…
2. Live `/robots.txt` serves the generated rules, not the old static file. âœ…
3. Live `/sitemap.xml` has 92 URLs and includes the benchmark report. âœ…
4. Live `/llms.txt` includes the benchmark report and all 56 guides. âœ…
5. Live `/admin` redirects to `/dashboard/admin` and then to login. âœ…
6. Live legacy benchmark URL returns 308 to the canonical benchmark report. âœ…
7. Live Googlebot and Bingbot requests return 200 on all key URLs. âœ…
8. Full 92-URL crawl audit: 0 non-200, 0 missing canonical, 0 noindex, 0 canonical mismatch. âœ…

Run 1 is **not** a clean bill of health for the whole site. These owner actions are still outstanding:

- Rotate the hardcoded admin password and session secret (Â§5.1). **Critical.**
- Decide whether to keep Cloudflare DNS-only or proxy the host (Â§5.2).
- Verify Google Search Console and Bing Webmaster Tools, then submit the sitemap (Â§5.3).
- Resolve the deferred content issues in Run 2 (Â§5.5).

The correct status is: **technical discovery blockers fixed and verified in production; security and account-level blockers remain.**

---

## Run 2 - Content library audit and product consistency (2026-11-27)

### A5.5 update (previously deferred)

| Item | Status | Evidence / action |
|---|---|---|
| `/intelligence` predictive claims | **Fixed (page)** | Rewrote `app/intelligence/page.tsx` to remove CTR prediction, +/-4.2% confidence interval, 28%/45% lift claims, and closed-loop telemetry. Page now states heuristic checks and evidence boundaries. Code-level `predicted_ctr` fallback fields still exist in `app/api/creator/compare/route.ts` and need API/consumer review before removal. |
| Free-audit allowance reconciliation | **Audited/fixed where found** | No "3 audits/month" or user credit allowance claim found in app/components/content. Pricing states "free during early access, no card, no seat limit". Waitlist copy previously implied daily AI credits/scans; reconciled to early-access-free messaging. Admin dashboard "quota" panel is YouTube API quota, not user audit allowance. |
| `/help-center` "being built" | **Fixed** | Replaced ComingSoonLight/noindex placeholder with a real indexable help-center index linking to tools, guides, blog, benchmark, pricing, contact, legal. |
| 7 legacy static blog pages | **Classified, not rewritten** | `is-my-youtube-thumbnail-good`, `is-thumbnail-tester-safe`, `why-high-impressions-low-ctr-youtube`, `youtube-thumbnail-blurry-on-mobile`, `youtube-thumbnail-contrast`, `youtube-thumbnail-score-meaning`, `youtube-title-cut-off` remain custom pages shadowing `[slug]`. Kept for now; need CTA/tracking/evidence parity review. |
| `/waitlist` indexability | **Guarded** | Added `app/waitlist/layout.tsx` with `noindex, follow`; copy reconciled. Owner should confirm whether it remains a campaign page or should be removed from sitemap. |

### Content audit

- Inventory: `docs/geo/content-audit.json`, `docs/geo/CONTENT_INVENTORY.md`.
- Classification: `docs/geo/CONTENT_ARCHITECTURE.md`.
- 56 posts: 7 KEEP, 49 UPDATE, 0 MERGE/REDIRECT/NOINDEX/DELETE. (Updated after tool-embed regex fix and 7 cluster mappings.)
- Main gaps: missing problem cluster (13), missing tool embed (8), thin <700 words (13), missing FAQ (9), numeric claims needing evidence review (19), missing keywords (most posts).
- No near-duplicate pairs at 0.50 Jaccard threshold.

### Run 2 verification

- `node scripts/content-audit.js --json` regenerated inventory after edits.
- `npx tsc --noEmit` clean (see log).
- No user WIP files staged.


