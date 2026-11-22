// Prints the number of queued posts that are not yet in lib/blog-data.ts.
const fs = require("fs")
const path = require("path")

const root = path.resolve(__dirname, "..")
const index = JSON.parse(
  fs.readFileSync(path.join(root, "content", "queue", "index.json"), "utf8")
)
const blogData = fs.readFileSync(path.join(root, "lib", "blog-data.ts"), "utf8")

const pending = index.items.filter((item) => !blogData.includes(`slug: "${item.slug}"`)).length
process.stdout.write(String(pending))
