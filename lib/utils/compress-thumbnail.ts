/**
 * Client-side thumbnail optimizer before uploading to serverless APIs.
 * Keeps uploads crisp at YouTube's native 1280x720 resolution while staying
 * safely below Vercel (4.5 MB) and reverse-proxy (1 MB) payload limits.
 */
export async function optimizeThumbnailForUpload(
  file: File,
  options: {
    maxBytes?: number
    maxWidth?: number
    maxHeight?: number
  } = {}
): Promise<File> {
  if (typeof window === "undefined") return file

  const maxBytes = options.maxBytes ?? 850_000
  const maxWidth = options.maxWidth ?? 1280
  const maxHeight = options.maxHeight ?? 720

  // Skip re-encoding if file is already compact and a standard raster format
  if (
    file.size <= maxBytes &&
    (file.type === "image/jpeg" || file.type === "image/png" || file.type === "image/webp")
  ) {
    return file
  }

  let imgWidth = 0
  let imgHeight = 0
  let drawSource: CanvasImageSource | null = null
  let cleanup: (() => void) | null = null

  try {
    if (typeof createImageBitmap === "function") {
      const bitmap = await createImageBitmap(file)
      imgWidth = bitmap.width
      imgHeight = bitmap.height
      drawSource = bitmap
      cleanup = () => bitmap.close()
    } else {
      const url = URL.createObjectURL(file)
      const img = await new Promise<HTMLImageElement>((resolve, reject) => {
        const el = new Image()
        el.onload = () => resolve(el)
        el.onerror = () => reject(new Error("Image decode failed"))
        el.src = url
      })
      imgWidth = img.naturalWidth || img.width
      imgHeight = img.naturalHeight || img.height
      drawSource = img
      cleanup = () => URL.revokeObjectURL(url)
    }

    if (!drawSource || imgWidth <= 0 || imgHeight <= 0) {
      return file
    }

    const scale = Math.min(1, maxWidth / imgWidth, maxHeight / imgHeight)
    const targetW = Math.max(1, Math.round(imgWidth * scale))
    const targetH = Math.max(1, Math.round(imgHeight * scale))

    const canvas = document.createElement("canvas")
    canvas.width = targetW
    canvas.height = targetH
    const ctx = canvas.getContext("2d")
    if (!ctx) return file

    ctx.fillStyle = "#000000"
    ctx.fillRect(0, 0, targetW, targetH)
    ctx.drawImage(drawSource, 0, 0, targetW, targetH)

    const qualities = [0.9, 0.82, 0.72, 0.6]
    let bestBlob: Blob | null = null

    for (const quality of qualities) {
      const blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob((b) => resolve(b), "image/jpeg", quality)
      )
      if (!blob) continue
      bestBlob = blob
      if (blob.size <= maxBytes) {
        break
      }
    }

    if (!bestBlob) {
      if (file.size > 4_000_000) {
        throw new Error(
          `Image is too large (${(file.size / (1024 * 1024)).toFixed(1)} MB) and could not be processed. Please upload an image under 4 MB.`
        )
      }
      return file
    }

    if (bestBlob.size >= file.size) {
      if (file.size > 4_000_000) {
        throw new Error(
          `Image is too large (${(file.size / (1024 * 1024)).toFixed(1)} MB). Please upload an image under 4 MB.`
        )
      }
      return file
    }

    const safeBase = file.name.replace(/\.[^.]+$/, "") || "thumbnail"
    return new File([bestBlob], `${safeBase}.jpg`, {
      type: "image/jpeg",
      lastModified: Date.now(),
    })
  } catch (err: any) {
    if (err?.message && err.message.includes("too large")) {
      throw err
    }
    if (file.size > 4_000_000) {
      throw new Error(
        `Image is too large (${(file.size / (1024 * 1024)).toFixed(1)} MB). Please select an image under 4 MB.`
      )
    }
    return file
  } finally {
    cleanup?.()
  }
}
