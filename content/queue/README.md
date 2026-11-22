# Content queue

The auto-publisher in `.github/workflows/publish-queued.yml` runs every four
hours and publishes **one** item from this directory. It enforces a 3.5 hour
minimum gap and a hard cap of five posts per day (Asia/Kolkata).

## Adding an item

Create `content/queue/<slug>/` with two files:

- `meta.json` - metadata only (no article body)
- `content.md` - the article, in the same lightweight markdown the blog renderer
  already supports (H2/H3, lists, tables, links, bold, FAQ blocks)

Add the slug to `content/queue/index.json`:

```json
{ "items": [{ "slug": "your-slug", "status": "pending" }] }
```

`status` is informational. Whether an item is pending is derived from
`lib/blog-data.ts`, so a post that is already published is skipped even if the
index still says `pending`.

### meta.json

```json
{
  "slug": "your-slug",
  "title": "The exact question the post answers?",
  "description": "One or two sentences for the meta description.",
  "category": "Titles & Thumbnails",
  "categorySlug": "titles-thumbnails",
  "readTime": "6 min read",
  "featuredImageAlt": "What the image shows",
  "tags": ["Tag One", "Tag Two"],
  "relatedSlugs": ["existing-post-slug", "another-existing-post"]
}
```

Every `relatedSlugs` entry must already exist. The publisher runs
`scripts/check-related-slugs.js` and aborts if anything is broken.

### Embedding a tool

Put a marker on its own line inside `content.md`:

```
[[tool:thumbnail-analyzer]]
```

Optional label:

```
[[tool:public-feed-previewer|Preview your thumbnail at feed size]]
```

Allowed keys:

- `thumbnail-analyzer`
- `thumbnail-tester`
- `title-analyzer`
- `idea-generator`
- `public-feed-previewer`
- `content-gap-finder`

The marker is rendered as the live component by
`app/blog/[slug]/page.tsx`, so the article and the tool share one URL.

## What the publisher does

`scripts/publish-queued.js`:

1. Picks the first queued slug that is not already in `lib/blog-data.ts`.
2. Inserts one `BLOG_POSTS` entry (TOC is derived from the H2s).
3. Runs the related-slug validator, `tsc --noEmit`, and `next build`.
4. Commits only `lib/blog-data.ts`, `content/queue/index.json`, and
   `content/publish-state.json`.
5. Pushes to `main`, waits for the live URL to return 200, and pings IndexNow.
6. Rolls the working tree back if any gate fails.

Run it locally:

```bash
node scripts/publish-queued.js --dry-run   # validate + build, no commit
node scripts/publish-queued.js             # publish the next due item
node scripts/publish-queued.js --slug foo --force
```

## Keeping the cadence

The publisher cannot invent topics. Keep at least five pending items in the
queue for a full day. When fewer than five remain, the workflow opens a
`Content queue is low` issue.

Prefer distinct questions that map to a real tool, and link to existing posts
instead of repeating them.
