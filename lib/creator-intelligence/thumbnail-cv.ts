"use client"

/**
 * Transient browser-side thumbnail computer vision analysis.
 * Reads pixels from YouTube's CORS-enabled i.ytimg.com thumbnails in memory
 * using Canvas — ZERO files downloaded or stored on disk (ToS compliant).
 */

import type { ThumbnailCvSummary } from "./types"

function srgbToLinear(c: number): number {
  const n = c / 255
  return n <= 0.04045 ? n / 12.92 : ((n + 0.055) / 1.055) ** 2.4
}

function toHex(r: number, g: number, b: number): string {
  return `#${[r, g, b]
    .map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, "0"))
    .join("")}`
    .toUpperCase()
}

function hexDistance(a: string, b: string): number {
  const parse = (h: string) => [
    parseInt(h.slice(1, 3), 16),
    parseInt(h.slice(3, 5), 16),
    parseInt(h.slice(5, 7), 16),
  ]
  const [r1, g1, b1] = parse(a)
  const [r2, g2, b2] = parse(b)
  return Math.sqrt((r1 - r2) ** 2 + (g1 - g2) ** 2 + (b1 - b2) ** 2)
}

interface SingleThumbStats {
  contrastRatio: number
  brightness: number
  saturation: number
  edgeDensity: number
  bottomRightClutter: number
  dominantColor: string
}

async function analyzeOneThumbnail(url: string): Promise<SingleThumbStats | null> {
  return new Promise((resolve) => {
    const img = new Image()
    img.crossOrigin = "anonymous"
    const timer = window.setTimeout(() => resolve(null), 4000)

    img.onload = () => {
      window.clearTimeout(timer)
      try {
        const w = 160
        const h = Math.max(60, Math.round((img.naturalHeight / Math.max(1, img.naturalWidth)) * w))
        const canvas = document.createElement("canvas")
        canvas.width = w
        canvas.height = h
        const ctx = canvas.getContext("2d", { willReadFrequently: true })
        if (!ctx) return resolve(null)
        ctx.drawImage(img, 0, 0, w, h)
        const data = ctx.getImageData(0, 0, w, h).data
        const total = w * h
        const luma = new Float32Array(total)
        const hist = new Uint32Array(256)

        let lumaSum = 0
        let satSum = 0
        const buckets = new Map<number, { count: number; r: number; g: number; b: number }>()

        for (let i = 0; i < total; i++) {
          const o = i * 4
          const r = data[o]
          const g = data[o + 1]
          const b = data[o + 2]
          const y = 0.2126 * r + 0.7152 * g + 0.0722 * b
          luma[i] = y
          lumaSum += y

          const mx = Math.max(r, g, b)
          const mn = Math.min(r, g, b)
          satSum += mx === 0 ? 0 : (mx - mn) / mx

          const rel = 0.2126 * srgbToLinear(r) + 0.7152 * srgbToLinear(g) + 0.0722 * srgbToLinear(b)
          hist[Math.min(255, Math.max(0, Math.round(rel * 255)))]++

          const key = ((r >> 5) << 6) | ((g >> 5) << 3) | (b >> 5)
          const prev = buckets.get(key)
          if (prev) {
            prev.count++
            prev.r += r
            prev.g += g
            prev.b += b
          } else {
            buckets.set(key, { count: 1, r, g, b })
          }
        }

        const pct = (frac: number) => {
          const target = total * frac
          let seen = 0
          for (let i = 0; i < 256; i++) {
            seen += hist[i]
            if (seen >= target) return i / 255
          }
          return 1
        }
        const contrastRatio = (pct(0.9) + 0.05) / (pct(0.1) + 0.05)

        let edges = 0
        let brEdges = 0
        const brX = Math.floor(w * 0.74)
        const brY = Math.floor(h * 0.74)
        for (let y = 1; y < h - 1; y++) {
          for (let x = 1; x < w - 1; x++) {
            const idx = y * w + x
            const gx = -luma[idx - 1] + luma[idx + 1]
            const gy = -luma[idx - w] + luma[idx + w]
            const mag = Math.sqrt(gx * gx + gy * gy)
            if (mag > 42) {
              edges++
              if (x >= brX && y >= brY) brEdges++
            }
          }
        }

        const topBucket = Array.from(buckets.values()).sort((a, b) => b.count - a.count)[0]
        const domHex = topBucket
          ? toHex(topBucket.r / topBucket.count, topBucket.g / topBucket.count, topBucket.b / topBucket.count)
          : "#111827"

        const brArea = Math.max(1, (w - brX) * (h - brY))
        resolve({
          contrastRatio: Math.round(Math.min(21, Math.max(1, contrastRatio)) * 10) / 10,
          brightness: Math.round((lumaSum / total / 255) * 100),
          saturation: Math.round((satSum / total) * 100),
          edgeDensity: Math.round((edges / Math.max(1, (w - 2) * (h - 2))) * 100),
          bottomRightClutter: Math.round((brEdges / brArea) * 100),
          dominantColor: domHex,
        })
      } catch {
        resolve(null)
      }
    }
    img.onerror = () => {
      window.clearTimeout(timer)
      resolve(null)
    }
    img.src = url
  })
}

export async function analyzeThumbnailBatchInBrowser(
  urls: string[]
): Promise<ThumbnailCvSummary | null> {
  if (typeof window === "undefined" || urls.length === 0) return null
  const targets = Array.from(new Set(urls.filter(Boolean))).slice(0, 8)
  const results = (await Promise.all(targets.map((u) => analyzeOneThumbnail(u)))).filter(
    (x): x is SingleThumbStats => Boolean(x)
  )
  if (results.length === 0) return null

  const avg = (arr: number[]) => Math.round((arr.reduce((a, b) => a + b, 0) / arr.length) * 10) / 10
  const avgContrast = avg(results.map((r) => r.contrastRatio))
  const avgBrightness = Math.round(avg(results.map((r) => r.brightness)))
  const avgSat = Math.round(avg(results.map((r) => r.saturation)))
  const avgEdge = Math.round(avg(results.map((r) => r.edgeDensity)))
  const avgBr = Math.round(avg(results.map((r) => r.bottomRightClutter)))

  // Measure visual similarity/consistency across sampled thumbnails
  let colorDistSum = 0
  let pairCount = 0
  for (let i = 0; i < results.length; i++) {
    for (let j = i + 1; j < results.length; j++) {
      colorDistSum += hexDistance(results[i].dominantColor, results[j].dominantColor)
      pairCount++
    }
  }
  const avgColorDist = pairCount > 0 ? colorDistSum / pairCount : 80
  const brightSpread =
    Math.max(...results.map((r) => r.brightness)) - Math.min(...results.map((r) => r.brightness))
  const consistencyScore = Math.round(
    Math.max(25, Math.min(98, 100 - (avgColorDist / 260) * 55 - (brightSpread / 100) * 20))
  )

  const uniquePalette = Array.from(new Set(results.map((r) => r.dominantColor))).slice(0, 5)

  const notes: string[] = []
  if (avgContrast >= 5.5) notes.push(`strong contrast (${avgContrast}:1)`)
  else if (avgContrast < 3.8) notes.push(`low contrast (${avgContrast}:1 — subjects may blur on dark feeds)`)
  if (avgBr >= 24) notes.push(`busy bottom-right corner (${avgBr}% edges under duration pill)`)
  else notes.push(`clean duration badge corner (${avgBr}% edges)`)
  if (consistencyScore >= 70) notes.push(`consistent brand palette (${consistencyScore}/100)`)
  else notes.push(`varied visual style (${consistencyScore}/100 consistency)`)

  return {
    sampleCount: results.length,
    avgContrastRatio: avgContrast,
    avgBrightness,
    avgSaturation: avgSat,
    avgEdgeDensity: avgEdge,
    avgBottomRightClutter: avgBr,
    consistencyScore,
    dominantPalette: uniquePalette,
    topVisualNote: `Measured ${results.length} real thumbnails: ${notes.join(" · ")}. CTR is never inferred.`,
  }
}
