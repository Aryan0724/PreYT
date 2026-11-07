// IndexNow pinger — submits URL list to api.indexnow.org (Bing/Yandex/Seznam via shared endpoint).
// Usage: node scripts/indexnow-ping.js            -> pings all已知 important URLs
//        node scripts/indexnow-ping.js <url1> <url2> -> pings specific URLs
const KEY = "c851a62a2221f5e4c35eb826817c69fc";
const HOST = "preyt.integralgroups.in";
const BASE = "https://preyt.integralgroups.in";

const SLUGS = [
  // tool pages
  "youtube-thumbnail-analyzer",
  "youtube-thumbnail-tester",
  "youtube-title-analyzer",
  "youtube-video-idea-generator",
  "youtube-content-gap-finder",
  // blog posts
  "blog/change-youtube-thumbnail-after-upload",
  "blog/what-is-a-good-youtube-ctr",
  "blog/why-is-my-youtube-video-flopping",
  "blog/how-to-find-outlier-youtube-videos",
  "blog/why-is-my-youtube-video-not-getting-impressions",
  "blog/why-are-my-youtube-views-dropping",
  "blog/when-is-the-best-time-to-upload-on-youtube",
  "blog/what-is-a-good-audience-retention-rate-on-youtube",
  "blog/can-you-see-who-viewed-your-youtube-video",
];

(async () => {
  const args = process.argv.slice(2);
  const urls = args.length > 0
    ? args.filter(u => u.startsWith("http"))
    : [BASE + "/sitemap.xml", ...SLUGS.map((p) => (p.startsWith("blog") || p.includes("/")) ? BASE + "/" + p : BASE + "/" + p)];

  const res = await fetch("https://api.indexnow.org/indexnow/", {
    method: "POST",
    headers: { "Content-Type": "application/json; charset=utf-8" },
    body: JSON.stringify({
      host: HOST,
      key: KEY,
      keyLocation: `${BASE}/${KEY}.txt`,
      urlList: urls,
    }),
  });
  console.log("IndexNow ping status=" + res.status + " urls=" + urls.length);
  if (res.status >= 400) console.log(await res.text());
})().catch((e) => { console.error("PING_FAIL: " + e.message); process.exit(1); });
