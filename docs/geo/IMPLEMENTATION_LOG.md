# GEO / AI-Search Implementation Log

**Site:** https://preyt.integralgroups.in
**Repo:** `D:\research\diamond-intelligence-next`
**Branch:** `feature/geo-ai-search-optimization`

This log records what was actually done, in order. It is not a plan. Each entry states the evidence and the remaining risk.

---

## 2026-11-27 — Run 1, Steps 0–13: repository, crawler, Cloudflare and Vercel audit

### Baseline

- Created `feature/geo-ai-search-optimization` from `main` (`8c871b1`).
- `npx tsc --noEmit`: clean.
- `npx eslint app components lib`: 926 problems (453 errors, 473 warnings). Pre-existing; mostly `@typescript-eslint/no-explicit-any`.
- Confirmed stack: Next.js 16.2.6, React 19, Vercel hosting, Cloudflare DNS (zone) but **no Cloudflare proxy** on `preyt` (CNAME to Vercel, no `cf-ray`).
- Confirmed 56 published posts and 91 live sitemap URLs.

### Live crawl baseline

- `robots.txt`: 200.
- `sitemap.xml`: 200, 91 URLs.
- All 91 sitemap URLs: 200, canonical present, 0 `noindex`, 0 canonical mismatches.
- Googlebot UA: 200 on `/`, `/blog`, `/robots.txt`, `/sitemap.xml`.
- Bingbot UA: 200 on the same four.
- `/llms.txt`: 200, 19,469 bytes, generated from posts.
- `/feed.xml`: 200, RSS.

### Findings

1. **Two robots sources.** `public/robots.txt` was winning over `app/robots.ts`. The static file allowed `/login`, `/signup`, and `/register` for AI crawlers and did not disallow `/admin`.
2. **Two llms sources.** `public/llms.txt` was a stale 2.7 KB map; the live response came from the 19.5 KB generated route.
3. **`/admin` was public and indexable.** It returned 200 with `index, follow` and rendered the admin telemetry component. The API behind it was 401, but the route was outside the proxy matcher.
4. **Duplicate benchmark report.** `/blog/yt-thumbnail-ctr-benchmark-report-2026` and `/benchmark/yt-thumbnail-ctr-report` were near-identical, both indexable, neither in the sitemap.
5. **Broken breadcrumb.** The benchmark page linked to `/benchmark`, which is 404.
6. **Stale sitemap dates.** Most static routes said `2026-11-11`; the benchmark URL was missing; `sitemap_index.xml` said `2026-10-30`.
7. **Dead Vercel cron.** `vercel.json` scheduled `/api/cron/reset-credits`, but no such route exists.
8. **Critical security issue.** `app/api/admin/auth/route.ts` contains a hardcoded master password, session secret, and PIN fallback. Not changed in this run because rotating it without setting env vars would lock the owner out.

### Changes

| File | Change |
|---|---|
| `app/robots.ts` | Single source of truth; explicit Googlebot/Bingbot and AI groups; `/admin`, `/onboarding`, `/spec` blocked. |
| `public/robots.txt` | Deleted. |
| `app/llms.txt/route.ts` | Added the benchmark report. |
| `public/llms.txt` | Deleted. |
| `app/sitemap.ts` | Added benchmark; `LAST_UPDATED = 2026-11-27`; per-post dates preserved. |
| `app/sitemap_index.xml/route.ts` | Build-time lastmod. |
| `app/admin/page.tsx` | 307 → `/dashboard/admin`. |
| `app/benchmark/yt-thumbnail-ctr-report/page.tsx` | Removed dead `/benchmark` breadcrumb. |
| `app/blog/yt-thumbnail-ctr-benchmark-report-2026/page.tsx` | Deleted; URL now 308s to the benchmark. |
| `next.config.ts` | Added the benchmark 308 redirect. |
| `vercel.json` | Removed the dead cron. |

### Local verification

- `npm run build`: passed.
- `npx tsc --noEmit`: clean.
- `next start -p 3100`:
  - `/robots.txt`: generated route with all private paths.
  - `/sitemap.xml`: 92 URLs; benchmark present; duplicate absent; lastmod `2026-11-27`.
  - `/llms.txt`: benchmark present; 56 blog URLs.
  - `/admin`: 307 → `/dashboard/admin` → 307 → `/login?redirect=%2Fdashboard%2Fadmin`.
  - `/blog/yt-thumbnail-ctr-benchmark-report-2026`: 308 → `/benchmark/yt-thumbnail-ctr-report`.
  - `/benchmark/yt-thumbnail-ctr-report`: 200; canonical correct; no `/benchmark` breadcrumb.
  - `/sitemap_index.xml`: valid, build-time lastmod.

### Not done / blocked

- **Admin credentials:** must be rotated and moved to env vars by the owner. Exact steps are in `IMPLEMENTATION_AUDIT.md` §5.1.
- **Cloudflare proxy:** off. Changing it requires dashboard access; keeping direct-to-Vercel is a valid choice.
- **Google Search Console / Bing Webmaster:** no live verification meta tag; account access required. Sitemap submission and URL inspection are blocked.
- **Production verification:** pending deploy.
- **Deferred content fixes:** `/intelligence` claims, `/help-center` copy/indexability, the seven legacy blog pages, `/waitlist` indexability.

### Production verification (2026-11-27)

- Pushed `66ecae8` to `main`; Vercel production updated after ~120 seconds.
- Live `/robots.txt`: 200, 753 bytes, generated rules with `/admin`, `/spec`, Googlebot/Bingbot and AI groups.
- Live `/sitemap.xml`: 200, 92 URLs, benchmark present, duplicate absent, static lastmod `2026-11-27`.
- Full live crawl: 92/92 URLs 200, 0 missing canonical, 0 `noindex`, 0 canonical mismatch.
- Live `/llms.txt`: 200, 19,680 bytes, benchmark present, 56 blog URLs.
- Live `/admin`: 307 → `/dashboard/admin` → 307 → `/login?redirect=%2Fdashboard%2Fadmin`; final 200 `noindex, follow`.
- Live legacy benchmark URL: 308 → `/benchmark/yt-thumbnail-ctr-report`.
- Live benchmark page: 200, self-canonical, no `/benchmark` breadcrumb.
- Googlebot and Bingbot UAs: 200 on `/`, `/blog`, `/robots.txt`, `/sitemap.xml`, `/llms.txt`.
- `/dashboard`: 307 → login.
- Cloudflare proxy still off; unchanged.

### Honest status

Run 1 technical discovery scope is **fixed and verified in production**. No Search Console, Bing, or Cloudflare action was claimed. The hardcoded admin credential is an unresolved critical issue, not a green checkbox. Content and product-consistency issues are deferred to Run 2 with the specific files listed in the audit.
