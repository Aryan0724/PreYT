// Validates that every relatedSlugs entry in lib/blog-data.ts points to an existing post slug.
const src = require("fs").readFileSync("lib/blog-data.ts", "utf8");
const slugMatches = [...src.matchAll(/slug:\s*"([a-z0-9-]+)"/g)].map(m => m[1]);
const slugs = new Set(slugMatches);
// Slugs of posts vs categories overlap? categories are in BlogCategory[] too; fine for existence.
let total = 0, broken = 0;
const blockRe = /relatedSlugs:\s*\[([^\]]*)\]/g;
let m;
while ((m = blockRe.exec(src)) !== null) {
  const items = m[1].split(",").map(s => s.trim().replace(/^"|"$/g, "")).filter(Boolean);
  for (const it of items) {
    total++;
    if (!slugs.has(it)) { console.log("BROKEN:", it); broken++; }
  }
}
console.log("unique slugs:", slugs.size, "| referenced links:", total, "| broken:", broken);
