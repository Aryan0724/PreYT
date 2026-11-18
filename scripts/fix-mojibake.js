// Repairs common double-encoded UTF-8 sequences (mojibake) in lib/blog-data.ts.
// Only replaces known sequences; leaves everything else untouched.
const fs = require("fs")
const file = "lib/blog-data.ts"
let src = fs.readFileSync(file, "utf8")
const before = src

const replacements = [
  ["\u00e2\u20ac\u0153", "\u201c"], // â€œ -> “
  ["\u00e2\u20ac\u009d", "\u201d"], // â€<U+009D> -> ”
  ["\u00e2\u20ac\u2122", "\u2019"], // â€™ -> ’
  ["\u00e2\u20ac\u201d", "\u2014"], // â€” -> —
  ["\u00e2\u20ac\u201c", "\u2013"], // â€“ -> –
  ["\u00e2\u20ac\u00a6", "\u2026"], // â€¦ -> …
  ["\u00e2\u20ac\u02dc", "\u2018"], // â€˜ -> ‘
  ["\u00e2\u2020\u2019", "\u2192"], // â†’ -> →
]

let report = []
for (const [from, to] of replacements) {
  const count = src.split(from).length - 1
  if (count > 0) {
    src = src.split(from).join(to)
    report.push(`${JSON.stringify(from)} -> ${JSON.stringify(to)} x${count}`)
  }
}

if (src !== before) {
  fs.writeFileSync(file, src, "utf8")
  console.log("FIXED:")
  report.forEach((r) => console.log("  " + r))
} else {
  console.log("No mojibake sequences found.")
}
console.log("bytes:", before.length, "->", src.length)
