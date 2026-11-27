"use client";

import { useState } from "react";

interface FeaturesEducationProps {
  onOpenHowWeDoIt: () => void;
}

const contrastSlits = [
  "dim",
  "dim",
  "dim",
  "dim",
  "dim",
  "dim",
  "dim",
  "dim",
  "dim",
  "warm",
  "warm",
  "hot",
  "hot",
  "warm",
  "warm",
  "dim",
  "dim",
  "dim",
] as const;

const workflowSteps = [
  {
    title: "1. Frame mobile crops & badge safety first",
    body: "Verify 50-character mobile titles, bottom-right 14:20 timestamp clearances, and corner text legibility inside real dark and light YouTube feeds.",
    stageTag: "Mobile Crop & Safe Zone",
    queueCards: [
      { tag: "Mobile Safe", title: "Trim 61ch title down to 48ch", meta: "48 / 50 chars · No ellipsis" },
      { tag: "Badge Guard", title: "Shift subject right off 14:20 pill", meta: "Bottom-right clear · 16:9" },
    ],
    readyCards: [
      { tag: "Verified", title: "iPhone Dark Feed — zero face clipping", meta: "Passed 2-line preview" },
    ],
  },
  {
    title: "2. Align thumbnail promise with opening 30s",
    body: "PreYT compares your visual promise against the first 30 seconds of script delivery so viewers stay past the initial click.",
    stageTag: "Hook Alignment",
    queueCards: [
      { tag: "Script Sync", title: "Move core payoff into first 18 sec", meta: "Hook score: 94 / 100" },
      { tag: "Visual Match", title: "Headline '4 Free AI Tools' appears at 00:04", meta: "No clickbait gap" },
    ],
    readyCards: [
      { tag: "Retention+", title: "Bounce risk lowered to LOW before publish", meta: "Synced intro & frame" },
    ],
  },
  {
    title: "3. Benchmark directly against live feed peers",
    body: "Stack your candidate packaging right next to high-CTR niche uploads to inspect contrast separation before exporting.",
    stageTag: "Feed Comparison",
    queueCards: [
      { tag: "Contrast 92", title: "Boost warm subject highlight over dark UI", meta: "+31% visual separation" },
      { tag: "Feed Test", title: "A/B hook check with editor in real time", meta: "Winner: Variant B" },
    ],
    readyCards: [
      { tag: "Outlier Fit", title: "Standing out beside 4.1% CTR competitors", meta: "Ready for upload" },
    ],
  },
  {
    title: "4. Score with proven 10× Outlier formulas",
    body: "Filter repeatable structures from outlier breakouts in tech, finance, and deep-dive essays, then apply them to your title queue.",
    stageTag: "10× Outlier Desk",
    queueCards: [
      { tag: "Formula #04", title: "Contrarian Cost Audit ('Replaced Paid Stack')", meta: "8.4× channel baseline" },
      { tag: "Rewrite", title: "3 concise under-50-char variations generated", meta: "Tested on desktop & mobile" },
    ],
    readyCards: [
      { tag: "Locked In", title: "I Replaced Paid Apps With 4 Free AI Tools", meta: "Approved for publish" },
    ],
  },
];

const miniUspList = [
  {
    title: "Accurate crop guards",
    copy: "Test mobile, tablet, and desktop title line wraps before YouTube clips your hook.",
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <rect x="5" y="2" width="14" height="20" rx="2.5" />
        <path d="M9 18h6" />
      </svg>
    ),
  },
  {
    title: "Real dark feed contrast",
    copy: "Spot low-visibility shadows and washed-out text against YouTube #0F0F0F surfaces.",
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="9" />
        <path d="M12 3v18a9 9 0 0 0 0-18Z" fill="currentColor" fillOpacity="0.24" />
      </svg>
    ),
  },
  {
    title: "Zero guesswork edits",
    copy: "Replace gut checks with concrete scores for title length, OCR clarity, and safe zones.",
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="m12 3 2.5 5.2 5.7.8-4.1 4 1 5.7-5.1-2.7-5.1 2.7 1-5.7-4.1-4 5.7-.8L12 3Z" />
      </svg>
    ),
  },
  {
    title: "Fast team sign-off",
    copy: "Review A/B hooks, outlier benchmarks, and final exports in one shareable workspace.",
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M13 2 3 14h9l-1 8 10-12h-9l1-8Z" />
      </svg>
    ),
  },
];

const aiFeatures = [
  {
    title: "50-char title rewrites",
    copy: "Keep crisp tension and keywords before mobile ellipsis hits.",
  },
  {
    title: "Visual curiosity scoring",
    copy: "Check whether your thumbnail poses an immediate open loop.",
  },
  {
    title: "Niche outlier matching",
    copy: "Cross-check patterns from repeatable 10× channel breakouts.",
  },
  {
    title: "First-frame sync",
    copy: "Confirm your opening script reinforces the exact click promise.",
  },
];

export function FeaturesEducation({ onOpenHowWeDoIt }: FeaturesEducationProps) {
  const [activeStep, setActiveStep] = useState(0);
  const currentWf = workflowSteps[activeStep];

  const handleAiOvalClick = () => {
    const dashboardInput = document.getElementById("preyt-title-input");
    if (dashboardInput) {
      dashboardInput.scrollIntoView({ behavior: "smooth", block: "center" });
      window.setTimeout(() => dashboardInput.focus(), 420);
      return;
    }
    onOpenHowWeDoIt();
  };

  return (
    <>
      {/* =================================================================
          ESSENTIALS BENTO + 4-COL BORDERLESS USPS
          ================================================================= */}
      <section className="ref-essentials" id="features">
        <div className="ref-section-header">
          <h2 className="ref-section-h2">
            All the essentials
            <br />
            for pre-upload clarity
          </h2>
          <p className="ref-section-lead">
            From mobile title cutoffs to live feed contrast checks, PreYT validates your entire
            packaging before a single viewer scrolls past.
          </p>
        </div>

        <div className="ref-bento">
          {/* Card 1: Phone Feed Preview (Left, spans 2 rows) */}
          <div className="ac-frame ref-bento-phone-wrap">
            <article className="ac-surface ref-phone-card">
              <div className="ref-bento-copy">
                <h3>Feed-ready packaging</h3>
                <p>
                  Preview your exact thumbnail and 50-character title inside real dark-mode mobile
                  YouTube feeds before publishing.
                </p>
              </div>

              <div className="ref-phone-stage" aria-hidden="true">
                <div className="ref-iphone-bezel">
                  <div className="ref-iphone-screen">
                    <div className="ref-iphone-island-row">
                      <span className="ref-iphone-time">9:41</span>
                      <span className="ref-iphone-island" />
                      <span className="ref-iphone-status">
                        <i />
                      </span>
                    </div>

                    <div className="ref-yt-app-bar">
                      <span className="ref-yt-brand">
                        <span className="ref-yt-play">▶</span>
                        YouTube
                      </span>
                      <span style={{ fontSize: 11, color: "#71717a" }}>Mobile Preview</span>
                    </div>

                    <div className="ref-yt-chip-row">
                      <span className="ref-yt-chip is-on">All</span>
                      <span className="ref-yt-chip">AI Workflows</span>
                      <span className="ref-yt-chip">Creator Tech</span>
                    </div>

                    <div className="ref-yt-feed-thumb">
                      <span className="ref-yt-thumb-badge">Zero Cost Setup</span>
                      <div className="ref-yt-thumb-headline">
                        4 FREE <span>AI TOOLS</span>
                      </div>
                      <span className="ref-yt-duration">14:20</span>
                    </div>

                    <div className="ref-yt-feed-meta">
                      <span className="ref-yt-chan-avatar">SS</span>
                      <div className="ref-yt-feed-text">
                        <h4>I Replaced My Paid Apps With 4 Free AI Tools</h4>
                        <div className="ref-yt-feed-sub">
                          <span className="ref-yt-safe-tag">44/50ch · Safe</span>
                          <span>14K views · 2 hours ago</span>
                        </div>
                      </div>
                    </div>

                    <div className="ref-yt-next-ghost" />
                  </div>
                </div>
              </div>
            </article>
          </div>

          {/* Card 2: Contrast That Scales (Mid-Top) */}
          <div className="ac-frame ref-bento-contrast-wrap">
            <article className="ac-surface ref-contrast-card">
              <div className="ref-slits-stage" aria-hidden="true">
                {contrastSlits.map((tone, idx) => (
                  <span
                    key={idx}
                    className={`ref-slit-bar ${
                      tone === "hot" ? "is-hot" : tone === "warm" ? "is-warm" : ""
                    }`}
                  />
                ))}
              </div>
              <div className="ref-bento-copy-bottom">
                <h3>Contrast that scales</h3>
                <p>Verify thumb focal readability on OLED screens and home feeds.</p>
              </div>
            </article>
          </div>

          {/* Card 3: Collaborate on Hooks (Mid-Bottom) */}
          <div className="ac-frame ref-bento-collab-wrap">
            <article className="ac-surface ref-collab-card">
              <div className="ref-collab-stage" aria-hidden="true">
                <div className="ref-collab-mini-task">
                  <div className="ref-collab-meta">
                    <span>13 Nov, 2025</span>
                    <span className="ref-collab-badge">
                      <i />
                      CTR Ready
                    </span>
                  </div>
                  <div className="ref-collab-input-pill">
                    $0 AI Stack Hook
                    <span className="ref-collab-caret" />
                  </div>
                </div>

                <div className="ref-cursor-tag ref-cursor-erica">
                  <svg width="14" height="16" viewBox="0 0 16 18" fill="none">
                    <path
                      d="M1 1L6.2 15.6L8.7 9.6L14.8 7.5L1 1Z"
                      fill="#ff7a29"
                      stroke="#ffffff"
                      strokeWidth="1.2"
                    />
                  </svg>
                  <span className="ref-cursor-pill">Designer</span>
                </div>

                <div className="ref-cursor-tag ref-cursor-samuel">
                  <svg width="14" height="16" viewBox="0 0 16 18" fill="none">
                    <path
                      d="M1 1L6.2 15.6L8.7 9.6L14.8 7.5L1 1Z"
                      fill="#3f3f46"
                      stroke="#ffffff"
                      strokeWidth="1.2"
                    />
                  </svg>
                  <span className="ref-cursor-pill">Creator</span>
                </div>
              </div>

              <div className="ref-bento-copy-bottom">
                <h3>Compare hooks live</h3>
                <p>Co-edit titles and safe zones with your designer before export.</p>
              </div>
            </article>
          </div>

          {/* Card 4: 30-Second Flight Check (Right Crimson-Solar Pipeline, spans 2 rows) */}
          <div className="ac-frame ac-frame-solar ref-bento-pipeline-wrap">
            <article className="ac-surface ref-pipeline-card">
              <div className="ref-pipeline-list" aria-hidden="true">
                <div className="ref-pipe-step">
                  <span className="ref-pipe-icon is-done">✓</span>
                  <span>Title fits 50-char mobile safe zone</span>
                </div>
                <div className="ref-pipe-connector" />
                <div className="ref-pipe-step">
                  <span className="ref-pipe-icon is-spin">✦</span>
                  <span>Running 14:20 badge &amp; OCR guard</span>
                </div>
                <div className="ref-pipe-connector" />
                <div className="ref-pipe-step is-muted">
                  <span className="ref-pipe-icon is-wait" />
                  <span>Dark-mode contrast score verified</span>
                </div>
                <div className="ref-pipe-connector" />
                <div className="ref-pipe-step is-muted">
                  <span className="ref-pipe-icon is-wait" />
                  <span>First-frame hook aligned with title</span>
                </div>
              </div>

              <div className="ref-pipeline-copy">
                <h3>30-second flight check</h3>
                <p>PreYT catches mobile cutoffs and badge collisions in one automated pass.</p>
              </div>
            </article>
          </div>
        </div>

        {/* 4-column borderless USP items directly below Bento */}
        <div className="ref-mini-features">
          {miniUspList.map((item) => (
            <div className="ref-mini-item" key={item.title}>
              <div className="ac-icon-badge" aria-hidden="true">
                <div className="ac-icon-badge-inner">{item.icon}</div>
              </div>
              <h4>{item.title}</h4>
              <p>{item.copy}</p>
            </div>
          ))}
        </div>
      </section>

      {/* =================================================================
          WORKFLOW SPLIT — Interactive Accordion Left + Pale Sage Showcase Right
          ================================================================= */}
      <section className="ref-workflow-section">
        <div className="ref-workflow">
          <div className="ref-workflow-left">
            <h2>Publish smarter, together</h2>
            <p>
              Move every upload from rough title concept to validated feed packaging without clunky
              mockups or blind guesswork.
            </p>
            <button
              type="button"
              className="ref-how-inline-link"
              onClick={onOpenHowWeDoIt}
            >
              View full 6-part methodology &amp; 10× outlier library →
            </button>

            <div className="ref-accordion" role="tablist" aria-label="PreYT pre-upload workflow">
              {workflowSteps.map((step, index) => {
                const isOpen = index === activeStep;
                return (
                  <div className={`ref-acc-item ${isOpen ? "is-open" : ""}`} key={step.title}>
                    <button
                      type="button"
                      className="ref-acc-trigger"
                      role="tab"
                      aria-selected={isOpen}
                      onClick={() => setActiveStep(index)}
                    >
                      <span>{step.title}</span>
                      <span className="ref-acc-chevron" aria-hidden="true">
                        ›
                      </span>
                    </button>
                    <div className="ref-acc-panel">
                      <p>{step.body}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="ref-workflow-media" aria-hidden="true">
            <div className="ref-wf-board">
              <div className="ref-wf-board-top">
                <div className="ref-wf-crumbs">
                  <span>PreYT Studio</span>
                  <span>/</span>
                  <strong>Q4 Launch Sprint</strong>
                </div>
                <span className="ref-wf-stage-pill">{currentWf.stageTag}</span>
              </div>

              <div className="ref-wf-cols">
                <div className="ref-wf-col">
                  <div className="ref-wf-col-head">
                    <b>Pre-Upload Checks</b>
                    <span>{currentWf.queueCards.length}</span>
                  </div>
                  {currentWf.queueCards.map((card, i) => (
                    <div
                      className={`ref-wf-task ${i === 0 ? "is-active" : ""}`}
                      key={card.title}
                    >
                      <small>{card.tag}</small>
                      <b>{card.title}</b>
                      <span>{card.meta}</span>
                    </div>
                  ))}
                </div>

                <div className="ref-wf-col">
                  <div className="ref-wf-col-head">
                    <b>Ready to Publish</b>
                    <span>{currentWf.readyCards.length}</span>
                  </div>
                  {currentWf.readyCards.map((card) => (
                    <div className="ref-wf-task" key={card.title}>
                      <small style={{ color: "#4ade80" }}>{card.tag}</small>
                      <b>{card.title}</b>
                      <span>{card.meta}</span>
                    </div>
                  ))}
                  <div
                    className="ref-wf-task"
                    style={{
                      opacity: 0.45,
                      borderStyle: "dashed",
                      marginTop: "auto",
                    }}
                  >
                    <b>Drop variant C or click step left</b>
                    <span>Auto-updates mobile crop &amp; score</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =================================================================
          SAY HELLO TO preYT AI — 3-Col Matrix + Radial Vignette +
          Conic-Gradient Rotating Oval "+" Button + 4 Centered AI USPs
          ================================================================= */}
      <section className="ref-ai-section ref-ai-orbits" id="ai">
        <div className="ref-ai-matrix-stage">
          <div className="ref-ai-columns">
            {/* Left Flank Column (Faded by Radial Vignette) */}
            <div className="ref-ai-col" aria-hidden="true">
              <div className="ac-frame ac-frame-elevated">
                <div className="ac-surface ref-ai-task-card">
                  <div className="ref-ai-task-top">
                    <span>11 Nov, 2025</span>
                    <span className="ref-ai-tag">Trim Alert</span>
                  </div>
                  <h4>Shorten title from 63 chars down to 48 chars</h4>
                  <div className="ref-ai-task-foot">
                    <span>Mobile Feed Guard</span>
                    <span>-15ch</span>
                  </div>
                </div>
              </div>

              <div className="ac-frame ac-frame-elevated">
                <div className="ac-surface ref-ai-task-card">
                  <div className="ref-ai-task-top">
                    <span>12 Nov, 2025</span>
                    <span className="ref-ai-tag is-pass">92 Score</span>
                  </div>
                  <h4>Thumbnail dark-mode foreground pop verified</h4>
                  <div className="ref-ai-task-foot">
                    <span>OLED Check</span>
                    <span>Passed</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Center Spotlight Column + Rotating Conic-Gradient Oval Button */}
            <div className="ref-ai-col">
              <div className="ac-frame ac-frame-elevated" style={{ position: "relative", zIndex: 6 }}>
                <div className="ac-surface ref-ai-task-card">
                  <div className="ref-ai-task-top">
                    <span>Today · Upload Desk</span>
                    <span className="ref-ai-tag is-pass">All 6 Checks</span>
                  </div>
                  <h4>
                    I Replaced Paid Apps With 4 Free AI Tools — Zero 14:20 overlap &amp; 44/50 chars
                  </h4>
                  <div className="ref-ai-task-foot">
                    <span>Est. Feed Impact</span>
                    <span style={{ color: "#4ade80", fontWeight: 600 }}>10× Ready</span>
                  </div>
                </div>
              </div>

              {/* Exact Conic-Gradient Rotating 350px Oval Container */}
              <div className="ref-ai-oval-wrap">
                <div className="ref-ai-conic-glow" aria-hidden="true" />
                <div className="ref-ai-oval-inner">
                  <button
                    type="button"
                    className="ref-ai-plus-btn"
                    onClick={handleAiOvalClick}
                    aria-label="Generate AI hook pack inside studio dashboard"
                  >
                    <span className="ref-ai-plus-dot" aria-hidden="true">
                      +
                    </span>
                    <span>Generate Hook Pack</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Right Flank Column (Faded by Radial Vignette) */}
            <div className="ref-ai-col" aria-hidden="true">
              <div className="ac-frame ac-frame-elevated">
                <div className="ac-surface ref-ai-task-card">
                  <div className="ref-ai-task-top">
                    <span>12 Nov, 2025</span>
                    <span className="ref-ai-tag is-pass">94 Sync</span>
                  </div>
                  <h4>Opening 30s script mirrors thumbnail promise</h4>
                  <div className="ref-ai-task-foot">
                    <span>Hook Alignment</span>
                    <span>Matched</span>
                  </div>
                </div>
              </div>

              <div className="ac-frame ac-frame-elevated">
                <div className="ac-surface ref-ai-task-card">
                  <div className="ref-ai-task-top">
                    <span>13 Nov, 2025</span>
                    <span className="ref-ai-tag">Outlier 8.4×</span>
                  </div>
                  <h4>Contrarian cost audit frame outperforms generic guides</h4>
                  <div className="ref-ai-task-foot">
                    <span>Niche Pattern</span>
                    <span>Applied</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="ref-ai-vignette" aria-hidden="true" />
        </div>

        <div className="ref-ai-copy">
          <h2>
            Say hello to <span className="ref-ai-gradient-word">preYT AI</span>
          </h2>
          <p>
            Title compression, badge safe-zone diagnostics, and repeatable 10× outlier rewrites
            built straight into your packaging check.
          </p>
        </div>

        <div className="ref-ai-features">
          {aiFeatures.map((feat) => (
            <div className="ref-ai-feat-col" key={feat.title}>
              <div className="ac-icon-badge" aria-hidden="true">
                <div className="ac-icon-badge-inner">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="m5 12 5 5L20 7" />
                  </svg>
                </div>
              </div>
              <h4>{feat.title}</h4>
              <p>{feat.copy}</p>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}

export default FeaturesEducation;
