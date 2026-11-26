# Content Architecture (Run 2)

Generated: 2026-11-27
Source: `docs/geo/content-audit.json` + manual rules.

## Classification rules
- **KEEP**: accurate, has cluster/tool or serves a clear purpose, no integrity issue.
- **UPDATE**: salvageable but needs cluster/tool/FAQ/internal links/evidence-qualified claims/expansion.
- **MERGE**: near-duplicate intent; redirect weaker to stronger. None found at 0.50 threshold.
- **REDIRECT**: superseded by a better canonical. None required now.
- **NOINDEX**: utility/low-search-value page that should remain accessible but not indexed.
- **DELETE**: no value and no recovery path. None required now.

## Post classifications (56)

| Slug | Date | Words | Cluster | Tool | Action | Notes |
|---|---:|---:|---|---|---|---|
| `what-is-the-best-youtube-title-length` | undefined | 501 | title-truncation | title-analyzer | **UPDATE** | thin (<700 words); no FAQ; numeric claims need evidence review; missing keywords |
| `youtube-thumbnail-size-and-safe-zones` | undefined | 466 | thumbnail-text | thumbnail-analyzer | **UPDATE** | thin (<700 words); no FAQ; numeric claims need evidence review; missing keywords |
| `how-to-improve-youtube-thumbnail-ctr` | undefined | 557 | ctr-diagnosis | thumbnail-analyzer | **UPDATE** | thin (<700 words); no FAQ; numeric claims need evidence review; missing keywords |
| `how-to-find-youtube-content-gaps` | undefined | 586 | idea-gap | content-gap-finder | **UPDATE** | thin (<700 words); no FAQ; numeric claims need evidence review; missing keywords |
| `how-to-test-thumbnails-before-publishing` | undefined | 500 | thumbnail-choice | thumbnail-tester | **UPDATE** | thin (<700 words); no FAQ; missing keywords |
| `how-to-audit-youtube-video-packaging-before-filming` | undefined | 583 | ctr-diagnosis | thumbnail-analyzer | **UPDATE** | thin (<700 words); no FAQ; missing keywords |
| `mobile-viewport-truncation-youtube-titles` | undefined | 530 | title-truncation | title-analyzer | **UPDATE** | thin (<700 words); no FAQ; numeric claims need evidence review; missing keywords |
| `reverse-engineering-competitor-comment-demand-gaps` | undefined | 504 | idea-gap | content-gap-finder | **UPDATE** | thin (<700 words); no FAQ; numeric claims need evidence review; missing keywords |
| `youtube-seo-vs-suggested-browse-algorithm` | undefined | 486 | — | — | **UPDATE** | no problem cluster; no tool embed; thin (<700 words); no FAQ; numeric claims need evidence review; missing keywords; very thin/off-core but salvageable if reframed |
| `change-youtube-thumbnail-after-upload` | undefined | 1527 | thumbnail-choice | thumbnail-analyzer | **UPDATE** | no FAQ; numeric claims need evidence review; missing keywords |
| `what-is-a-good-youtube-ctr` | undefined | 1468 | ctr-diagnosis | public-feed-previewer | **UPDATE** | no FAQ; missing keywords |
| `why-is-my-youtube-video-flopping` | undefined | 1570 | — | public-feed-previewer | **UPDATE** | no problem cluster; no FAQ; numeric claims need evidence review; missing keywords |
| `how-to-find-outlier-youtube-videos` | undefined | 1448 | idea-gap | content-gap-finder | **UPDATE** | no FAQ; numeric claims need evidence review; missing keywords |
| `why-is-my-youtube-video-not-getting-impressions` | undefined | 1457 | — | public-feed-previewer | **UPDATE** | no problem cluster; no FAQ; missing keywords |
| `why-are-my-youtube-views-dropping` | undefined | 1283 | — | public-feed-previewer | **UPDATE** | no problem cluster; no FAQ; numeric claims need evidence review; missing keywords |
| `when-is-the-best-time-to-upload-on-youtube` | undefined | 1164 | — | — | **UPDATE** | no problem cluster; no tool embed; no FAQ; numeric claims need evidence review; missing keywords |
| `what-is-a-good-audience-retention-rate-on-youtube` | undefined | 1429 | — | — | **UPDATE** | no problem cluster; no tool embed; no FAQ; numeric claims need evidence review; missing keywords |
| `can-you-see-who-viewed-your-youtube-video` | undefined | 1069 | — | — | **UPDATE** | no problem cluster; no tool embed; no FAQ; missing keywords |
| `how-to-get-more-subscribers-on-youtube` | undefined | 1440 | — | — | **UPDATE** | no problem cluster; no tool embed; no FAQ; numeric claims need evidence review; missing keywords |
| `how-to-get-your-first-100-subscribers-on-youtube` | undefined | 1138 | — | — | **UPDATE** | no problem cluster; no tool embed; no FAQ; numeric claims need evidence review; missing keywords |
| `why-is-my-new-youtube-video-not-getting-views` | undefined | 1288 | — | public-feed-previewer | **UPDATE** | no problem cluster; no FAQ; numeric claims need evidence review; missing keywords |
| `how-to-generate-youtube-video-ideas` | undefined | 1421 | idea-generation | idea-generator | **UPDATE** | no FAQ; numeric claims need evidence review; missing keywords |
| `why-are-my-youtube-views-stuck` | undefined | 1284 | — | public-feed-previewer | **UPDATE** | no problem cluster; no FAQ; numeric claims need evidence review; missing keywords |
| `why-high-impressions-low-ctr-youtube` | undefined | 1501 | ctr-diagnosis | thumbnail-analyzer | **KEEP** | custom landing page; keep canonical at /blog/why-high-impressions-low-ctr-youtube; no FAQ; missing keywords |
| `title-vs-thumbnail-youtube` | undefined | 1135 | ctr-diagnosis | thumbnail-analyzer | **UPDATE** | no FAQ; missing keywords |
| `how-to-grow-on-youtube-in-2027` | undefined | 1045 | — | — | **UPDATE** | no problem cluster; no tool embed; no FAQ; missing keywords |
| `how-to-get-your-first-1000-subscribers-on-youtube` | undefined | 1230 | — | — | **UPDATE** | no problem cluster; no tool embed; no FAQ; numeric claims need evidence review; missing keywords |
| `is-my-youtube-thumbnail-good` | undefined | 492 | ctr-diagnosis | thumbnail-analyzer | **KEEP** | custom landing page; keep canonical at /blog/is-my-youtube-thumbnail-good; thin (<700 words); no FAQ; missing keywords |
| `youtube-thumbnail-blurry-on-mobile` | undefined | 397 | thumbnail-contrast | thumbnail-analyzer | **KEEP** | custom landing page; keep canonical at /blog/youtube-thumbnail-blurry-on-mobile; thin (<700 words); no FAQ; missing keywords |
| `youtube-title-cut-off` | undefined | 451 | title-truncation | title-analyzer | **KEEP** | custom landing page; keep canonical at /blog/youtube-title-cut-off; thin (<700 words); no FAQ; missing keywords |
| `youtube-thumbnail-contrast` | undefined | 491 | thumbnail-contrast | thumbnail-analyzer | **KEEP** | custom landing page; keep canonical at /blog/youtube-thumbnail-contrast; thin (<700 words); no FAQ; missing keywords |
| `youtube-thumbnail-score-meaning` | undefined | 792 | ctr-diagnosis | thumbnail-analyzer | **KEEP** | custom landing page; keep canonical at /blog/youtube-thumbnail-score-meaning; no FAQ; missing keywords |
| `is-thumbnail-tester-safe` | undefined | 712 | thumbnail-choice | thumbnail-tester | **KEEP** | custom landing page; keep canonical at /blog/is-thumbnail-tester-safe; no FAQ; missing keywords |
| `youtube-thumbnail-feed-preview` | undefined | 890 | — | — | **UPDATE** | no problem cluster; no tool embed; no FAQ; missing keywords |
| `how-to-choose-between-two-youtube-thumbnails` | undefined | 800 | — | — | **UPDATE** | no problem cluster; no tool embed; no FAQ; missing keywords |
| `youtube-thumbnail-text-readability` | undefined | 899 | — | — | **UPDATE** | no problem cluster; no tool embed; no FAQ; missing keywords |
| `youtube-thumbnail-looks-different-on-tv` | undefined | 853 | — | — | **UPDATE** | no problem cluster; no tool embed; no FAQ; missing keywords |
| `youtube-title-thumbnail-match` | undefined | 853 | — | — | **UPDATE** | no problem cluster; no tool embed; no FAQ; missing keywords |
| `youtube-thumbnail-dark-mode` | undefined | 804 | — | — | **UPDATE** | no problem cluster; no tool embed; no FAQ; missing keywords |
| `youtube-title-numbers` | undefined | 816 | — | — | **UPDATE** | no problem cluster; no tool embed; no FAQ; numeric claims need evidence review; missing keywords |
| `youtube-title-question-vs-statement` | undefined | 803 | — | — | **UPDATE** | no problem cluster; no tool embed; no FAQ; missing keywords |
| `youtube-thumbnail-before-after` | undefined | 765 | — | — | **UPDATE** | no problem cluster; no tool embed; no FAQ; missing keywords |
| `youtube-thumbnail-3-second-test` | undefined | 742 | thumbnail-feed | — | **UPDATE** | no tool embed; no FAQ |
| `youtube-thumbnail-arrows-circles` | undefined | 740 | thumbnail-clutter | — | **UPDATE** | no tool embed; no FAQ |
| `youtube-thumbnail-same-template-every-video` | undefined | 788 | thumbnail-consistency | — | **UPDATE** | no tool embed; no FAQ |
| `youtube-thumbnail-text-outline-or-shadow` | undefined | 1094 | thumbnail-text | — | **UPDATE** | no tool embed; no FAQ |
| `youtube-thumbnail-face-expression` | undefined | 1030 | thumbnail-subject | — | **UPDATE** | no tool embed; no FAQ |
| `youtube-thumbnail-colors-perception` | undefined | 949 | thumbnail-contrast | — | **UPDATE** | no tool embed; no FAQ |
| `youtube-title-colon-vs-dash` | undefined | 933 | title-punctuation | — | **UPDATE** | no tool embed; no FAQ |
| `youtube-title-first-word` | undefined | 905 | title-curiosity | — | **UPDATE** | no tool embed; no FAQ |
| `youtube-thumbnail-minimal-vs-busy` | undefined | 886 | thumbnail-clutter | — | **UPDATE** | no tool embed; no FAQ |
| `youtube-thumbnail-text-left-or-right` | undefined | 886 | thumbnail-text | — | **UPDATE** | no tool embed; no FAQ; numeric claims need evidence review |
| `youtube-thumbnail-duration-badge` | undefined | 878 | thumbnail-badge | — | **UPDATE** | no tool embed; no FAQ |
| `youtube-thumbnail-series-episode-numbers` | undefined | 885 | thumbnail-series | — | **UPDATE** | no tool embed; no FAQ |
| `youtube-niche-too-saturated` | undefined | 1085 | idea-gap | — | **UPDATE** | no tool embed; no FAQ |
| `youtube-thumbnail-a-b-test` | undefined | 1141 | thumbnail-choice | — | **UPDATE** | no tool embed; no FAQ |

## Legacy static blog pages

These 7 slugs have custom `app/blog/<slug>/page.tsx` files that shadow `app/blog/[slug]`. They are KEEP/UPDATE, but must be kept consistent with the dynamic template (CTA, evidence rules, schema, internal links).

| Slug | Decision | Notes |
|---|---|---|
| `is-my-youtube-thumbnail-good` | **KEEP (custom page)** | Verify claims, add/align cluster CTA and tracking parity with dynamic template where appropriate. |
| `is-thumbnail-tester-safe` | **KEEP (custom page)** | Verify claims, add/align cluster CTA and tracking parity with dynamic template where appropriate. |
| `why-high-impressions-low-ctr-youtube` | **KEEP (custom page)** | Verify claims, add/align cluster CTA and tracking parity with dynamic template where appropriate. |
| `youtube-thumbnail-blurry-on-mobile` | **KEEP (custom page)** | Verify claims, add/align cluster CTA and tracking parity with dynamic template where appropriate. |
| `youtube-thumbnail-contrast` | **KEEP (custom page)** | Verify claims, add/align cluster CTA and tracking parity with dynamic template where appropriate. |
| `youtube-thumbnail-score-meaning` | **KEEP (custom page)** | Verify claims, add/align cluster CTA and tracking parity with dynamic template where appropriate. |
| `youtube-title-cut-off` | **KEEP (custom page)** | Verify claims, add/align cluster CTA and tracking parity with dynamic template where appropriate. |

## Other page decisions

| Page | Decision | Notes |
|---|---|---|
| `/intelligence` | **UPDATED** | Removed fabricated CTR prediction/confidence interval/benchmark/lift claims. Rewritten as honest heuristic/check description. |
| `/help-center` | **UPDATED** | Removed "being built" ComingSoonLight; now a real indexable knowledge-base index linking to tools, guides, blog, pricing, contact. |
| `/waitlist` | **UPDATE/NOINDEX CANDIDATE** | Copy reconciled with early-access-free messaging; removed credit promises. Indexability: keep out of primary search landing pages unless it becomes a real campaign page; consider noindex or remove from sitemap after owner confirms. |
| `/guides` | **KEEP** | Redirects to /blog; simple and honest. |
| `/tools/youtube-feed-preview` | **KEEP** | Real tool page. |

## Priority fixes (next)
1. Add missing problem clusters and tool embeds to UPDATE posts where there is a clear matching tool.
2. Add FAQ/internal links to thin posts; expand or merge only with evidence.
3. Review numeric claims in flagged posts; qualify or remove unsourced stats.
4. Align 7 legacy static pages with dynamic CTA/tracking components.
5. Add BlogToolCta/funnel parity to posts missing tool embeds after cluster assignment.
