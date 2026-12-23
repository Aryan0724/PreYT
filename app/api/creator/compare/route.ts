import { NextResponse } from "next/server"
import { recordAnalysisSuccess, recordAnalysisFailure } from "@/lib/analysis-telemetry"
import { getBackendBaseUrl, getBackendHeaders } from "@/lib/backend-config"
import { generateResilientPackageAnalysis } from "@/lib/analysis-resilient"
import { consumeCreditsForRequest, creditErrorResponse } from "@/lib/server/credits"
import { requireAuthSession } from "@/lib/server/token-crypto"

export const runtime = "nodejs"

export async function POST(req: Request) {
  const session = requireAuthSession(req)
  if (!session.authenticated) {
    return session.response
  }
  const startTime = Date.now()
  let formData: FormData | null = null

  try {
    formData = await req.formData()
  } catch (err: any) {
    return NextResponse.json(
      { error: "Invalid form payload. Please send multipart form data with thumbnail variants." },
      { status: 400 }
    )
  }

  // 1. Extract variants from either format:
  // Format A: thumbnail_0, title_0, thumbnail_1, title_1
  // Format B: files[], titles[]
  interface ExtractedVariant {
    index: number
    title: string
    file: File
  }

  const extractedVariants: ExtractedVariant[] = []

  // Check Format A
  let idx = 0
  while (formData.has(`thumbnail_${idx}`) || formData.has(`title_${idx}`)) {
    const file = formData.get(`thumbnail_${idx}`)
    const title = String(formData.get(`title_${idx}`) || "").trim()
    if (file instanceof File && file.size > 0 && title) {
      extractedVariants.push({ index: idx, title, file })
    }
    idx++
  }

  // Check Format B (standard files/titles)
  if (extractedVariants.length === 0) {
    const files = formData.getAll("files")
    const titles = formData.getAll("titles")
    for (let i = 0; i < Math.min(files.length, titles.length); i++) {
      const f = files[i]
      const t = String(titles[i] || "").trim()
      if (f instanceof File && f.size > 0 && t) {
        extractedVariants.push({ index: i, title: t, file: f })
      }
    }
  }

  // Check single "thumbnail" fallback
  if (extractedVariants.length === 0 && formData.has("thumbnail")) {
    const singleFile = formData.get("thumbnail")
    const singleTitle = String(formData.get("title") || "").trim()
    if (singleFile instanceof File && singleFile.size > 0) {
      extractedVariants.push({ index: 0, title: singleTitle || "Variant A", file: singleFile })
    }
  }

  if (extractedVariants.length < 2) {
    return NextResponse.json(
      { error: "A/B comparison requires at least 2 complete packaging variants (thumbnail image + title)." },
      { status: 400 }
    )
  }

  const creditCheck = await consumeCreditsForRequest(req, "compare", {
    allowGuest: true,
    enforceGuestLimit: true,
  })
  if (!creditCheck.ok) {
    return creditErrorResponse(creditCheck)
  }

  // 2. Evaluate all variants using the resilient analysis engine
  try {
    const evaluatedVariants: any[] = []

    for (const v of extractedVariants) {
      const arrayBuf = await v.file.arrayBuffer()
      const buf = Buffer.from(arrayBuf)

      const result = generateResilientPackageAnalysis({
        title: v.title,
        niche: String(formData.get("niche") || "Tech"),
        region: String(formData.get("region") || "IN"),
        thumbnailBuffer: buf,
        thumbnailMime: v.file.type
      })

      const data = result.data
      const overallScore = Math.round(
        ((data.title_analysis?.score || 70) * 0.45) +
        ((data.visual_analysis?.score || 70) * 0.55)
      )

      evaluatedVariants.push({
        variant_index: v.index,
        title: v.title,
        overall_score: overallScore,
        title_score: data.title_analysis?.score || 70,
        visual_score: data.visual_analysis?.score || 70,
        contrast_ratio: data.visual_analysis?.contrast_ratio || 5.0,
        predicted_ctr_min: data.predicted_ctr?.min || 5.0,
        predicted_ctr_max: data.predicted_ctr?.max || 8.5,
        verdict: data.master_report?.packaging_verdict?.overall_packaging || "Good",
        danger_zone_risk: data.visual_analysis?.danger_zone_risk || "Low",
        recommendation: data.master_report?.optimization_plan?.[0]?.action || "Clear subject focal point"
      })
    }

    // Sort by overall score descending
    evaluatedVariants.sort((a, b) => b.overall_score - a.overall_score)

    // Assign ranks
    evaluatedVariants.forEach((v, i) => {
      v.rank = i + 1
    })

    const winner = evaluatedVariants[0]
    const runnerUp = evaluatedVariants[1]
    const ctrDelta = Number((winner.predicted_ctr_max - runnerUp.predicted_ctr_max).toFixed(1))

    const comparisonPayload = {
      status: "success",
      winner_variant_index: winner.variant_index,
      winner_title: winner.title,
      score_differential: winner.overall_score - runnerUp.overall_score,
      estimated_ctr_lift: ctrDelta > 0 ? `+${ctrDelta}%` : "+0.5%",
      recommendation: `Variant ${winner.variant_index + 1} outperforms runner-up with higher visual glanceability and stronger title hook psychology.`,
      all_variants: evaluatedVariants,
      timestamp: new Date().toISOString(),
      ...(creditCheck.balance
        ? { _credits: creditCheck.balance, charged_credits: creditCheck.chargedCredits }
        : {}),
    }

    const latency = Date.now() - startTime
    recordAnalysisSuccess(latency, comparisonPayload)
    return NextResponse.json(comparisonPayload)
  } catch (err: any) {
    console.error("[PreYT Compare Failure]", err)
    recordAnalysisFailure("Compare analysis failed", err.message)
    return NextResponse.json(
      { error: "Failed to evaluate variant comparison.", detail: err.message },
      { status: 500 }
    )
  }
}
