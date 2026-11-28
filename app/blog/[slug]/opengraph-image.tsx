import { ImageResponse } from "next/og"
import { getPostBySlug } from "@/lib/blog-data"

/**
 * Per-post Open Graph title card (1200x630), statically optimized at build
 * time for every slug in generateStaticParams. Renders the post's own title
 * on a dark PreYT-branded card — replaces the shared logo PNG in every
 * social share / SERP preview of blog posts.
 *
 * Styling constraints follow next/og (Satori): flexbox-only layout, every
 * element with children declares display:flex, no emoji, no external fonts
 * (Satori's bundled default font is used).
 */

export const size = {
  width: 1200,
  height: 630,
}

export const contentType = "image/png"

// Generic alt (static export): per-post alt text lives in page metadata.
export const alt = "PreYT guide — YouTube packaging intelligence title card"

/** Split a title into a main headline and an optional grey subtitle.
 * Handles the two patterns used across the blog: "Main: Sub" and "Main (Sub)". */
function splitTitle(title: string): { main: string; sub?: string } {
  const colon = title.match(/^(.{6,}?)[:]\s+(.+)$/)
  if (colon) return { main: colon[1].trim(), sub: colon[2].trim() }
  const paren = title.match(/^(.{6,}?)\s*\((.{4,})\)$/)
  if (paren) return { main: paren[1].trim(), sub: paren[2].trim() }
  return { main: title }
}

/** Word-wrap text into at most maxLines lines of maxChars characters,
 * appending an ellipsis to the last visible line on overflow. */
function wrapText(text: string, maxChars: number, maxLines: number): string[] {
  const words = text.split(/\s+/).filter(Boolean)
  const lines: string[] = []
  let current = ""
  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word
    if (candidate.length <= maxChars) {
      current = candidate
    } else {
      if (current) lines.push(current)
      current = word
    }
  }
  if (current && lines.length < maxLines) lines.push(current)
  if (lines.length > maxLines) {
    lines.length = maxLines
    const last = lines[maxLines - 1].replace(/[.,;:]+$/, "")
    lines[maxLines - 1] = `${last}…`
  }
  return lines
}

export default async function Image({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const post = getPostBySlug(slug)

  // Never throw — fall back to a valid branded card.
  const title = post?.title ?? "PreYT Creator Intelligence"
  const category = post?.category ?? "Creator Intelligence"

  const { main, sub } = splitTitle(title)

  const mainSize = main.length <= 26 ? 76 : main.length <= 44 ? 64 : main.length <= 60 ? 56 : 50
  const mainMaxChars = Math.floor(1056 / (mainSize * 0.56))
  const mainLines = wrapText(main, mainMaxChars, 3)

  const subSize = 30
  const subMaxChars = Math.floor(1056 / (subSize * 0.54))
  const subLines = sub ? wrapText(sub, subMaxChars, 2) : []

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          backgroundColor: "#0a0a0a",
          paddingTop: 56,
          paddingBottom: 56,
          paddingLeft: 72,
          paddingRight: 72,
        }}
      >
        {/* Top accent bar */}
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            width: 180,
            height: 10,
            backgroundColor: "#dc2626",
            display: "flex",
          }}
        />

        {/* Header row: wordmark + domain */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center" }}>
            <div
              style={{
                width: 18,
                height: 18,
                borderRadius: 9,
                backgroundColor: "#dc2626",
                marginRight: 14,
                display: "flex",
              }}
            />
            <div style={{ color: "#fafafa", fontSize: 32, fontWeight: 700, letterSpacing: "-0.02em" }}>
              PreYT
            </div>
          </div>
          <div style={{ color: "#8f8f8f", fontSize: 22 }}>preyt.integralgroups.in</div>
        </div>

        {/* Middle: kicker + title */}
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "center", flexGrow: 1 }}>
          <div
            style={{
              color: "#ef4444",
              fontSize: 21,
              fontWeight: 700,
              letterSpacing: "0.09em",
              textTransform: "uppercase",
              marginBottom: 20,
            }}
          >
            {`${category} · YouTube Packaging Guide`}
          </div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            {mainLines.map((line, i) => (
              <div
                key={i}
                style={{
                  color: "#fafafa",
                  fontSize: mainSize,
                  fontWeight: 700,
                  lineHeight: 1.16,
                  letterSpacing: "-0.015em",
                }}
              >
                {line}
              </div>
            ))}
          </div>
          {subLines.length > 0 && (
            <div style={{ display: "flex", flexDirection: "column", marginTop: 18 }}>
              {subLines.map((line, i) => (
                <div
                  key={i}
                  style={{
                    color: "#a3a3a3",
                    fontSize: subSize,
                    fontWeight: 500,
                    lineHeight: 1.3,
                  }}
                >
                  {line}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer row: tagline + free badge */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ color: "#737373", fontSize: 20 }}>PreYT Research Hub · Pre-upload packaging intelligence</div>
          <div
            style={{
              color: "#ef4444",
              fontSize: 20,
              fontWeight: 700,
              letterSpacing: "0.06em",
              border: "2px solid #dc2626",
              borderRadius: 10,
              paddingLeft: 16,
              paddingRight: 16,
              paddingTop: 7,
              paddingBottom: 7,
              display: "flex",
            }}
          >
            FREE
          </div>
        </div>
      </div>
    ),
    { ...size }
  )
}
