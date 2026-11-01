import { AnalysisResult } from "@/lib/types/analysis"

export interface SamplePackageInfo {
  id: string
  label: string
  title: string
  category: string
  archetype: string
  transcript: string
  thumbnailSvgUrl: string
  result: AnalysisResult
}

export const SAMPLE_PACKAGES: Record<string, SamplePackageInfo> = {
  tech_docker: {
    id: "tech_docker",
    label: "Tech & Coding",
    title: "Why 90% of Local AI Deployments Fail in Production",
    category: "Technology",
    archetype: "Tech & Product Reviews",
    transcript: "From local development to containerized production, most software engineers make one fatal mistake in their Docker stack that causes silent GPU throttling and 30-second response latency. Today, we're fixing it step by step.",
    thumbnailSvgUrl: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='1280' height='720' viewBox='0 0 1280 720'><rect width='1280' height='720' fill='%230f172a'/><circle cx='400' cy='360' r='240' fill='%23ef4444' opacity='0.2'/><rect x='80' y='180' width='640' height='160' rx='16' fill='%23dc2626'/><text x='110' y='295' font-family='sans-serif' font-weight='900' font-size='82' fill='white'>LOCAL AI IN PROD</text><rect x='80' y='380' width='520' height='90' rx='12' fill='%231e293b'/><text x='110' y='445' font-family='sans-serif' font-weight='800' font-size='48' fill='%23f8fafc'>THE 1 FATAL ERROR</text><circle cx='1040' cy='360' r='180' fill='%2338bdf8' opacity='0.3'/></svg>",
    result: {
      status: "success",
      metadata: {
        analysis_id: "smp_tech_docker_1793",
        processing_time: 0.12,
        engine_version: "6.0-RESILIENT-CLOUD"
      },
      data: {
        engine_version: "6.0-RESILIENT-CLOUD",
        score: 84,
        tier: "A",
        confidence: "94.2%",
        confidence_range: "±2.4%",
        reliability: "High",
        risk_level: "Low Risk",
        archetype: {
          id: "TECH_PRODUCT_REVIEWS",
          name: "Technology Packaging Reference Model",
          description: "Evaluated against top tech and software development creator benchmarks.",
          primary_driver: "Glanceability Subject Separation & Hook Payoff",
          cv_features: {
            contrast_importance: "High",
            recommended_contrast: 5.5,
            face_importance: "Optional",
            text_density_limit: 5,
            primary_composition: "High-contrast hero badge + terminal screen"
          }
        },
        factors: {
          brightness: 136,
          contrast: 68,
          saturation: 64,
          face_count: 0,
          mobile_readability: 88,
          clutter_level_rating: 3.2,
          wcag_contrast_ratio: 5.8,
          color_palette: ["#0F172A", "#DC2626", "#1E293B", "#38BDF8"],
          focal_x_pct: 54,
          focal_y_pct: 48,
          timestamp_safe_score: 95
        },
        strengths: [
          "High subject-to-background isolation (5.8:1 contrast ratio)",
          "Title hook has strong curiosity gap and optimal front-loading",
          "Clean duration overlay safe-zone clearance (no text in bottom-right)",
          "Clear mobile font scale verified at 150px downscaling"
        ],
        weaknesses: [
          "Consider adding a visual arrow or red ring indicator to direct eye flow",
          "Title has 52 characters — optimal range, but keep key punchline in first 38 chars"
        ],
        improvements: [
          {
            title: "Front-load Key Hook",
            current: "Why 90% of Local AI Deployments Fail...",
            recommended: "Local AI in Prod: Why 90% Fail",
            why: "Smartphones truncate titles after 38 characters. Moving the primary keyword to the front stops scrolling tech leads.",
            priority: "High"
          },
          {
            title: "Text Drop-Shadow Depth",
            current: "Flat white typography",
            recommended: "3px radial black gaussian drop-shadow",
            why: "Separates foreground text from dark slate thumbnail background.",
            priority: "Medium"
          }
        ],
        
        originality: {
          originality_score: 87,
          similarity_risk: "LOW (High originality, fresh visual angle)",
          detected_formula: "Tech Problem-Solution Angle",
          saturation_level: "Optimal Modern Standard",
          formula_description: "Focused primary subject, legible title typography, uncluttered background with clean perimeter.",
          recommendation: "High visual contrast ensures immediate subject recognition on mobile feeds."
        },
        master_report: {
          summary: "PreYT Packaging Intelligence evaluated your video title and thumbnail. Predicted CTR is 8.4% – 11.2%.",
          primary_bottleneck: "Mobile title front-loading",
          packaging_verdict: {
            topic_status: "Strong",
            title_status: "Strong",
            thumbnail_status: "Strong",
            overall_packaging: "High Impact"
          },
          diagnosis: {
            root_cause: "Package evaluated across mobile readability, timestamp danger zones, and hook psychology.",
            severity: "Low",
            evidence: "Title clarity score: 82/100. Visual glanceability score: 86/100. Contrast ratio: 5.8:1.",
            expected_consequence: "High glanceability ensures above-average CTR during the critical initial 48-hour browse push."
          },
          optimization_plan: [
            {
              priority: 1,
              action: "Deliver on Docker stack premise in first 15 seconds",
              rationale: "Prevents early bounce from tech viewers who clicked specifically for containerized production setup."
            },
            {
              priority: 2,
              action: "Add high-contrast badge in bottom left perimeter",
              rationale: "Increases glanceable thumb-stop rate on 375px phone feeds."
            }
          ],
          recommended_angles: [
            {
              angle: "The $0 Local Stack That Replaced Cloud GPUs",
              reason: "Anchors curiosity with an impossible economic benefit ($0)."
            },
            {
              angle: "Stop Running AI in Docker Like This (Huge Mistake)",
              reason: "High psychological loss-aversion hook."
            },
            {
              angle: "How I Deploy 70B Models Locally Without Memory Crashes",
              reason: "Specific authority-driven proof angle."
            }
          ]
        },
        transcript_promise_audit: {
          score: 88,
          bounce_risk: "Low",
          verdict: "Strong Hook Alignment",
          matched_keywords: ["local", "production", "engineers", "docker", "stack", "fatal", "mistake"],
          hook_advice: "Your opening sentence immediately validates the thumbnail premise. Viewers feel rewarded within 10 seconds.",
          word_count: 42,
          estimated_delivery_time_sec: 17
        }
      }
    }
  },
  finance_cloud: {
    id: "finance_cloud",
    label: "SaaS & Finance",
    title: "The $0 Cloud Architecture Powering My Startup in 2026",
    category: "Finance",
    archetype: "Finance & Business Case Studies",
    transcript: "I scaled our SaaS application to over 100,000 active monthly users while paying AWS exactly zero dollars. Here is the open-source Cloudflare Workers and SQLite architecture we used.",
    thumbnailSvgUrl: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='1280' height='720' viewBox='0 0 1280 720'><rect width='1280' height='720' fill='%23052e16'/><rect x='80' y='180' width='580' height='160' rx='16' fill='%2316a34a'/><text x='110' y='295' font-family='sans-serif' font-weight='900' font-size='82' fill='white'>$0 CLOUD STACK</text><rect x='80' y='380' width='480' height='90' rx='12' fill='%2314532d'/><text x='110' y='445' font-family='sans-serif' font-weight='800' font-size='48' fill='%2386efac'>100K USERS SCALE</text><circle cx='1040' cy='360' r='180' fill='%2322c55e' opacity='0.3'/></svg>",
    result: {
      status: "success",
      metadata: {
        analysis_id: "smp_fin_cloud_1794",
        processing_time: 0.11,
        engine_version: "6.0-RESILIENT-CLOUD"
      },
      data: {
        engine_version: "6.0-RESILIENT-CLOUD",
        score: 89,
        tier: "S",
        confidence: "95.1%",
        confidence_range: "±2.1%",
        reliability: "High",
        risk_level: "Low Risk",
        archetype: {
          id: "FINANCE_BUSINESS_CASE_STUDIES",
          name: "Finance & Case Studies Reference Model",
          description: "Evaluated against top business, bootstrapping, and financial case studies.",
          primary_driver: "Economic Asymmetry & Proven Proof Hook",
          cv_features: {
            contrast_importance: "High",
            recommended_contrast: 6.0,
            face_importance: "Recommended",
            text_density_limit: 4,
            primary_composition: "Emerald metrics punchline + dark canvas"
          }
        },
        factors: {
          brightness: 142,
          contrast: 74,
          saturation: 70,
          face_count: 0,
          mobile_readability: 92,
          clutter_level_rating: 2.8,
          wcag_contrast_ratio: 6.2,
          color_palette: ["#052E16", "#16A34A", "#14532D", "#86EFAC"],
          focal_x_pct: 52,
          focal_y_pct: 46,
          timestamp_safe_score: 98
        },
        strengths: [
          "Exceptional high-contrast subject isolation (6.2:1 contrast ratio)",
          "Impossible economic anchor ($0) drives extreme curiosity",
          "Duration safe zone 100% unobstructed"
        ],
        weaknesses: [
          "Title has 54 characters — keep '$0 Cloud Architecture' in the first 25 characters"
        ],
        improvements: [
          {
            title: "Proof Element Anchor",
            current: "Text-only promise ($0 Cloud Stack)",
            recommended: "Verified $0.00 AWS invoice screenshot crop",
            why: "Financial claims require tangible visual proof to maximize click-through credibility.",
            priority: "High"
          }
        ],
        
        originality: {
          originality_score: 92,
          similarity_risk: "LOW (High originality, fresh visual angle)",
          detected_formula: "Economic Anomaly Case Study",
          saturation_level: "Optimal Modern Standard",
          formula_description: "Focused primary subject, legible title typography, uncluttered background with clean perimeter.",
          recommendation: "High visual contrast ensures immediate subject recognition on mobile feeds."
        },
        master_report: {
          summary: "PreYT Packaging Intelligence evaluated your video title and thumbnail. Predicted CTR is 9.6% – 12.8%.",
          primary_bottleneck: "Visual proof verification",
          packaging_verdict: {
            topic_status: "Strong",
            title_status: "Strong",
            thumbnail_status: "Strong",
            overall_packaging: "High Impact"
          },
          diagnosis: {
            root_cause: "High-glanceability packaging with top-tier economic stakes modifier.",
            severity: "Low",
            evidence: "Title score: 90/100. Visual score: 88/100. Contrast ratio: 6.2:1.",
            expected_consequence: "Expected to break through channel baseline views by 3x–5x."
          },
          optimization_plan: [
            {
              priority: 1,
              action: "Reinforce the $0 proof in the opening 10 seconds of your video",
              rationale: "Visual proof verifies the bold claim immediately."
            }
          ],
          recommended_angles: [
            {
              angle: "How I Run a 100K-User Startup for $0/Month on Cloudflare",
              reason: "Direct, ultra-credible specificity."
            }
          ]
        },
        transcript_promise_audit: {
          score: 92,
          bounce_risk: "Low",
          verdict: "Strong Hook Alignment",
          matched_keywords: ["saas", "users", "aws", "zero", "dollars", "cloudflare", "architecture"],
          hook_advice: "Immediate validation. The opening hook matches the thumbnail premise 1:1.",
          word_count: 36,
          estimated_delivery_time_sec: 14
        }
      }
    }
  },
  doc_media: {
    id: "doc_media",
    label: "Documentary",
    title: "How Netflix Accidentally Destroyed Traditional Cable TV",
    category: "Entertainment",
    archetype: "Faceless Documentary",
    transcript: "In 2011, a single pricing miscalculation at Netflix headquarters triggered the fastest collapse of American cable television in modern history. But it wasn't streaming that killed cable — it was this hidden contract.",
    thumbnailSvgUrl: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='1280' height='720' viewBox='0 0 1280 720'><rect width='1280' height='720' fill='%2318181b'/><circle cx='400' cy='360' r='240' fill='%23dc2626' opacity='0.25'/><rect x='80' y='180' width='620' height='160' rx='16' fill='%23991b1b'/><text x='110' y='295' font-family='sans-serif' font-weight='900' font-size='78' fill='white'>THE END OF CABLE</text><rect x='80' y='380' width='520' height='90' rx='12' fill='%2327272a'/><text x='110' y='445' font-family='sans-serif' font-weight='800' font-size='46' fill='%23fca5a5'>THE HIDDEN 2011 CONTRACT</text><circle cx='1040' cy='360' r='180' fill='%23ef4444' opacity='0.2'/></svg>",
    result: {
      status: "success",
      metadata: {
        analysis_id: "smp_doc_cable_1795",
        processing_time: 0.14,
        engine_version: "6.0-RESILIENT-CLOUD"
      },
      data: {
        engine_version: "6.0-RESILIENT-CLOUD",
        score: 91,
        tier: "S",
        confidence: "96.4%",
        confidence_range: "±1.8%",
        reliability: "High",
        risk_level: "Low Risk",
        archetype: {
          id: "DOCUMENTARY_INVESTIGATIVE",
          name: "Faceless Documentary Reference Model",
          description: "Evaluated against top cinematic documentary and media business channels.",
          primary_driver: "High-Stakes Investigation & Hidden Secret Angle",
          cv_features: {
            contrast_importance: "High",
            recommended_contrast: 6.5,
            face_importance: "Optional",
            text_density_limit: 5,
            primary_composition: "Cool cinematic Kelvin grade + high-stakes curiosity title"
          }
        },
        factors: {
          brightness: 130,
          contrast: 76,
          saturation: 68,
          face_count: 0,
          mobile_readability: 94,
          clutter_level_rating: 2.6,
          wcag_contrast_ratio: 6.4,
          color_palette: ["#18181B", "#991B1B", "#27272A", "#FCA5A5"],
          focal_x_pct: 56,
          focal_y_pct: 48,
          timestamp_safe_score: 96
        },
        strengths: [
          "Cinematic color separation (6.4:1 contrast ratio)",
          "Irresistible curiosity gap ('Accidentally Destroyed', 'Hidden Contract')",
          "Perfect mobile 150px downscale clarity"
        ],
        weaknesses: [
          "Ensure thumbnail font maintains high contrast on ultra-bright mobile screens"
        ],
        improvements: [
          {
            title: "Historical Timeline Anchor",
            current: "Generic Netflix logo overlay",
            recommended: "Faint timestamp badge ('2011 vs Today')",
            why: "Creates an immediate curiosity gap regarding the exact historical turning point.",
            priority: "High"
          }
        ],
        
        originality: {
          originality_score: 94,
          similarity_risk: "LOW (High originality, fresh visual angle)",
          detected_formula: "Corporate Drama Mystery Hook",
          saturation_level: "Optimal Modern Standard",
          formula_description: "Focused primary subject, legible title typography, uncluttered background with clean perimeter.",
          recommendation: "High visual contrast ensures immediate subject recognition on mobile feeds."
        },
        master_report: {
          summary: "PreYT Packaging Intelligence evaluated your video title and thumbnail. Predicted CTR is 10.2% – 13.5%.",
          primary_bottleneck: "Pacing of the first 45 seconds",
          packaging_verdict: {
            topic_status: "Strong",
            title_status: "Strong",
            thumbnail_status: "Strong",
            overall_packaging: "High Impact"
          },
          diagnosis: {
            root_cause: "Master-tier curiosity packaging designed for broad browse-feature expansion.",
            severity: "Low",
            evidence: "Title score: 92/100. Visual score: 90/100. Contrast ratio: 6.4:1.",
            expected_consequence: "High likelihood of recommendation to non-subscribers interested in media history."
          },
          optimization_plan: [
            {
              priority: 1,
              action: "Start the voiceover immediately with the 2011 contract reveal",
              rationale: "Immediate intrigue locks in viewer retention."
            }
          ],
          recommended_angles: [
            {
              angle: "The $10B Mistake That Killed Cable TV Overnight",
              reason: "Stakes multiplier with concrete financial figure."
            }
          ]
        },
        transcript_promise_audit: {
          score: 94,
          bounce_risk: "Low",
          verdict: "Strong Hook Alignment",
          matched_keywords: ["netflix", "pricing", "collapse", "cable", "television", "streaming", "contract"],
          hook_advice: "Stellar hook delivery. Answers the curiosity gap immediately.",
          word_count: 40,
          estimated_delivery_time_sec: 16
        }
      }
    }
  }
}

export function getSamplePackage(id?: string | null): SamplePackageInfo {
  if (id && SAMPLE_PACKAGES[id]) {
    return SAMPLE_PACKAGES[id]
  }
  return SAMPLE_PACKAGES.tech_docker
}
