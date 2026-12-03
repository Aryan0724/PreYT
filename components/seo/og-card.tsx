import { ImageResponse } from "next/og"

/**
 * Shared Satori-safe OG title card (1200x630) used by every colocated
 * opengraph-image.tsx. Constraints follow next/og (Satori):
 * - flexbox-only layout; every element with children declares display:flex
 * - every text block must be a SINGLE JSX expression (an expression plus a
 *   literal counts as two children and throws without display:flex)
 * - no emoji, no external fonts (bundled default font)
 */

export const OG_SIZE = {
  width: 1200,
  height: 630,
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

interface OgCardProps {
  /** Small red uppercase label above the headline (single string). */
  kicker: string
  /** Main headline — auto-wrapped, clamped to 3 lines. */
  title: string
  /** Optional grey secondary line — auto-wrapped, clamped to 2 lines. */
  sub?: string
  /** Optional feature pills under the headline (max 3). */
  pills?: string[]
}

export function OgCard({ kicker, title, sub, pills }: OgCardProps) {
  const titleSize = title.length <= 26 ? 72 : title.length <= 44 ? 62 : title.length <= 60 ? 54 : 48
  const titleMaxChars = Math.floor(1040 / (titleSize * 0.52))
  const titleLines = wrapText(title, titleMaxChars, 3)

  const subSize = 30
  const subMaxChars = Math.floor(1040 / (subSize * 0.52))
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
          <div style={{ display: "flex", flexDirection: "column", justifyContent: "center", flexGrow: 1 }}>
            <div
              style={{
                color: "#ef4444",
                fontSize: 21,
                fontWeight: 700,
                letterSpacing: "0.09em",
                textTransform: "uppercase",
                marginBottom: 20,
                display: "flex",
              }}
            >
              {kicker}
            </div>
            <div style={{ display: "flex", flexDirection: "column" }}>
              {titleLines.map((line, i) => (
                <div
                  key={i}
                  style={{
                    color: "#fafafa",
                    fontSize: titleSize,
                    fontWeight: 700,
                    lineHeight: 1.16,
                    letterSpacing: "-0.015em",
                    display: "flex",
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
                      display: "flex",
                    }}
                  >
                    {line}
                  </div>
                ))}
              </div>
            )}
            {pills && pills.length > 0 && (
              <div style={{ display: "flex", alignItems: "center", marginTop: 26 }}>
                {pills.slice(0, 3).map((pill) => (
                  <div
                    key={pill}
                    style={{
                      display: "flex",
                      color: "#d4d4d4",
                      fontSize: 21,
                      border: "2px solid #3f3f3f",
                      borderRadius: 999,
                      paddingLeft: 18,
                      paddingRight: 18,
                      paddingTop: 8,
                      paddingBottom: 8,
                      marginRight: 14,
                    }}
                  >
                    {pill}
                  </div>
                ))}
              </div>
            )}
          </div>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <div style={{ color: "#737373", fontSize: 20 }}>PreYT Guides · Pre-upload title &amp; thumbnail checker</div>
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
      { ...OG_SIZE }
  )
}
