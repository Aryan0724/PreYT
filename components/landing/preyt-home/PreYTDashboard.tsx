"use client";

import { useEffect, useRef, useState } from "react";
import { channelArchetypes } from "./data/channelIntelligenceData";
import {
  auditSamples,
  outlierBenchmarks,
  type AuditSample,
} from "./data/dashboardSamples";
import { BrandLogo } from "./BlackHole";
import { Icon, type IconName } from "./Icons";

export type DashboardTab =
  | "channel"
  | "audit"
  | "mobile"
  | "compare"
  | "retention"
  | "outliers"
  | "ai";

const MOBILE_SAFE_LIMIT = 50;

interface UploadedTelemetry {
  contrastScore: number;
  rimContrastRatio: string;
  luminancePct: number;
}

interface TourStep {
  id: string;
  tab: DashboardTab;
  subTab?: "working" | "leaks";
  xPct: number;
  yPct: number;
  title: string;
  caption: string;
}

const GUIDED_TOUR_STEPS: TourStep[] = [
  {
    id: "channel",
    tab: "channel",
    subTab: "working",
    xPct: 16,
    yPct: 15,
    title: "Channel Intelligence",
    caption: "Default view: tracks channel CTR velocity, traffic split & what’s working.",
  },
  {
    id: "leaks",
    tab: "channel",
    subTab: "leaks",
    xPct: 86,
    yPct: 77,
    title: "Channel Leaks Audit",
    caption: "Clicking Leaks exposes exact packaging mistakes costing you clicks.",
  },
  {
    id: "audit",
    tab: "audit",
    xPct: 16,
    yPct: 26,
    title: "Packaging Audit Studio",
    caption: "Tests 14:20 timestamp badge collision, rim contrast & live title rewrites.",
  },
  {
    id: "mobile",
    tab: "mobile",
    xPct: 16,
    yPct: 33,
    title: "Phone Feed View",
    caption: "Checks the 50-char mobile title cutoff side-by-side against rivals.",
  },
  {
    id: "ai",
    tab: "ai",
    xPct: 16,
    yPct: 57,
    title: "PreYT AI Hooks",
    caption: "Rewrites long titles under 50 chars and scripts a tighter 30s intro.",
  },
];

function ThumbnailArtwork({
  sample,
  uploadedUrl,
  showBadge,
  showSafeZone,
}: {
  sample: AuditSample;
  uploadedUrl: string | null;
  showBadge: boolean;
  showSafeZone: boolean;
}) {
  return (
    <div className={`yt-thumb yt-thumb-${sample.theme}`}>
      {uploadedUrl ? (
        <img src={uploadedUrl} alt="Uploaded video thumbnail preview" className="yt-thumb-upload" />
      ) : sample.thumbImage ? (
        <img src={sample.thumbImage} alt={sample.thumbAlt} className="yt-thumb-upload" />
      ) : sample.id === "saas-story" ? (
        <div className="yt-thumb-editorial yt-thumb-editorial-emerald">
          <div className="yt-ed-copy">
            <span className="yt-ed-tag">{sample.niche}</span>
            <strong>{sample.thumbHeadline}</strong>
            <em>{sample.thumbSubtext}</em>
          </div>
          <svg viewBox="0 0 180 110" className="yt-ed-chart" aria-hidden="true">
            <defs>
              <linearGradient id="saas-area" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#22c55e" stopOpacity="0.45" />
                <stop offset="100%" stopColor="#22c55e" stopOpacity="0" />
              </linearGradient>
            </defs>
            <path
              d="M8,96 C38,94 56,78 84,68 C112,58 134,34 170,14 L170,104 L8,104 Z"
              fill="url(#saas-area)"
            />
            <path
              d="M8,96 C38,94 56,78 84,68 C112,58 134,34 170,14"
              fill="none"
              stroke="#4ade80"
              strokeWidth="3"
              strokeLinecap="round"
            />
            <circle cx="170" cy="14" r="4.5" fill="#4ade80" />
          </svg>
        </div>
      ) : (
        <div className="yt-thumb-editorial yt-thumb-editorial-warning">
          <div className="yt-ed-copy">
            <span className="yt-ed-tag yt-ed-tag-muted">{sample.niche}</span>
            <strong>{sample.thumbHeadline}</strong>
            <em>{sample.thumbSubtext}</em>
          </div>
          <div className="yt-ed-desk-silhouette" aria-hidden="true">
            <div className="desk-monitor" />
            <div className="desk-stand" />
          </div>
          {sample.cornerBlockedText && (
            <span className="yt-corner-mistake">{sample.cornerBlockedText}</span>
          )}
        </div>
      )}

      {showSafeZone && (
        <div className="yt-safe-overlay" aria-label="Thumbnail safe zone guide">
          <span className="yt-safe-label">Safe Zone · 16:9</span>
          <div className="yt-danger-corner">
            <span>Duration Zone</span>
          </div>
        </div>
      )}

      {showBadge && <span className="yt-time-badge">{sample.duration}</span>}
    </div>
  );
}

function TrafficDonut({
  browse,
  suggested,
  search,
}: {
  browse: number;
  suggested: number;
  search: number;
}) {
  const r = 38;
  const c = 2 * Math.PI * r;
  const s1 = (browse / 100) * c;
  const s2 = (suggested / 100) * c;
  const s3 = (search / 100) * c;

  return (
    <svg viewBox="0 0 100 100" className="triad-donut-svg" aria-hidden="true">
      <circle cx="50" cy="50" r={r} fill="none" stroke="#EEF2F6" strokeWidth="11" />
      <circle
        cx="50"
        cy="50"
        r={r}
        fill="none"
        stroke="#5D87FF"
        strokeWidth="11"
        strokeDasharray={`${s1} ${c}`}
        strokeDashoffset="0"
        transform="rotate(-90 50 50)"
      />
      <circle
        cx="50"
        cy="50"
        r={r}
        fill="none"
        stroke="#49BEFF"
        strokeWidth="11"
        strokeDasharray={`${s2} ${c}`}
        strokeDashoffset={-s1}
        transform="rotate(-90 50 50)"
      />
      <circle
        cx="50"
        cy="50"
        r={r}
        fill="none"
        stroke="#DCE6FF"
        strokeWidth="11"
        strokeDasharray={`${s3} ${c}`}
        strokeDashoffset={-(s1 + s2)}
        transform="rotate(-90 50 50)"
      />
    </svg>
  );
}

function MiniReachSparkline({ points }: { points: number[] }) {
  const width = 260;
  const height = 58;
  const step = width / Math.max(1, points.length - 1);
  const coords = points.map((v, idx) => {
    const x = idx * step;
    const y = height - 6 - (v / 100) * (height - 14);
    return `${x},${y}`;
  });
  const line = `M ${coords.join(" L ")}`;
  const area = `M 0,${height} L ${coords.join(" L ")} L ${width},${height} Z`;

  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="reach-spark-svg" aria-hidden="true">
      <defs>
        <linearGradient id="spark-fill-blue" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#49BEFF" stopOpacity="0.28" />
          <stop offset="100%" stopColor="#49BEFF" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={area} fill="url(#spark-fill-blue)" />
      <path d={line} fill="none" stroke="#49BEFF" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  );
}

export function PreYTDashboard({
  titleInputRef,
  defaultOutlierNiche = "tech",
}: {
  titleInputRef: React.RefObject<HTMLInputElement | null>;
  defaultOutlierNiche?: string;
}) {
  const [archetypeIndex, setArchetypeIndex] = useState(0);
  const [sampleIndex, setSampleIndex] = useState(0);
  const [customTitle, setCustomTitle] = useState(auditSamples[0].defaultTitle);
  const [activeTab, setActiveTab] = useState<DashboardTab>("channel");
  const [feedTheme, setFeedTheme] = useState<"dark" | "light">("dark");
  const [showBadge, setShowBadge] = useState(true);
  const [showSafeZone, setShowSafeZone] = useState(true);
  const [uploadedThumb, setUploadedThumb] = useState<string | null>(null);
  const [uploadedTelemetry, setUploadedTelemetry] = useState<UploadedTelemetry | null>(null);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [isDragging, setIsDragging] = useState(false);
  const [hoveredBar, setHoveredBar] = useState<number | null>(null);
  const [dnaSubTab, setDnaSubTab] = useState<"working" | "leaks">("working");
  const [tourActive, setTourActive] = useState(() => {
    if (typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
      return false;
    }
    return true;
  });
  const [tourStepIdx, setTourStepIdx] = useState(0);
  const [tourClicking, setTourClicking] = useState(false);
  const [isInView, setIsInView] = useState(false);
  const [isPageVisible, setIsPageVisible] = useState(() =>
    typeof document !== "undefined" ? document.visibilityState === "visible" : true,
  );
  const [isHovered, setIsHovered] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(() =>
    typeof window !== "undefined"
      ? window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false
      : false,
  );
  const [liveOutliers, setLiveOutliers] = useState(outlierBenchmarks);
  const boardWrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = boardWrapRef.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      return;
    }
    const obs = new IntersectionObserver(
      ([entry]) => setIsInView(Boolean(entry?.isIntersecting)),
      { threshold: 0.12 },
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  useEffect(() => {
    const onVis = () => setIsPageVisible(document.visibilityState === "visible");
    document.addEventListener("visibilitychange", onVis);
    const mq = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    const onMotion = () => setPrefersReducedMotion(Boolean(mq?.matches));
    mq?.addEventListener?.("change", onMotion);
    return () => {
      document.removeEventListener("visibilitychange", onVis);
      mq?.removeEventListener?.("change", onMotion);
    };
  }, []);

  useEffect(() => {
    if (!isInView) return;
    let active = true;
    const formatCompactViews = (num: number) => {
      if (!num || num <= 0) return "0";
      if (num >= 1_000_000) return `${(num / 1_000_000).toFixed(1)}M`;
      if (num >= 1_000) return `${(num / 1_000).toFixed(0)}K`;
      return String(num);
    };

    fetch(
      `/api/creator/outlier?niche=${encodeURIComponent(defaultOutlierNiche || "tech")}&limit=5`,
      { cache: "no-store" },
    )
      .then((res) => (res.ok ? res.json() : null))
      .then(
        (
          json: {
            data?: {
              outliers?: Array<{
                title?: string;
                channel_name?: string;
                channel?: string;
                video_views?: number;
                views?: number;
                channel_avg_views?: number;
                outlier_ratio?: number;
                multiplier?: number;
              }>;
            };
            outliers?: Array<{
              title?: string;
              channel_name?: string;
              channel?: string;
              video_views?: number;
              views?: number;
              channel_avg_views?: number;
              outlier_ratio?: number;
              multiplier?: number;
            }>;
          } | null,
        ) => {
          const list = Array.isArray(json?.data?.outliers)
            ? json.data.outliers
            : Array.isArray(json?.outliers)
              ? json.outliers
              : [];
          if (!active || list.length === 0) return;
          setLiveOutliers(
            list.map((o) => {
              const title = String(o.title || "Untitled Video");
              const viewsNum = Number(o.video_views ?? o.views ?? 0);
              const avgNum = Number(o.channel_avg_views ?? 0);
              const ratioNum = Number(o.outlier_ratio ?? o.multiplier ?? 1);
              return {
                niche: defaultOutlierNiche || "YouTube",
                title,
                channel: String(o.channel_name || o.channel || "Creator"),
                baseline: avgNum > 0 ? formatCompactViews(avgNum) : "Baseline",
                views: viewsNum > 0 ? formatCompactViews(viewsNum) : "Trending",
                ratio: `${ratioNum.toFixed(1)}×`,
                titleChars: title.length,
                hook: title.slice(0, 48),
              };
            }),
          );
        },
      )
      .catch(() => {});

    return () => {
      active = false;
    };
  }, [defaultOutlierNiche, isInView]);

  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!tourActive || !isInView || !isPageVisible || isHovered || prefersReducedMotion) return;

    let stepTimer: number | undefined;
    let clickTimer: number | undefined;
    let cancelled = false;

    const scheduleNext = () => {
      stepTimer = window.setTimeout(() => {
        if (cancelled) return;
        const nextIdx = (tourStepIdx + 1) % GUIDED_TOUR_STEPS.length;
        const nextStep = GUIDED_TOUR_STEPS[nextIdx];
        setTourStepIdx(nextIdx);
        setTourClicking(true);

        clickTimer = window.setTimeout(() => {
          if (cancelled) return;
          setTourClicking(false);
          setActiveTab(nextStep.tab);
          if (nextStep.subTab) {
            setDnaSubTab(nextStep.subTab);
          }
        }, 280);
      }, 3400);
    };

    scheduleNext();

    return () => {
      cancelled = true;
      if (stepTimer) window.clearTimeout(stepTimer);
      if (clickTimer) window.clearTimeout(clickTimer);
    };
  }, [tourActive, tourStepIdx, isInView, isPageVisible, isHovered, prefersReducedMotion]);

  const currentTourStep = GUIDED_TOUR_STEPS[tourStepIdx];

  function pauseTourForUser() {
    if (tourActive) {
      setTourActive(false);
      setTourClicking(false);
    }
  }

  function switchTab(nextTab: DashboardTab) {
    pauseTourForUser();
    setActiveTab(nextTab);
  }

  function replayGuidedTour() {
    const first = GUIDED_TOUR_STEPS[0];
    setTourStepIdx(0);
    setActiveTab(first.tab);
    setDnaSubTab("working");
    setTourClicking(false);
    setTourActive(true);
  }

  const archetype = channelArchetypes[archetypeIndex];
  const sample = auditSamples[sampleIndex];
  const charCount = customTitle.trim().length;
  const isTitleSafe = charCount > 0 && charCount <= MOBILE_SAFE_LIMIT;
  const truncatedTitle =
    charCount > MOBILE_SAFE_LIMIT
      ? `${customTitle.slice(0, MOBILE_SAFE_LIMIT).trimEnd()}...`
      : customTitle || "Type a video title above to preview...";

  const effectiveContrast = uploadedTelemetry
    ? uploadedTelemetry.contrastScore
    : sample.contrastScore;
  const effectiveRimRatio = uploadedTelemetry
    ? uploadedTelemetry.rimContrastRatio
    : sample.rimContrastRatio;
  const hasCornerIssue = !uploadedThumb && Boolean(sample.cornerBlockedText);

  const overallScore = Math.max(
    42,
    Math.min(
      99,
      (isTitleSafe ? 42 : 18) +
        (hasCornerIssue ? 12 : 30) +
        Math.round(effectiveContrast * 0.28),
    ),
  );
  const predictedCtr =
    overallScore >= 85 ? "8.4% – 11.2%" : overallScore >= 70 ? "5.2% – 7.1%" : "2.4% – 3.8%";
  const tierLabel = overallScore >= 88 ? "Tier S" : overallScore >= 75 ? "Tier A" : "Tier C";

  useEffect(() => {
    return () => {
      if (uploadedThumb) URL.revokeObjectURL(uploadedThumb);
    };
  }, [uploadedThumb]);

  function selectSample(index: number, openAudit = false) {
    setSampleIndex(index);
    setCustomTitle(auditSamples[index].defaultTitle);
    setUploadedThumb((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return null;
    });
    setUploadedTelemetry(null);
    if (openAudit) switchTab("audit");
  }

  function analyzeImageFile(file: File) {
    const nextUrl = URL.createObjectURL(file);
    setUploadedThumb((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return nextUrl;
    });

    const img = new Image();
    img.onload = () => {
      try {
        const canvas = document.createElement("canvas");
        canvas.width = 160;
        canvas.height = 90;
        const ctx = canvas.getContext("2d");
        if (!ctx) return;
        ctx.drawImage(img, 0, 0, 160, 90);
        const { data } = ctx.getImageData(0, 0, 160, 90);
        let lumSum = 0;
        let lumSq = 0;
        const pixels = data.length / 4;
        for (let i = 0; i < data.length; i += 4) {
          const lum = 0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2];
          lumSum += lum;
          lumSq += lum * lum;
        }
        const mean = lumSum / pixels;
        const std = Math.sqrt(Math.max(0, lumSq / pixels - mean * mean));
        const contrastScore = Math.max(58, Math.min(98, Math.round(45 + std * 0.78)));
        const rimRatio = Math.max(2.1, Math.min(8.9, (mean + std * 0.65) / 28)).toFixed(1);
        setUploadedTelemetry({
          contrastScore,
          rimContrastRatio: `${rimRatio} : 1`,
          luminancePct: Math.round((mean / 255) * 100),
        });
      } catch {
        setUploadedTelemetry(null);
      }
    };
    img.src = nextUrl;
  }

  function handleUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) {
      analyzeImageFile(file);
      switchTab("audit");
    }
  }

  function handleDrop(e: React.DragEvent) {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file && file.type.startsWith("image/")) {
      analyzeImageFile(file);
      switchTab("audit");
    }
  }

  const filteredOutliers = liveOutliers.filter(
    (item) =>
      !searchQuery.trim() ||
      item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.niche.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  const channelKpis: Array<{
    id: string;
    label: string;
    value: string;
    tone: "lavender" | "mint" | "rose" | "sky" | "amber" | "indigo";
    icon: IconName;
    targetTab: DashboardTab;
  }> = [
    {
      id: "ctr",
      label: "Browse CTR",
      value: archetype.kpis.browseCtr,
      tone: "lavender",
      icon: "trending",
      targetTab: "audit",
    },
    {
      id: "contrast",
      label: "Rim Contrast",
      value: archetype.kpis.rimContrast,
      tone: "mint",
      icon: "contrast",
      targetTab: "audit",
    },
    {
      id: "mobile",
      label: "Mobile Safe",
      value: archetype.kpis.mobileSafeRate,
      tone: "rose",
      icon: "scissors",
      targetTab: "mobile",
    },
    {
      id: "hook",
      label: "30s Retention",
      value: archetype.kpis.hookRetention,
      tone: "sky",
      icon: "shield",
      targetTab: "retention",
    },
    {
      id: "outlier",
      label: "Outlier Hit",
      value: archetype.kpis.outlierRate,
      tone: "amber",
      icon: "zap",
      targetTab: "outliers",
    },
    {
      id: "health",
      label: "Audits",
      value: archetype.kpis.uploadsAudited,
      tone: "indigo",
      icon: "barChart",
      targetTab: "channel",
    },
  ];

  const q = searchQuery.trim().toLowerCase();
  const visibleUploads = archetype.recentUploads.filter(
    (u) => !q || u.title.toLowerCase().includes(q),
  );

  return (
    <>
      <div className="preyt-desktop-board-wrap" ref={boardWrapRef}>
        <div
          className={`product-board product-board-light ${sidebarCollapsed ? "board-collapsed" : ""} ${
            isDragging ? "board-dragging" : ""
          }`}
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
          onPointerDown={pauseTourForUser}
          onWheel={pauseTourForUser}
          onKeyDownCapture={pauseTourForUser}
          onFocusCapture={pauseTourForUser}
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
        >
      {tourActive && (
        <div className="tour-cursor-layer" aria-hidden="true">
          <div
            className={`tour-pointer-wrap ${tourClicking ? "is-clicking" : ""}`}
            style={{
              left: `${currentTourStep.xPct}%`,
              top: `${currentTourStep.yPct}%`,
            }}
          >
            <span className="tour-click-ripple" />
            <svg
              className="tour-arrow-svg"
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
            >
              <path
                d="M4.5 3.5L19.5 11.2L12.6 13.4L9.8 20.2L4.5 3.5Z"
                fill="#111827"
                stroke="#ffffff"
                strokeWidth="1.8"
                strokeLinejoin="round"
              />
            </svg>
            <div className={`tour-callout ${currentTourStep.xPct > 65 ? "align-left" : ""}`}>
              <div className="tour-callout-head">
                <span className="tour-step-badge">
                  Auto Walkthrough {tourStepIdx + 1}/{GUIDED_TOUR_STEPS.length}
                </span>
                <strong>{currentTourStep.title}</strong>
              </div>
              <p>{currentTourStep.caption}</p>
            </div>
          </div>
        </div>
      )}
      <aside aria-label="Workspace navigation">
        <div className="board-brand-row">
          <BrandLogo size="sm" variant="light" />
          <button
            type="button"
            className="collapse-btn"
            onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
            aria-label={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
            title={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            <Icon name="sidebar" />
          </button>
        </div>

        <small className="aside-group-label">INTELLIGENCE</small>
        <div className="aside-nav">
          <button
            type="button"
            className={activeTab === "channel" ? "selected-primary" : ""}
            onClick={() => switchTab("channel")}
          >
            <span className="aside-item-left">
              <Icon name="home" /> Channel Intelligence
            </span>
          </button>
        </div>

        <small className="aside-group-label">SOFTWARE FEATURES</small>
        <div className="aside-nav">
          <button
            type="button"
            className={activeTab === "audit" ? "selected" : ""}
            onClick={() => switchTab("audit")}
          >
            <span className="aside-item-left">
              <Icon name="layout" /> Packaging Audit
            </span>
            <small className="aside-count tabular-nums">{overallScore}</small>
          </button>
          <button
            type="button"
            className={activeTab === "mobile" ? "selected" : ""}
            onClick={() => switchTab("mobile")}
          >
            <span className="aside-item-left">
              <Icon name="scissors" /> Phone Feed View
            </span>
            <small className="aside-count">50ch</small>
          </button>
          <button
            type="button"
            className={activeTab === "compare" ? "selected" : ""}
            onClick={() => switchTab("compare")}
          >
            <span className="aside-item-left">
              <Icon name="compare" /> A/B Split Lab
            </span>
            <small className="aside-count">vs 2</small>
          </button>
          <button
            type="button"
            className={activeTab === "retention" ? "selected" : ""}
            onClick={() => switchTab("retention")}
          >
            <span className="aside-item-left">
              <Icon name="shield" /> Retention Shield
            </span>
            <small className="aside-count">30s</small>
          </button>
          <button
            type="button"
            className={activeTab === "outliers" ? "selected" : ""}
            onClick={() => switchTab("outliers")}
          >
            <span className="aside-item-left">
              <Icon name="radar" /> Outliers &amp; Radar
            </span>
            <small className="aside-count">4</small>
          </button>
        </div>

        <small className="aside-group-label">AI</small>
        <div className="aside-nav">
          <button
            type="button"
            className={activeTab === "ai" ? "selected" : ""}
            onClick={() => switchTab("ai")}
          >
            <span className="aside-item-left">
              <Icon name="sparkles" /> PreYT AI Hooks
            </span>
            <small className="aside-count">3</small>
          </button>
        </div>

        <small className="aside-group-label">CHANNEL PRESETS</small>
        <div className="aside-samples">
          {channelArchetypes.map((arch, idx) => (
            <button
              type="button"
              key={arch.id}
              className={archetypeIndex === idx ? "selected" : ""}
              onClick={() => {
                setArchetypeIndex(idx);
                switchTab("channel");
              }}
            >
              <span>{arch.name}</span>
              <em className="pill-good">{arch.healthTier}</em>
            </button>
          ))}
        </div>
      </aside>

      <main>
        {/* Top Search & Utility Bar (TailwindAdmin White Style) */}
        <div className="board-top">
          <div className="board-search">
            <Icon name="search" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search videos, channel benchmarks, or outliers..."
              aria-label="Search channel intelligence"
            />
            <kbd>⌘K</kbd>
          </div>
          <div className="board-top-icons">
            <input ref={fileInputRef} type="file" accept="image/*" onChange={handleUpload} hidden />
            <span
              style={{
                display: "inline-flex",
                alignItems: "center",
                padding: "4px 10px",
                borderRadius: "999px",
                background: "#FEF3C7",
                color: "#92400E",
                border: "1px solid #F59E0B",
                fontSize: "11px",
                fontWeight: 700,
                letterSpacing: "0.02em",
                whiteSpace: "nowrap",
              }}
            >
              Sample data
            </span>
            <button
              type="button"
              className={`tour-toggle-btn ${tourActive ? "is-live" : ""}`}
              onPointerDown={(e) => e.stopPropagation()}
              onClick={() => (tourActive ? pauseTourForUser() : replayGuidedTour())}
            >
              <span className="tour-live-dot" />
              {tourActive ? "Interactive Preview" : "Restart Preview"}
            </button>
            <button
              type="button"
              className="mini-btn"
              onClick={() => fileInputRef.current?.click()}
            >
              <Icon name="upload" /> Upload Draft
            </button>
            <button
              type="button"
              className="icon-circle-btn"
              onClick={() => setFeedTheme(feedTheme === "dark" ? "light" : "dark")}
              aria-label="Toggle YouTube dark or light feed"
              title={`YouTube preview: ${feedTheme === "dark" ? "Dark" : "Light"} Mode`}
            >
              <Icon name="contrast" />
            </button>
            <button
              type="button"
              className="icon-circle-btn"
              onClick={() => switchTab("outliers")}
              aria-label="View outlier alerts"
              title="4 niche outlier alerts"
            >
              <Icon name="bell" />
              <i className="notif-dot" />
            </button>
            <div className="top-avatar" title={`${archetype.channelName} · ${archetype.subs}`}>
              <span>{archetype.avatarInitials}</span>
              <i className="online-ring" aria-hidden="true" />
            </div>
          </div>
        </div>

        <div className="board-scroll-body">
          {/* Welcome Banner (Exact TailwindAdmin #EBF3FE Aesthetic) */}
          <div className="studio-welcome-banner">
            <div className="welcome-left">
              <div className="welcome-avatar">{archetype.avatarInitials}</div>
              <div className="welcome-copy">
                <div className="welcome-headline">
                  <strong>
                    Sample channel
                  </strong>
                  <span>{archetype.name}</span>
                </div>
                <p className="welcome-ai-line">{archetype.aiSummary}</p>
              </div>
            </div>
            <div className="welcome-actions">
              <button
                type="button"
                className="banner-cta-btn"
                onClick={() => {
                  switchTab("audit");
                  window.setTimeout(() => titleInputRef.current?.focus(), 60);
                }}
              >
                Audit Next Video →
              </button>
            </div>
          </div>

          {activeTab === "channel" ? (
            <>
              {/* 6 Soft Pastel Quick-KPI Cards */}
              <div className="kpi-strip" role="list" aria-label="Channel intelligence metrics">
                {channelKpis.map((kpi) => (
                  <button
                    type="button"
                    key={kpi.id}
                    className={`kpi-tile kpi-${kpi.tone}`}
                    onClick={() => switchTab(kpi.targetTab)}
                  >
                    <span className="kpi-icon">
                      <Icon name={kpi.icon} />
                    </span>
                    <small>{kpi.label}</small>
                    <b className="tabular-nums">{kpi.value}</b>
                  </button>
                ))}
              </div>

              {/* Main Analytics Grid: Capsule Bar Chart + Donut & Reach Sparkline */}
              <div className="overview-grid">
                <div className="dash-panel chart-panel">
                  <div className="dash-panel-head">
                    <div>
                      <h4>Channel Packaging Velocity</h4>
                      <p>Channel CTR trajectory vs. {archetype.name} baseline</p>
                    </div>
                    <select
                      className="dash-select"
                      aria-label="Select channel archetype"
                      value={archetypeIndex}
                      onChange={(e) => setArchetypeIndex(Number(e.target.value))}
                    >
                      {channelArchetypes.map((arch, idx) => (
                        <option key={arch.id} value={idx}>
                          {arch.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div
                    className="capsule-chart"
                    role="img"
                    aria-label="Channel velocity vs niche baseline"
                  >
                    <div className="capsule-gridlines" aria-hidden="true">
                      <span>10%</span>
                      <span>7%</span>
                      <span>4%</span>
                      <span>0%</span>
                    </div>
                    <div className="capsule-bars">
                      {archetype.velocitySeries.map((bar, idx) => (
                        <div
                          className="capsule-col"
                          key={bar.label}
                          onMouseEnter={() => setHoveredBar(idx)}
                          onMouseLeave={() => setHoveredBar(null)}
                        >
                          {hoveredBar === idx && (
                            <div className="bar-tooltip tabular-nums">
                              {bar.label}: {(bar.channel / 9).toFixed(1)}% vs{" "}
                              {(bar.niche / 9).toFixed(1)}%
                            </div>
                          )}
                          <div className="capsule-pair">
                            <div
                              className="capsule-bar capsule-opt"
                              style={{ height: `${bar.channel}%` }}
                            />
                            <div
                              className="capsule-bar capsule-base"
                              style={{ height: `${bar.niche}%` }}
                            />
                          </div>
                          <small>{bar.label}</small>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="chart-legend">
                    <span>
                      <i className="leg-opt" /> {archetype.handle} Velocity
                    </span>
                    <span>
                      <i className="leg-base" /> Niche Median Baseline
                    </span>
                  </div>
                </div>

                {/* Right Stack: Traffic & Health Donut + Monthly Reach Sparkline */}
                <div className="overview-right-stack">
                  <div className="dash-panel donut-panel">
                    <div className="donut-info">
                      <small>Channel Health Score</small>
                      <h4 className="tabular-nums">
                        {archetype.healthScore}
                        <span>/100</span>
                      </h4>
                      <div className="donut-lift">
                        <span className="lift-arrow">↗</span>
                        <b>{archetype.kpis.ctrDelta}</b>
                      </div>
                      <div className="donut-legend">
                        <span>
                          <i style={{ background: "#5D87FF" }} /> Browse (
                          {archetype.trafficSplit.browse}%)
                        </span>
                        <span>
                          <i style={{ background: "#49BEFF" }} /> Suggested (
                          {archetype.trafficSplit.suggested}%)
                        </span>
                        <span>
                          <i style={{ background: "#DCE6FF" }} /> Search (
                          {archetype.trafficSplit.search}%)
                        </span>
                      </div>
                    </div>
                    <div className="donut-ring-wrap">
                      <TrafficDonut
                        browse={archetype.trafficSplit.browse}
                        suggested={archetype.trafficSplit.suggested}
                        search={archetype.trafficSplit.search}
                      />
                      <span className="donut-center-label tabular-nums">
                        {archetype.healthTier}
                      </span>
                    </div>
                  </div>

                  <div className="dash-panel reach-panel">
                    <div className="reach-head">
                      <div>
                        <small>28-Day Browse Impressions</small>
                        <h4 className="tabular-nums">{archetype.monthlyReachValue}</h4>
                        <span className="reach-delta">{archetype.monthlyReachDelta}</span>
                      </div>
                      <span className="reach-icon-pill">
                        <Icon name="trending" />
                      </span>
                    </div>
                    <MiniReachSparkline points={archetype.sparklinePoints} />
                  </div>
                </div>
              </div>

              {/* Channel DNA Audit (Working vs Leaks) + Recent Video Packages Table */}
              <div className="channel-bottom-grid">
                <div className="dash-panel dna-panel">
                  <div className="dna-head">
                    <div>
                      <h4>Channel DNA Diagnostic</h4>
                      <p>What drives clicks vs. what leaks retention</p>
                    </div>
                    <div className="dna-toggle" role="tablist">
                      <button
                        type="button"
                        role="tab"
                        aria-selected={dnaSubTab === "working"}
                        className={dnaSubTab === "working" ? "dna-tab-active" : ""}
                        onClick={() => setDnaSubTab("working")}
                      >
                        Working (3)
                      </button>
                      <button
                        type="button"
                        role="tab"
                        aria-selected={dnaSubTab === "leaks"}
                        className={dnaSubTab === "leaks" ? "dna-tab-active-warn" : ""}
                        onClick={() => setDnaSubTab("leaks")}
                      >
                        Leaks (3)
                      </button>
                    </div>
                  </div>

                  <div className="dna-list">
                    {dnaSubTab === "working"
                      ? archetype.workingPatterns.map((item) => (
                          <div className="dna-item dna-item-good" key={item.title}>
                            <div className="dna-item-top">
                              <strong>{item.title}</strong>
                              <span className="dna-metric-good">{item.metric}</span>
                            </div>
                            <p>{item.detail}</p>
                          </div>
                        ))
                      : archetype.leaksToFix.map((item) => (
                          <div className="dna-item dna-item-warn" key={item.title}>
                            <div className="dna-item-top">
                              <strong>{item.title}</strong>
                              <span className="dna-metric-warn">{item.metric}</span>
                            </div>
                            <p>{item.detail}</p>
                            <button
                              type="button"
                              className="dna-fix-link"
                              onClick={() => switchTab(item.targetFeature)}
                            >
                              Open in {item.tag} →
                            </button>
                          </div>
                        ))}
                  </div>
                </div>

                <div className="dash-panel uploads-panel">
                  <div className="dash-panel-head">
                    <div>
                      <h4>Recent Packages &amp; Niche Peers</h4>
                      <p>Click any video to test it inside Software Features</p>
                    </div>
                  </div>

                  <div className="uploads-table">
                    {visibleUploads.map((vid) => (
                      <div className="upload-row" key={vid.title}>
                        <div className="upload-row-main">
                          <b>{vid.title}</b>
                          <small className="tabular-nums">
                            CTR {vid.ctr} · Contrast {vid.contrast}
                          </small>
                        </div>
                        <span
                          className={`upload-status ${
                            vid.status === "Pass" ? "status-mint" : "status-rose"
                          }`}
                        >
                          {vid.status}
                        </span>
                        <button
                          type="button"
                          className="upload-open-btn"
                          onClick={() => selectSample(vid.sampleIndex, true)}
                        >
                          Inspect →
                        </button>
                      </div>
                    ))}
                  </div>

                  <div className="peers-strip">
                    <small>BENCHMARK CREATORS IN {archetype.name.toUpperCase()}</small>
                    <div className="peers-pills">
                      {archetype.peers.map((peer) => (
                        <div className="peer-pill" key={peer.handle}>
                          <b>{peer.handle}</b>
                          <span>{peer.subs}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </>
          ) : (
            /* Software Features Workspace (Live Title Bar + Active Feature Tool) */
            <div className="feature-tool-wrap">
              <div className="tool-title-bar">
                <div className="tool-title-left">
                  <small>Candidate Video Title (Live Tester)</small>
                  <div className="tool-input-row">
                    <input
                      ref={titleInputRef}
                      type="text"
                      className="tool-title-input"
                      value={customTitle}
                      onChange={(e) => setCustomTitle(e.target.value)}
                      placeholder="Type or paste your candidate YouTube title..."
                      aria-label="Draft YouTube video title"
                    />
                    <span className={`char-badge tabular-nums ${isTitleSafe ? "safe" : "warn"}`}>
                      {charCount}/50ch · {isTitleSafe ? "Mobile safe" : "Cuts off"}
                    </span>
                  </div>
                </div>
                <div className="tool-toggles">
                  <button
                    type="button"
                    className={`toggle-chip ${showBadge ? "chip-on" : ""}`}
                    onClick={() => setShowBadge(!showBadge)}
                  >
                    {sample.duration} Badge
                  </button>
                  <button
                    type="button"
                    className={`toggle-chip ${showSafeZone ? "chip-on" : ""}`}
                    onClick={() => setShowSafeZone(!showSafeZone)}
                  >
                    Safe Zone
                  </button>
                  <select
                    className="dash-select"
                    aria-label="Select sample video"
                    value={sampleIndex}
                    onPointerDown={(e) => {
                      e.stopPropagation();
                      pauseTourForUser();
                    }}
                    onFocus={() => pauseTourForUser()}
                    onClick={(e) => e.stopPropagation()}
                    onChange={(e) => {
                      pauseTourForUser();
                      selectSample(Number(e.target.value));
                    }}
                  >
                    {auditSamples.map((s, idx) => (
                      <option key={s.id} value={idx}>
                        {s.shortName}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="audit-stage">
                <div
                  className={`yt-preview-card ${
                    feedTheme === "light" ||
                    activeTab === "retention" ||
                    activeTab === "outliers" ||
                    activeTab === "ai"
                      ? "yt-light"
                      : ""
                  }`}
                >
                  {activeTab === "compare" ? (
                    <div className="compare-feed-list">
                      <div className="compare-row muted-competitor">
                        <div className="mini-comp-thumb-card">
                          <div className="mini-comp-art">
                            <span>10 HABITS</span>
                            <small>SENIOR DEVS</small>
                          </div>
                          <em className="mini-comp-time">12:04</em>
                        </div>
                        <div>
                          <span className="comp-tag">COMPETITOR · EST. 4.1% CTR</span>
                          <b>10 Coding Habits Senior Developers Swear By</b>
                          <small>CodeCraft · 210K views · 1 day ago</small>
                        </div>
                      </div>
                      <div className="compare-row your-video-row">
                        <div className="mini-your-thumb">
                          <ThumbnailArtwork
                            sample={sample}
                            uploadedUrl={uploadedThumb}
                            showBadge={showBadge}
                            showSafeZone={false}
                          />
                        </div>
                        <div>
                          <span className="your-tag">
                            YOUR DRAFT · {tierLabel} · {predictedCtr} CTR
                          </span>
                          <b>{truncatedTitle}</b>
                          <small>
                            {archetype.channelName} · {sample.viewsPreview}
                          </small>
                        </div>
                      </div>
                    </div>
                  ) : activeTab === "mobile" ? (
                    <div className="mobile-viewport-mock">
                      <div className="mobile-mock-bar">
                        <span>iOS YouTube Feed · 375px</span>
                        <em>50ch Cutoff Active</em>
                      </div>
                      <ThumbnailArtwork
                        sample={sample}
                        uploadedUrl={uploadedThumb}
                        showBadge={showBadge}
                        showSafeZone={showSafeZone}
                      />
                      <div className="yt-meta-row">
                        <span className="yt-chan-dot">{archetype.avatarInitials}</span>
                        <div className="yt-meta-copy">
                          <h4>{truncatedTitle}</h4>
                          <p>
                            {archetype.channelName} · {sample.viewsPreview}
                          </p>
                        </div>
                      </div>
                      <div className="mobile-next-ghost" aria-hidden="true">
                        <div />
                        <span>Next video in feed...</span>
                      </div>
                    </div>
                  ) : activeTab === "retention" ? (
                    <div className="retention-stage">
                      <div className="retention-header">
                        <div>
                          <small>THUMBNAIL-TO-TRANSCRIPT PROMISE AUDIT</small>
                          <h4>30-Second Opening Hook Alignment</h4>
                        </div>
                        <span
                          className={`char-badge ${sample.bounceRisk === "LOW" ? "safe" : "warn"}`}
                        >
                          {sample.bounceRisk} BOUNCE RISK
                        </span>
                      </div>
                      <div className="retention-metrics">
                        <div>
                          <small>Hook Alignment</small>
                          <b className="tabular-nums">{sample.hookAlignment}/100</b>
                        </div>
                        <div>
                          <small>Intro Payoff</small>
                          <b className="tabular-nums">{sample.introDelivery}</b>
                        </div>
                        <div>
                          <small>Promise Match</small>
                          <b>{sample.bounceRisk === "LOW" ? "Verified" : "Delayed"}</b>
                        </div>
                      </div>
                      <div className="retention-keywords">
                        <small>Matched Visual Keywords in First 60s Script</small>
                        <div>
                          {sample.matchedKeywords.map((kw) => (
                            <span key={kw}>{kw}</span>
                          ))}
                        </div>
                      </div>
                    </div>
                  ) : activeTab === "outliers" ? (
                    <div className="outlier-stage">
                      <div className="retention-header">
                        <div>
                          <small>LIVE NICHE OUTLIER ENGINE</small>
                          <h4>Breakout Packaging (7×–48× Baseline)</h4>
                        </div>
                        <span className="char-badge safe">{filteredOutliers.length} Outliers</span>
                      </div>
                      <div className="outlier-list">
                        {filteredOutliers.map((item) => (
                          <div className="outlier-item" key={item.title}>
                            <div>
                              <b>{item.title}</b>
                              <small>
                                {item.channel} · {item.baseline} → {item.views} · {item.titleChars}
                                ch
                              </small>
                            </div>
                            <span>{item.ratio}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  ) : activeTab === "ai" ? (
                    <div className="outlier-stage">
                      <div className="retention-header">
                        <div>
                          <small>PREYT AI TITLE REWRITER</small>
                          <h4>Click any mobile-safe hook to test live</h4>
                        </div>
                        <span className="char-badge safe">&lt; 50 chars</span>
                      </div>
                      <div className="outlier-list">
                        {sample.aiTitles.map((idea) => (
                          <button
                            type="button"
                            className="outlier-item ai-hook-btn"
                            key={idea.title}
                            onClick={() => setCustomTitle(idea.title)}
                          >
                            <div>
                              <b>{idea.title}</b>
                              <small>
                                Angle: {idea.angle} · Click to load into live tester
                              </small>
                            </div>
                            <span>{idea.title.length}ch</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <>
                      <ThumbnailArtwork
                        sample={sample}
                        uploadedUrl={uploadedThumb}
                        showBadge={showBadge}
                        showSafeZone={showSafeZone}
                      />
                      <div className="yt-meta-row">
                        <span className="yt-chan-dot">{archetype.avatarInitials}</span>
                        <div className="yt-meta-copy">
                          <h4>
                            <span>{customTitle.slice(0, MOBILE_SAFE_LIMIT)}</span>
                            {charCount > MOBILE_SAFE_LIMIT && (
                              <del title="Hidden behind ... on mobile phones">
                                {customTitle.slice(MOBILE_SAFE_LIMIT)}
                              </del>
                            )}
                          </h4>
                          <p>
                            {archetype.channelName} · {sample.viewsPreview}
                          </p>
                        </div>
                      </div>
                    </>
                  )}
                </div>

                <div className="audit-checks">
                  <article className="diagnostic-card">
                    <div className="check-head">
                      <span className="diag-title">
                        <i className={`dot ${isTitleSafe ? "dot-pass" : "dot-warn"}`} /> Mobile
                        Title Cutoff
                      </span>
                      <em className={isTitleSafe ? "pill-neutral-pass" : "pill-neutral-warn"}>
                        {isTitleSafe ? "Clear" : "Truncated"}
                      </em>
                    </div>
                    <p>
                      {isTitleSafe
                        ? `Full hook fits cleanly on mobile (${charCount}/${MOBILE_SAFE_LIMIT} chars).`
                        : `Last ${charCount - MOBILE_SAFE_LIMIT} characters hide behind "..." on phones.`}
                    </p>
                    <div className="diag-meta-row">
                      <span>Surface: iOS &amp; Android</span>
                      <span>Target ≤ 50ch</span>
                    </div>
                  </article>

                  <article className="diagnostic-card">
                    <div className="check-head">
                      <span className="diag-title">
                        <i className={`dot ${!hasCornerIssue ? "dot-pass" : "dot-warn"}`} />{" "}
                        {sample.duration} Corner Badge
                      </span>
                      <em className={!hasCornerIssue ? "pill-neutral-pass" : "pill-neutral-warn"}>
                        {!hasCornerIssue ? "Corner Safe" : "Overlap"}
                      </em>
                    </div>
                    <p>
                      {!hasCornerIssue
                        ? "Bottom-right corner is clear of text or faces behind the duration pill."
                        : "Bottom-right text collides with YouTube’s duration timestamp."}
                    </p>
                    <div className="diag-meta-row">
                      <span>Zone: Bottom-Right 12%</span>
                      <span>16:9 Safe</span>
                    </div>
                  </article>

                  <article className="diagnostic-card">
                    <div className="check-head">
                      <span className="diag-title">
                        <i
                          className={`dot ${effectiveContrast >= 80 ? "dot-pass" : "dot-warn"}`}
                        />{" "}
                        OpenCV Contrast Telemetry
                      </span>
                      <em
                        className={
                          effectiveContrast >= 80 ? "pill-neutral-pass" : "pill-neutral-warn"
                        }
                      >
                        {effectiveRimRatio}
                      </em>
                    </div>
                    <p>
                      {effectiveContrast >= 80
                        ? `Crisp ${effectiveContrast}% feed separation against #0F0F0F Dark Mode.`
                        : "Low edge separation blends into Dark Mode feeds. Raise subject rim light."}
                    </p>
                    <div className="diag-meta-row">
                      <span>
                        Glance:{" "}
                        {uploadedTelemetry
                          ? `${uploadedTelemetry.luminancePct}% Lum`
                          : sample.glanceability}
                      </span>
                      <span>Focal: {sample.focalPoint}</span>
                    </div>
                  </article>
                </div>
              </div>
            </div>
          )}
        </div>

        <footer className="board-footer" aria-label="Workspace telemetry bar">
          <div className="board-footer-left">
            <span className="board-foot-dot" aria-hidden="true" />
            <strong>PreYT Studio Ready</strong>
            <span className="board-foot-sep">·</span>
            <span className="tabular-nums">
              Title: {charCount}/{MOBILE_SAFE_LIMIT}ch (
              {isTitleSafe ? "Mobile safe" : "Truncates"})
            </span>
            <span className="board-foot-sep">·</span>
            <span className="tabular-nums">
              Score: {overallScore}/100 ({tierLabel})
            </span>
          </div>
          <div className="board-footer-right">
            <span>Feed: {feedTheme === "dark" ? "Dark #0F0F0F" : "Light"}</span>
            {activeTab !== "audit" ? (
              <button
                type="button"
                className="board-foot-btn"
                onClick={() => switchTab("audit")}
              >
                Open Packaging Audit →
              </button>
            ) : (
              <button
                type="button"
                className="board-foot-btn"
                onClick={() => switchTab("channel")}
              >
                Back to Channel Intelligence
              </button>
            )}
          </div>
        </footer>
      </main>
        </div>
      </div>

      {/* Purpose-built compact Mobile Studio Preview shown on phones (<= 768px) */}
      <div className="preyt-mobile-board-wrap" aria-label="PreYT Mobile Studio preview">
        <div className="pm-topbar">
          <div className="pm-top-left">
            <BrandLogo size="sm" variant="light" />
            <span className="pm-studio-pill">Studio</span>
          </div>
          <div className="pm-top-right">
            <span className="pm-sub-pill">{archetype.avatarInitials} · {archetype.subs}</span>
            <button
              type="button"
              className="pm-audit-btn"
              onClick={() => switchTab("audit")}
            >
              + Audit
            </button>
          </div>
        </div>

        <div className="pm-tabs" role="tablist" aria-label="Mobile dashboard sections">
          {(
            [
              { id: "channel", label: "Overview" },
              { id: "audit", label: "Audit" },
              { id: "mobile", label: "Phone View" },
              { id: "compare", label: "A/B Lab" },
              { id: "retention", label: "30s Hook" },
              { id: "outliers", label: "Outliers" },
              { id: "ai", label: "AI Hooks" },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={activeTab === t.id}
              className={activeTab === t.id ? "is-active" : ""}
              onClick={() => switchTab(t.id)}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="pm-body">
          {activeTab === "channel" && (
            <div className="pm-section">
              <div className="pm-welcome">
                <div className="pm-welcome-head">
                  <strong>{archetype.channelName}</strong>
                  <span>{archetype.name}</span>
                </div>
                <p>Top packaging signals before you hit publish.</p>
              </div>

              <div className="pm-kpi-grid">
                {channelKpis.slice(0, 4).map((kpi) => (
                  <button
                    key={kpi.id}
                    type="button"
                    className={`pm-kpi pm-kpi-${kpi.tone}`}
                    onClick={() => switchTab(kpi.targetTab)}
                  >
                    <small>{kpi.label}</small>
                    <b className="tabular-nums">{kpi.value}</b>
                  </button>
                ))}
              </div>

              <div className="pm-latest-card">
                <div className="pm-latest-top">
                  <span className="pm-badge-good">{overallScore}/100 Ready</span>
                  <span className="pm-muted-sm">{charCount}/{MOBILE_SAFE_LIMIT}ch phone fit</span>
                </div>
                <p className="pm-latest-title">{customTitle || sample.defaultTitle}</p>
                <button
                  type="button"
                  className="pm-link-btn"
                  onClick={() => switchTab("audit")}
                >
                  Open Live Thumbnail &amp; Title Check →
                </button>
              </div>
            </div>
          )}

          {activeTab === "audit" && (
            <div className="pm-section">
              <div className="pm-thumb-box">
                <ThumbnailArtwork
                  sample={sample}
                  uploadedUrl={uploadedThumb}
                  showBadge={true}
                  showSafeZone={true}
                />
              </div>
              <div className="pm-input-block">
                <div className="pm-input-head">
                  <span>Test Title</span>
                  <small className={isTitleSafe ? "pm-safe" : "pm-warn"}>
                    {charCount}/{MOBILE_SAFE_LIMIT}ch {isTitleSafe ? "· Fits phone" : "· Cut off"}
                  </small>
                </div>
                <input
                  type="text"
                  value={customTitle}
                  onChange={(e) => setCustomTitle(e.target.value)}
                  className="pm-title-input"
                  aria-label="Test mobile video title"
                />
              </div>
              <div className="pm-score-strip">
                <div>
                  <small>Score</small>
                  <b>{overallScore}/100</b>
                </div>
                <div>
                  <small>Est. CTR</small>
                  <b>{predictedCtr}</b>
                </div>
                <div>
                  <small>Grade</small>
                  <b>{tierLabel}</b>
                </div>
              </div>
            </div>
          )}

          {activeTab === "mobile" && (
            <div className="pm-section">
              <div className="pm-mode-bar">
                <span>Phone Feed Preview</span>
                <button
                  type="button"
                  className="pm-theme-toggle"
                  onClick={() => setFeedTheme(feedTheme === "dark" ? "light" : "dark")}
                >
                  {feedTheme === "dark" ? "Dark Mode" : "Light Mode"}
                </button>
              </div>
              <div className={`pm-yt-card ${feedTheme === "dark" ? "is-dark" : "is-light"}`}>
                <div className="pm-yt-thumb">
                  <ThumbnailArtwork
                    sample={sample}
                    uploadedUrl={uploadedThumb}
                    showBadge={true}
                    showSafeZone={false}
                  />
                </div>
                <div className="pm-yt-meta">
                  <div className="pm-yt-av">{archetype.avatarInitials}</div>
                  <div className="pm-yt-txt">
                    <strong>{truncatedTitle}</strong>
                    <span>{archetype.channelName} · {sample.viewsPreview}</span>
                  </div>
                </div>
              </div>
              <p className="pm-hint">
                {isTitleSafe
                  ? `Clean fit: all ${charCount} characters stay visible without "..." cutoff.`
                  : `Truncated at ${MOBILE_SAFE_LIMIT} chars — shorten to keep your hook visible.`}
              </p>
            </div>
          )}

          {activeTab === "compare" && (
            <div className="pm-section">
              <div className="pm-ab-grid">
                <div className="pm-ab-card">
                  <span className="pm-ab-tag">Option A</span>
                  <div className="pm-ab-thumb">
                    <ThumbnailArtwork sample={auditSamples[2]} uploadedUrl={null} showBadge={true} showSafeZone={false} />
                  </div>
                  <strong>Score: 68/100</strong>
                  <small>Corner badge overlap</small>
                </div>
                <div className="pm-ab-card is-winner">
                  <span className="pm-ab-tag is-win">Option B · Winner</span>
                  <div className="pm-ab-thumb">
                    <ThumbnailArtwork sample={sample} uploadedUrl={uploadedThumb} showBadge={true} showSafeZone={false} />
                  </div>
                  <strong>Score: {overallScore}/100</strong>
                  <small>Clear subject &amp; 50ch title</small>
                </div>
              </div>
            </div>
          )}

          {activeTab === "retention" && (
            <div className="pm-section">
              <div className="pm-welcome">
                <div className="pm-welcome-head">
                  <strong>First 30s Intro Check</strong>
                  <span>{sample.hookAlignment}/100 Match</span>
                </div>
                <p>Confirms your title promise in {sample.introDelivery} ({sample.bounceRisk} early bounce risk).</p>
              </div>
              <div className="pm-list">
                <div className="pm-list-item">
                  <span className="pm-dot-ok" />
                  <span>Title promise keywords spoken in opening 15 seconds.</span>
                </div>
                <div className="pm-list-item">
                  <span className="pm-dot-ok" />
                  <span>Zero &ldquo;Hey guys / subscribe&rdquo; filler before core hook.</span>
                </div>
              </div>
            </div>
          )}

          {activeTab === "outliers" && (
            <div className="pm-section">
              <div className="pm-list">
                {liveOutliers.slice(0, 2).map((o) => (
                  <div key={o.title} className="pm-outlier-row">
                    <div className="pm-outlier-top">
                      <span className="pm-badge-good">{o.ratio} Avg</span>
                      <small>{o.views} views</small>
                    </div>
                    <strong>{o.title}</strong>
                    <button
                      type="button"
                      className="pm-link-btn"
                      onClick={() => {
                        setCustomTitle(o.title);
                        switchTab("audit");
                      }}
                    >
                      Test this title →
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === "ai" && (
            <div className="pm-section">
              <div className="pm-list">
                {sample.aiTitles.slice(0, 2).map((t) => (
                  <div key={t.title} className="pm-outlier-row">
                    <div className="pm-outlier-top">
                      <span className="pm-badge-good">{t.angle}</span>
                      <small>{t.chars}ch · Mobile safe</small>
                    </div>
                    <strong>{t.title}</strong>
                    <button
                      type="button"
                      className="pm-link-btn"
                      onClick={() => {
                        setCustomTitle(t.title);
                        switchTab("mobile");
                      }}
                    >
                      Preview on Phone →
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="pm-footer">
          <span>PreYT Mobile Studio · {charCount}/{MOBILE_SAFE_LIMIT}ch</span>
          <strong>{overallScore}/100 ({tierLabel})</strong>
        </div>
      </div>
    </>
  );
}
