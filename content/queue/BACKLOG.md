# Topic backlog

Candidate questions for refilling the queue. Each one needs a full
`meta.json` + `content.md` before it can publish. Check the existing slugs in
`lib/blog-data.ts` first so the new post does not cannibalise an older one.

| Question | Tool | Why it is distinct |
|---|---|---|
| Does the expression on a thumbnail face matter more than the face itself? | thumbnail-analyzer | Emotion vs. identity; the analyzer checks contrast around the subject |
| Do thumbnail colours change how a video is perceived? | thumbnail-analyzer | Colour meaning vs. contrast/luminance |
| Does thumbnail text need an outline or a shadow? | thumbnail-analyzer | Separation technique, not general readability |
| Should you crop a thumbnail tighter for mobile? | thumbnail-analyzer | Crop and focal point, not file dimensions |
| Should every video in a series use the same colour? | thumbnail-analyzer | Series colour coding vs. template repetition |
| Is a colon better than a dash in a YouTube title? | title-analyzer | Punctuation and pacing, not length |
| How much does the first word of a title matter? | title-analyzer | Front-loading the promise, not total length |
| Where should the keyword go in a YouTube title? | title-analyzer | Placement vs. keyword presence |
| Does clickbait wording help or hurt a title? | title-analyzer | Trust and delivery, not curiosity alone |
| Do emoji in YouTube titles help? | title-analyzer | Rendering and tone, not length |
| Do all-caps words in a title help? | title-analyzer | Emphasis vs. readability |
| Should a thumbnail have a call-to-action button? | thumbnail-analyzer | Fake UI vs. real information |
| Is a minimal thumbnail better than a busy one? | thumbnail-analyzer | Clutter and focal point |
| How many colours should a thumbnail use? | thumbnail-analyzer | Palette discipline, not contrast alone |
| Should the subject be a face or an object? | thumbnail-analyzer | Subject choice for the idea |
| Should thumbnail text sit on the left or the right? | thumbnail-analyzer | Layout and timestamp clearance |
| Does the duration badge change thumbnail design? | thumbnail-analyzer | The bottom-right zone specifically |
| Do brand colours make thumbnails more recognisable? | thumbnail-analyzer | Recognition vs. differentiation |
| Should series episodes be numbered on the thumbnail? | thumbnail-analyzer | Numbering and scanability |
| Is a dark thumbnail always a bad idea? | thumbnail-analyzer | Dark-mode separation vs. mood |

## Refill checklist

1. Pick a question that is not already a slug and does not duplicate an angle.
2. Choose its `problem` cluster from `content/queue/clusters.json` — the cluster decides the tool and the CTA. Do not invent a new cluster without adding it there first.
3. Create `content/queue/<slug>/meta.json` with `problem` and 2-4 `keywords` that no other pending post claims, plus `content.md`.
4. Embed exactly one real tool with `[[tool:<key>]]`; it must be the cluster's tool.
5. Link 4-5 existing posts in `relatedSlugs`.
6. Add the slug to `content/queue/index.json`.
7. Run `node scripts/queue-audit.js` and `node scripts/queue-status.js`; both must be clean.
