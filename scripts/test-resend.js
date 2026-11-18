// One-off check: verifies RESEND_API_KEY works and whether MAIL_FROM's domain is verified.
// Reads credentials from .env.local — never prints the key.
const fs = require("fs")
const path = require("path")

const envPath = path.join(__dirname, "..", ".env.local")
const env = fs.readFileSync(envPath, "utf8")
const get = (name) => {
  const m = env.match(new RegExp(`^${name}=(.*)$`, "m"))
  return m ? m[1].trim() : ""
}

const key = get("RESEND_API_KEY")
const from = get("MAIL_FROM") || "contact@integralgroups.in"
const to = process.env.ADMIN_EMAIL || "aryantiwari@integralgroups.in"

if (!key) {
  console.error("FAIL: no RESEND_API_KEY found in .env.local")
  process.exit(1)
}
console.log("Key found (length", key.length + ", starts with " + key.slice(0, 4) + "...)")
console.log("From:", from)
console.log("To:", to)

fetch("https://api.resend.com/emails", {
  method: "POST",
  headers: {
    Authorization: `Bearer ${key}`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    from,
    to,
    subject: "PreYT email wiring test — you can delete this",
    html: `<h2 style="font-family:sans-serif">A1 delivery works.</h2><p style="font-family:sans-serif">Sent via Resend REST API from scripts/test-resend.js at ${new Date().toISOString()}. If this arrived in your inbox, the domain <b>${from.split("@")[1]}</b> is verified and the capture-email pipeline can go live.</p>`,
  }),
})
  .then(async (r) => {
    console.log("HTTP status:", r.status)
    const text = await r.text()
    try {
      const json = JSON.parse(text)
      console.log("Response:", JSON.stringify(json, null, 2))
      if (r.status === 200 && json.id) console.log("SUCCESS: test email sent — check inbox for", to)
      else console.log("CHECK THE ERROR ABOVE (likely domain not verified or invalid key)")
    } catch {
      console.log("Response (raw):", text)
    }
  })
  .catch((e) => {
    console.error("Request failed:", e.message)
    process.exit(1)
  })
