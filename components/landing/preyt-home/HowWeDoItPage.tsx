"use client";

import { useEffect, useRef, useState } from "react";

interface SafeguardStep {
  id: string;
  num: string;
  tag: string;
  title: string;
  summary: string;
  metric: string;
  verdict: string;
}

const safeguardSteps: SafeguardStep[] = [
  {
    id: "predictor",
    num: "01",
    tag: "Packaging Score",
    title: "Score title + thumbnail synergy before export",
    summary:
      "Evaluates Topic Demand, Title Curiosity, and Thumbnail Stop Power as one combined score so you catch weak framing while changes still take seconds.",
    metric: "92 / 100 · Tier S",
    verdict: "Est. Browse CTR: 8.4% – 11.2%",
  },
  {
    id: "simulator",
    num: "02",
    tag: "Mobile & Safe Zone",
    title: "See exact 50-char cutoffs and 14:20 badge overlap",
    summary:
      "Previews your upload inside real iPhone dark feeds at 120px width, marking characters lost behind ellipses and shielding the bottom-right timestamp corner.",
    metric: "44 / 50 Safe Chars",
    verdict: "14:20 Corner 100% Clear",
  },
  {
    id: "retention",
    num: "03",
    tag: "30s Retention Shield",
    title: "Match your first 30 spoken seconds to the thumbnail",
    summary:
      "Flags slow greetings or topic detours in your intro script so the opening frames immediately deliver what made the viewer click.",
    metric: "88 / 100 Hook Match",
    verdict: "00:05 Immediate Visual Payoff",
  },
  {
    id: "ab-lab",
    num: "04",
    tag: "A/B Competitor Lineup",
    title: "Compare Variant A vs. B beside live niche uploads",
    summary:
      "Line up two crops side by side against top-performing niche videos to pick the clearer eye-stopper without uploading unlisted drafts.",
    metric: "+42% Visual Separation",
    verdict: "Variant B Wins at 120px",
  },
  {
    id: "opencv",
    num: "05",
    tag: "OpenCV Contrast",
    title: "Verify Dark Mode edge contrast and single focal focus",
    summary:
      "Measures rim-light separation against YouTube’s #0F0F0F surface and maps rule-of-thirds visual weight so subjects never blur into dark feeds.",
    metric: "5.8 : 1 Rim Contrast",
    verdict: "Locked Single Focal Anchor",
  },
  {
    id: "outliers",
    num: "06",
    tag: "Outliers & Demand",
    title: "Spot 5×–14× outliers and viewer comment gaps",
    summary:
      "Separates repeatable breakout packaging structures from viral noise and surfaces unanswered viewer questions competitors skipped.",
    metric: "11.4× Breakout Formula",
    verdict: "Repeatable Pattern Verified",
  },
];

const outlierShowcase = [
  {
    niche: "Tech & AI Workflows",
    multiplier: "11.4×",
    normal: "18K avg",
    views: "205K views",
    thumbLabel: "$0 AI STACK",
    title: "I Replaced 5 Paid Apps With 4 Free AI Tools",
    formula: "[Personal Swap] + [Specific Count] + [$0 Payoff]",
    note: "Fits inside 44 mobile characters with high-contrast focal badge far clear of 14:20.",
  },
  {
    niche: "Creator Growth",
    multiplier: "8.7×",
    normal: "24K avg",
    views: "209K views",
    thumbLabel: "BEFORE → AFTER",
    title: "Why 90% of Thumbnails Fail in 1.5 Seconds",
    formula: "[Surprising Stat] + [Exact Window] + [Visual Proof]",
    note: "Immediate split visual forces instant self-audit during scroll.",
  },
  {
    niche: "Indie Business",
    multiplier: "9.8×",
    normal: "12K avg",
    views: "118K views",
    thumbLabel: "2.1% → 9.8% CTR",
    title: "How One 4-Word Title Added 140K Views",
    formula: "[Tiny Input Change] + [Concrete View Gain]",
    note: "Shows why fixing packaging outperforms re-editing a finished timeline.",
  },
];

function SafeguardStagePreview({
  step,
  onInspectAudit,
}: {
  step: SafeguardStep;
  onInspectAudit: () => void;
}) {
  return (
    <div className="how-stage-card">
      <div className="how-stage-chrome">
        <div className="how-stage-crumbs">
          <span className="how-stage-dot" />
          <span>{step.num}</span>
          <span>·</span>
          <strong>{step.tag}</strong>
        </div>
        <button type="button" className="how-stage-live-btn" onClick={onInspectAudit}>
          Open in Studio →
        </button>
      </div>

      <div className="how-stage-canvas" key={step.id}>
        {step.id === "predictor" && (
          <div className="how-scene-score">
            <div className="how-dial-ring">
              <div className="how-dial-core">
                <b className="tabular-nums">92</b>
                <span>TIER S</span>
              </div>
            </div>
            <div className="how-bars-col">
              <div className="how-meter-row">
                <div>
                  <span>Title Curiosity</span>
                  <strong className="tabular-nums">94%</strong>
                </div>
                <div className="how-meter-track">
                  <i style={{ width: "94%" }} />
                </div>
              </div>
              <div className="how-meter-row">
                <div>
                  <span>Thumbnail Stop Power</span>
                  <strong className="tabular-nums">91%</strong>
                </div>
                <div className="how-meter-track">
                  <i style={{ width: "91%" }} />
                </div>
              </div>
              <div className="how-meter-row">
                <div>
                  <span>Topic Demand Signal</span>
                  <strong className="tabular-nums">89%</strong>
                </div>
                <div className="how-meter-track">
                  <i style={{ width: "89%" }} />
                </div>
              </div>
            </div>
          </div>
        )}

        {step.id === "simulator" && (
          <div className="how-scene-mobile">
            <div className="how-mini-phone">
              <div className="how-mini-thumb">
                <span className="how-zone-tag">SAFE AREA 16:9</span>
                <div className="how-mini-headline">$0 AI STACK</div>
                <div className="how-corner-guard">
                  <span>14:20</span>
                </div>
              </div>
              <div className="how-mini-title">
                I Replaced Paid Apps With 4 Free AI Tools
                <span className="how-char-ok"> · 41/50ch OK</span>
              </div>
            </div>
          </div>
        )}

        {step.id === "retention" && (
          <div className="how-scene-retention">
            <div className="how-ret-pair">
              <div className="how-ret-pill">
                <small>THUMBNAIL CLAIM</small>
                <strong>&ldquo;$0 Free AI Workflow&rdquo;</strong>
              </div>
              <div className="how-ret-bridge">
                <span>00:05 Payoff Match</span>
              </div>
              <div className="how-ret-pill is-green">
                <small>OPENING SCRIPT</small>
                <strong>&ldquo;Here are all 4 free apps side by side...&rdquo;</strong>
              </div>
            </div>
            <svg viewBox="0 0 360 90" className="how-ret-wave" aria-hidden="true">
              <defs>
                <linearGradient id="retGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#ff852f" stopOpacity="0.34" />
                  <stop offset="100%" stopColor="#ff852f" stopOpacity="0" />
                </linearGradient>
              </defs>
              <path
                d="M10,20 C75,24 120,30 185,32 C250,34 300,38 350,42 L350,86 L10,86 Z"
                fill="url(#retGrad)"
              />
              <path
                d="M10,20 C75,24 120,30 185,32 C250,34 300,38 350,42"
                fill="none"
                stroke="#ff852f"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
              <circle cx="95" cy="26" r="5" fill="#4ade80" />
            </svg>
          </div>
        )}

        {step.id === "ab-lab" && (
          <div className="how-scene-ab">
            <div className="how-ab-card is-dim">
              <span>VARIANT A · 4.1%</span>
              <div className="how-ab-art">Crowded Text · Dark Bg</div>
              <small>Blends into dark feed</small>
            </div>
            <div className="how-ab-card is-win">
              <span>VARIANT B · 9.6% WINNER</span>
              <div className="how-ab-art is-bright">4 FREE APPS</div>
              <small>Clean rim separation</small>
            </div>
          </div>
        )}

        {step.id === "opencv" && (
          <div className="how-scene-opencv">
            <div className="how-grid-3x3">
              <div className="how-focal-point">5.8 : 1 RIM</div>
              <span />
              <span />
              <span />
              <span />
              <span />
              <span />
              <span />
              <span />
            </div>
          </div>
        )}

        {step.id === "outliers" && (
          <div className="how-scene-outlier">
            <div className="how-outlier-compare">
              <div>
                <small>Channel Baseline</small>
                <div className="how-bar-base" />
                <span>18K views</span>
              </div>
              <div>
                <small>Outlier Breakout</small>
                <div className="how-bar-spike" />
                <strong style={{ color: "#ff9c54" }}>205K views (11.4×)</strong>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="how-stage-foot">
        <span>{step.metric}</span>
        <strong>{step.verdict}</strong>
      </div>
    </div>
  );
}

export function HowWeDoItPage({
  onBackHome,
  onInspectAudit,
  onOpenAuth,
}: {
  onBackHome: () => void;
  onInspectAudit: () => void;
  onOpenAuth: () => void;
}) {
  const [activeIdx, setActiveIdx] = useState(0);
  const stepEls = useRef<Array<HTMLButtonElement | null>>([]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        const idxAttr = visible?.target.getAttribute("data-safeguard-idx");
        if (idxAttr !== null && idxAttr !== undefined) {
          setActiveIdx(Number(idxAttr));
        }
      },
      { rootMargin: "-26% 0px -46% 0px", threshold: [0.35, 0.7] },
    );

    stepEls.current.forEach((el) => {
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, []);

  const currentStep = safeguardSteps[activeIdx] ?? safeguardSteps[0];

  return (
    <main className="how-page-main">
      {/* Focused Editorial Sub-Page Header (Zero duplicate CTA clutter) */}
      <section className="how-hero-clean">
        <button type="button" className="how-crumb-btn" onClick={onBackHome}>
          ← Overview / How We Do It
        </button>

        <h1>
          Six safeguards before
          <br />
          a single impression goes live
        </h1>
        <p>
          Scroll through the workflow below to inspect how PreYT validates title cutoffs, 14:20
          badge clearance, OLED contrast, and 10× outlier patterns in one interactive stage.
        </p>
      </section>

      {/* Scroll-Synchronized Split Showcase: Left 6 Steps / Right Morphing Studio Scene */}
      <section className="how-split-stage" id="how-it-works">
        <div className="how-steps-rail">
          {safeguardSteps.map((step, idx) => {
            const isActive = idx === activeIdx;
            return (
              <button
                key={step.id}
                type="button"
                ref={(el) => {
                  stepEls.current[idx] = el;
                }}
                data-safeguard-idx={idx}
                className={`how-step-row ${isActive ? "is-active" : ""}`}
                onClick={() => setActiveIdx(idx)}
              >
                <div className="how-step-top">
                  <span className="how-step-num">{step.num}</span>
                  <span className="how-step-tag">{step.tag}</span>
                  <small className="how-step-metric">{step.metric}</small>
                </div>
                <h3>{step.title}</h3>
                <p>{step.summary}</p>
              </button>
            );
          })}
        </div>

        <div className="how-sticky-preview">
          <SafeguardStagePreview step={currentStep} onInspectAudit={onInspectAudit} />
        </div>
      </section>

      {/* Curated 3-Card Breakout Showcase */}
      <section className="outliers-direct-section" id="outliers">
        <div className="section-heading">
          <h2>Breakout title &amp; thumbnail patterns</h2>
          <p>
            An outlier outperforms a creator&rsquo;s normal baseline by 5×–14× because the packaging
            carries clear visual stakes before a click happens.
          </p>
        </div>

        <div className="how-outlier-trio">
          {outlierShowcase.map((item) => (
            <article className="how-outlier-card" key={item.title}>
              <div className="how-outlier-thumb">
                <span className="how-outlier-mult">{item.multiplier} Avg</span>
                <strong>{item.thumbLabel}</strong>
                <small>
                  {item.normal} → {item.views}
                </small>
              </div>
              <div className="how-outlier-body">
                <span className="od-niche">{item.niche}</span>
                <h3>&ldquo;{item.title}&rdquo;</h3>
                <code>{item.formula}</code>
                <p>{item.note}</p>
              </div>
            </article>
          ))}
        </div>

        <div className="outlier-workflow-bar">
          <span>Want to test your next title &amp; thumbnail against these safeguards right now?</span>
          <button type="button" className="board-foot-btn" onClick={onOpenAuth}>
            Open Live Audit Studio →
          </button>
        </div>
      </section>
    </main>
  );
}
