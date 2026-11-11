import { ImageResponse } from "next/og"

/**
 * Root Open Graph brand card (1200x630). Applies as the fallback image for
 * every route without its own opengraph-image file (homepage, tool pages,
 * marketing pages) — replaces the logo PNG previously referenced in the
 * root layout config.
 *
 * Styling constraints follow next/og (Satori): flexbox-only layout, every
 * element with children declares display:flex, no emoji, no external fonts.
 */

export const size = {
  width: 1200,
  height: 630,
}

export const contentType = "image/png"

export const alt = "PreYT — Test YouTube titles & thumbnails before you upload (Free)"

export default function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          backgroundColor: "#0a0a0a",
          paddingTop: 60,
          paddingBottom: 60,
          paddingLeft: 80,
          paddingRight: 80,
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
            <div style={{ color: "#fafafa", fontSize: 34, fontWeight: 700, letterSpacing: "-0.02em" }}>
              PreYT
            </div>
          </div>
          <div style={{ color: "#8f8f8f", fontSize: 22 }}>preyt.integralgroups.in</div>
        </div>

        {/* Middle: kicker + headline + pills */}
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "center", flexGrow: 1 }}>
          <div
            style={{
              color: "#ef4444",
              fontSize: 22,
              fontWeight: 700,
              letterSpacing: "0.09em",
              textTransform: "uppercase",
              marginBottom: 24,
            }}
          >
            Pre-upload YouTube packaging intelligence
          </div>
          <div style={{ color: "#fafafa", fontSize: 74, fontWeight: 700, lineHeight: 1.12, letterSpacing: "-0.02em" }}>
            Test YouTube titles &amp; thumbnails
          </div>
          <div style={{ color: "#fafafa", fontSize: 74, fontWeight: 700, lineHeight: 1.12, letterSpacing: "-0.02em" }}>
            before you upload.
          </div>
          <div style={{ display: "flex", alignItems: "center", marginTop: 34 }}>
            {["Title truncation preview", "Thumbnail contrast", "Feed-scale preview"].map((pill) => (
              <div
                key={pill}
                style={{
                  display: "flex",
                  color: "#d4d4d4",
                  fontSize: 22,
                  border: "2px solid #3f3f3f",
                  borderRadius: 999,
                  paddingLeft: 20,
                  paddingRight: 20,
                  paddingTop: 9,
                  paddingBottom: 9,
                  marginRight: 16,
                }}
              >
                {pill}
              </div>
            ))}
          </div>
        </div>

        {/* Footer row: tagline + free badge */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ color: "#737373", fontSize: 21 }}>Free during Early Access · No account required</div>
          <div
            style={{
              color: "#ef4444",
              fontSize: 21,
              fontWeight: 700,
              letterSpacing: "0.06em",
              border: "2px solid #dc2626",
              borderRadius: 10,
              paddingLeft: 18,
              paddingRight: 18,
              paddingTop: 8,
              paddingBottom: 8,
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
