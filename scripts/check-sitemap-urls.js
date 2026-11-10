// Fetches live sitemap and reports any non-200s or non-HTML responses.
(async () => {
  const s = await fetch("https://preyt.integralgroups.in/sitemap.xml?cb=" + Date.now(), { headers: { "User-Agent": "Mozilla/5.0" } });
  const xml = await s.text();
  const urls = [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map(m => m[1]);
  console.log("urls:", urls.length);
  const bad = [];
  for (const u of urls) {
    try {
      const r = await fetch(u, { method: "GET", headers: { "User-Agent": "Mozilla/5.0" } });
      const st = r.status;
      const ct = (r.headers.get("content-type") || "").split(";")[0];
      if (st !== 200 || !ct.includes("text/html")) {
        bad.push("HTTP " + st + " ct=" + ct + " | " + u);
      }
    } catch (e) {
      bad.push("FETCH-ERR " + e.message + " | " + u);
    }
  }
  console.log(bad.length === 0 ? "ALL SITEMAP URLS: 200 text/html" : "PROBLEM URLs:\n" + bad.join("\n"));
})();
