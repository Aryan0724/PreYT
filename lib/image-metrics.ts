"use client"

/**
 * Client-side image measurement.
 *
 * The resilient analysis engine has no image decoder on the server. Instead of
 * pretending to "read" compressed bytes, the browser decodes the uploaded
 * thumbnail and measures real pixels: luminance, WCAG contrast, saturation,
 * colourfulness, edge density and focal position.
 *
 * The resulting metrics are attached to the analysis request. The server treats
 * them as untrusted measurements and clamps every value before scoring.
 */

import type { ImageMetrics } from "@/lib/types/image-metrics"

export type { ImageMetrics }

interface Drawable {
  source: CanvasImageSource
  width: number
  height: number
  cleanup: () => void
}

function clamp(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min
  return Math.min(max, Math.max(min, value))
}

function round(value: number, digits = 0): number {
  const factor = 10 ** digits
  return Math.round(value * factor) / factor
}

function srgbToLinear(channel: number): number {
  const c = channel / 255
  return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
}

function toHex(r: number, g: number, b: number): string {
  return `#${[r, g, b]
    .map((v) => clamp(Math.round(v), 0, 255).toString(16).padStart(2, "0"))
    .join("")}`
    .toUpperCase()
}

function percentileFromHistogram(histogram: Uint32Array, total: number, fraction: number): number {
  const target = total * fraction
  let seen = 0
  for (let i = 0; i < histogram.length; i++) {
    seen += histogram[i]
    if (seen >= target) return i / (histogram.length - 1)
  }
  return 1
}

async function loadDrawable(file: File): Promise<Drawable | null> {
  if (typeof createImageBitmap === "function") {
    try {
      const bitmap = await createImageBitmap(file)
      return {
        source: bitmap,
        width: bitmap.width,
        height: bitmap.height,
        cleanup: () => bitmap.close(),
      }
    } catch {
      // Fall through to the <img> path for formats the browser can display but
      // createImageBitmap cannot decode.
    }
  }

  if (typeof document === "undefined") return null

  const url = URL.createObjectURL(file)
  try {
    const image = await new Promise<HTMLImageElement>((resolve, reject) => {
      const img = new Image()
      img.onload = () => resolve(img)
      img.onerror = () => reject(new Error("Image decode failed"))
      img.src = url
    })

    if (!image.naturalWidth || !image.naturalHeight) {
      URL.revokeObjectURL(url)
      return null
    }

    return {
      source: image,
      width: image.naturalWidth,
      height: image.naturalHeight,
      cleanup: () => URL.revokeObjectURL(url),
    }
  } catch {
    URL.revokeObjectURL(url)
    return null
  }
}

/**
 * Decode an image file in the browser and return pixel measurements.
 * Returns null when the browser cannot decode the format.
 */
export async function extractImageMetrics(file: File): Promise<ImageMetrics | null> {
  if (typeof window === "undefined" || typeof document === "undefined") return null
  if (!file || file.size === 0) return null

  const drawable = await loadDrawable(file)
  if (!drawable) return null

  try {
    const maxSampleWidth = 320
    const scale = Math.min(1, maxSampleWidth / drawable.width)
    const width = Math.max(1, Math.round(drawable.width * scale))
    const height = Math.max(1, Math.round(drawable.height * scale))

    const canvas = document.createElement("canvas")
    canvas.width = width
    canvas.height = height
    const ctx = canvas.getContext("2d", { willReadFrequently: true })
    if (!ctx) return null

    ctx.drawImage(drawable.source, 0, 0, width, height)
    const pixels = ctx.getImageData(0, 0, width, height).data
    const totalPixels = width * height

    const luma = new Float32Array(totalPixels)
    const luminanceHistogram = new Uint32Array(256)
    const colorBuckets = new Map<number, { count: number; r: number; g: number; b: number }>()

    let lumaSum = 0
    let lumaSqSum = 0
    let saturationSum = 0
    let darkPixels = 0
    let lightPixels = 0
    let rgSum = 0
    let ybSum = 0
    let rgSqSum = 0
    let ybSqSum = 0

    for (let i = 0; i < totalPixels; i++) {
      const offset = i * 4
      const r = pixels[offset]
      const g = pixels[offset + 1]
      const b = pixels[offset + 2]

      // Perceptual luma (Rec. 709 coefficients) keeps scoring aligned with how
      // a thumbnail reads at feed size.
      const y = 0.2126 * r + 0.7152 * g + 0.0722 * b
      luma[i] = y
      lumaSum += y
      lumaSqSum += y * y

      if (y < 51) darkPixels++
      if (y > 204) lightPixels++

      const maxChannel = Math.max(r, g, b)
      const minChannel = Math.min(r, g, b)
      saturationSum += maxChannel === 0 ? 0 : (maxChannel - minChannel) / maxChannel

      // Relative luminance is only needed for the WCAG percentile contrast.
      const relative = 0.2126 * srgbToLinear(r) + 0.7152 * srgbToLinear(g) + 0.0722 * srgbToLinear(b)
      luminanceHistogram[clamp(Math.round(relative * 255), 0, 255)]++

      const rg = r - g
      const yb = 0.5 * (r + g) - b
      rgSum += rg
      ybSum += yb
      rgSqSum += rg * rg
      ybSqSum += yb * yb

      const bucket = ((r >> 4) << 8) | ((g >> 4) << 4) | (b >> 4)
      const existing = colorBuckets.get(bucket)
      if (existing) {
        existing.count++
        existing.r += r
        existing.g += g
        existing.b += b
      } else {
        colorBuckets.set(bucket, { count: 1, r, g, b })
      }
    }

    const meanLuma = lumaSum / totalPixels
    const variance = Math.max(0, lumaSqSum / totalPixels - meanLuma * meanLuma)
    const stdDev = Math.sqrt(variance)

    const p10 = percentileFromHistogram(luminanceHistogram, totalPixels, 0.1)
    const p90 = percentileFromHistogram(luminanceHistogram, totalPixels, 0.9)
    const contrastRatio = round((p90 + 0.05) / (p10 + 0.05), 1)

    const minX = Math.floor(width * 0.25)
    const maxX = Math.ceil(width * 0.75)
    const minY = Math.floor(height * 0.25)
    const maxY = Math.ceil(height * 0.75)
    let centerSum = 0
    let centerCount = 0
    let borderSum = 0
    let borderCount = 0

    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const value = luma[y * width + x]
        if (x >= minX && x < maxX && y >= minY && y < maxY) {
          centerSum += value
          centerCount++
        } else {
          borderSum += value
          borderCount++
        }
      }
    }

    const centerLuma = centerCount > 0 ? centerSum / centerCount : meanLuma
    const borderLuma = borderCount > 0 ? borderSum / borderCount : meanLuma

    let edgePixels = 0
    let bottomRightEdgePixels = 0
    let bottomRightLumaSum = 0
    let bottomRightCount = 0
    let focalWeight = 0
    let focalXSum = 0
    let focalYSum = 0

    const gradientThreshold = 120
    const safeWidth = width - 2
    const safeHeight = height - 2
    const bgStartX = Math.floor(width * 0.7)
    const bgStartY = Math.floor(height * 0.82)

    for (let y = 1; y < height - 1; y++) {
      for (let x = 1; x < width - 1; x++) {
        const index = y * width + x
        const topLeft = luma[index - width - 1]
        const top = luma[index - width]
        const topRight = luma[index - width + 1]
        const left = luma[index - 1]
        const right = luma[index + 1]
        const bottomLeft = luma[index + width - 1]
        const bottom = luma[index + width]
        const bottomRight = luma[index + width + 1]

        const gx =
          -topLeft - 2 * left - bottomLeft +
          topRight + 2 * right + bottomRight
        const gy =
          -topLeft - 2 * top - topRight +
          bottomLeft + 2 * bottom + bottomRight

        const magnitude = Math.sqrt(gx * gx + gy * gy)
        if (magnitude > gradientThreshold) {
          edgePixels++
          focalXSum += x * magnitude
          focalYSum += y * magnitude
          focalWeight += magnitude
          if (x >= bgStartX && y >= bgStartY) bottomRightEdgePixels++
        }

        if (x >= bgStartX && y >= bgStartY) {
          bottomRightLumaSum += luma[index]
          bottomRightCount++
        }
      }
    }

    const safeArea = Math.max(1, safeWidth * safeHeight)
    const bottomRightArea = Math.max(1, width - bgStartX) * Math.max(1, height - bgStartY)

    const rgMean = rgSum / totalPixels
    const ybMean = ybSum / totalPixels
    const rgStd = Math.sqrt(Math.max(0, rgSqSum / totalPixels - rgMean * rgMean))
    const ybStd = Math.sqrt(Math.max(0, ybSqSum / totalPixels - ybMean * ybMean))
    const colourfulness =
      Math.sqrt(rgStd * rgStd + ybStd * ybStd) +
      0.3 * Math.sqrt(rgMean * rgMean + ybMean * ybMean)

    const dominantColors = Array.from(colorBuckets.values())
      .sort((a, b) => b.count - a.count)
      .slice(0, 4)
      .map((bucket) =>
        toHex(bucket.r / bucket.count, bucket.g / bucket.count, bucket.b / bucket.count)
      )

    return {
      width: drawable.width,
      height: drawable.height,
      aspect_ratio: round(drawable.width / drawable.height, 2),
      brightness: round(clamp((meanLuma / 255) * 100, 0, 100), 1),
      contrast: round(clamp((stdDev / 80) * 100, 0, 100), 1),
      contrast_ratio: round(clamp(contrastRatio, 1, 21), 1),
      saturation: round(clamp((saturationSum / totalPixels) * 100, 0, 100), 1),
      colorfulness: round(clamp((colourfulness / 110) * 100, 0, 100), 1),
      edge_density: round(clamp((edgePixels / safeArea) * 100, 0, 100), 1),
      center_luma: round(clamp((centerLuma / 255) * 100, 0, 100), 1),
      border_luma: round(clamp((borderLuma / 255) * 100, 0, 100), 1),
      subject_contrast: round(clamp((Math.abs(centerLuma - borderLuma) / 255) * 100, 0, 100), 1),
      dark_ratio: round(clamp((darkPixels / totalPixels) * 100, 0, 100), 1),
      light_ratio: round(clamp((lightPixels / totalPixels) * 100, 0, 100), 1),
      bottom_right_edge_density: round(
        clamp((bottomRightEdgePixels / bottomRightArea) * 100, 0, 100),
        1
      ),
      bottom_right_luma:
        bottomRightCount > 0
          ? round(clamp((bottomRightLumaSum / bottomRightCount / 255) * 100, 0, 100), 1)
          : 0,
      focal_x_pct: focalWeight > 0 ? round(clamp((focalXSum / focalWeight / width) * 100, 0, 100)) : 50,
      focal_y_pct: focalWeight > 0 ? round(clamp((focalYSum / focalWeight / height) * 100, 0, 100)) : 50,
      dominant_colors: dominantColors,
      sample_width: width,
      sample_height: height,
    }
  } catch {
    return null
  } finally {
    drawable.cleanup()
  }
}
