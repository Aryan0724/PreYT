"use client";

import { useEffect, useState } from "react";
import {
  blogArticles,
  comparisonGuides,
  packagingCaseLogs,
  type BlogArticle,
} from "./data/resourcesData";
import { Icon } from "./Icons";

type ResourceTab = "all" | "comparisons" | "logs" | "blogs";

export function ResourcesPage({
  onBackHome,
  onInspectAudit,
  onOpenAuth,
}: {
  onBackHome: () => void;
  onInspectAudit: () => void;
  onOpenAuth: () => void;
}) {
  const [activeTab, setActiveTab] = useState<ResourceTab>("all");
  const [selectedCompIdx, setSelectedCompIdx] = useState(0);
  const [activeArticle, setActiveArticle] = useState<BlogArticle | null>(null);

  useEffect(() => {
    if (!activeArticle) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActiveArticle(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeArticle]);

  const currentComp = comparisonGuides[selectedCompIdx] ?? comparisonGuides[0];
  const curatedLogs = packagingCaseLogs.slice(0, 3);
  const curatedGuides = blogArticles.slice(0, 4);

  const showComparisons = activeTab === "all" || activeTab === "comparisons";
  const showLogs = activeTab === "all" || activeTab === "logs";
  const showBlogs = activeTab === "all" || activeTab === "blogs";

  return (
    <main className="how-page-main resources-page-main">
      {/* Clean Sub-Page Header — Single CTA Discipline */}
      <section className="how-hero-clean">
        <button type="button" className="how-crumb-btn" onClick={onBackHome}>
          ← Overview / Resources
        </button>

        <h1>
          Real comparisons, case logs
          <br />
          &amp; packaging research
        </h1>
        <p>
          Compare preYT directly against legacy workflows, study audited Before/After CTR fixes, and
          read the data behind every pre-upload check.
        </p>

        <div className="res-filter-tabs" role="tablist" aria-label="Filter resource types">
          {(
            [
              ["all", "All Resources"],
              ["comparisons", "Comparisons"],
              ["logs", "Case Logs"],
              ["blogs", "Research Guides"],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={activeTab === key}
              className={activeTab === key ? "is-active" : ""}
              onClick={() => setActiveTab(key)}
            >
              {label}
            </button>
          ))}
        </div>
      </section>

      {/* 1. Interactive Side-by-Side Comparison Sheet (Replaces 4 cluttered cards) */}
      {showComparisons && (
        <section className="res-block-section" id="comparisons">
          <div className="section-heading">
            <h2>preYT vs. existing workflows</h2>
            <p>Pick any workflow below to inspect every pre-upload difference side by side.</p>
          </div>

          <div className="res-comp-switcher" role="tablist" aria-label="Select comparison target">
            {comparisonGuides.map((item, idx) => (
              <button
                key={item.slug}
                type="button"
                role="tab"
                aria-selected={selectedCompIdx === idx}
                className={selectedCompIdx === idx ? "is-selected" : ""}
                onClick={() => setSelectedCompIdx(idx)}
              >
                vs. {item.competitor}
              </button>
            ))}
          </div>

          <div className="res-spotlight-matrix">
            <div className="res-matrix-head">
              <div>
                <span className="res-tag-orange">{currentComp.badge}</span>
                <h3>{currentComp.title}</h3>
                <p>{currentComp.summary}</p>
              </div>
              <div className="res-verdict-box">
                <small>VERDICT</small>
                <p>{currentComp.verdict}</p>
              </div>
            </div>

            <div className="res-comp-mini-table is-feature-table">
              <div className="res-comp-row is-head">
                <span>Packaging Check</span>
                <span>{currentComp.competitor}</span>
                <span className="is-preyt-col">With preYT</span>
              </div>
              {currentComp.rows.map((row) => (
                <div className="res-comp-row" key={row.aspect}>
                  <b>{row.aspect}</b>
                  <span>{row.legacy}</span>
                  <strong className="is-preyt-col">{row.preyt}</strong>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 2. Audited Before / After Packaging Case Logs (Clean 3-Card Trio) */}
      {showLogs && (
        <section className="res-block-section" id="case-logs">
          <div className="section-heading">
            <h2>Packaging audit logs</h2>
            <p>Concrete pre-publish bugs caught in under 30 seconds — and the fix that shipped.</p>
          </div>

          <div className="res-logs-trio">
            {curatedLogs.map((log) => (
              <article className="res-log-card" key={log.id}>
                <div className="od-header">
                  <span className="od-niche">
                    {log.id.toUpperCase()} · {log.niche}
                  </span>
                  <span className="od-mult">{log.metricLift}</span>
                </div>

                <h3>&ldquo;{log.videoTitle}&rdquo;</h3>

                <div className="od-baseline-bar">
                  <div>
                    <small>Before</small>
                    <strong>{log.beforeMetric}</strong>
                  </div>
                  <span className="od-arrow" aria-hidden="true">
                    →
                  </span>
                  <div className="od-win">
                    <small>After</small>
                    <strong>{log.afterMetric}</strong>
                  </div>
                </div>

                <p className="res-log-line">
                  <b style={{ color: "#fca5a5" }}>Bug:</b> {log.caughtBug}
                </p>
                <p className="res-log-line">
                  <b style={{ color: "#86efac" }}>Fix:</b> {log.fixApplied}
                </p>
              </article>
            ))}
          </div>
        </section>
      )}

      {/* 3. Curated Research Guides (Clean 2x2 Editorial Grid) */}
      {showBlogs && (
        <section className="res-block-section" id="research-guides">
          <div className="section-heading">
            <h2>Research guides</h2>
            <p>Concise empirical playbooks on mobile titles, badge zones, and Dark Mode contrast.</p>
          </div>

          <div className="res-two-col-grid">
            {curatedGuides.map((post) => (
              <article
                className="res-dark-blog-card"
                key={post.slug}
                onClick={() => setActiveArticle(post)}
              >
                <div className="sf-card-top">
                  <span className="res-tag-orange">{post.category}</span>
                  <span className="res-meta-muted">{post.readTime}</span>
                </div>
                <h3>{post.title}</h3>
                <p>{post.description}</p>
                <div className="res-card-footer">
                  <span className="res-stat-inline">{post.featuredStat}</span>
                  <button
                    type="button"
                    className="res-open-btn"
                    onClick={(e) => {
                      e.stopPropagation();
                      setActiveArticle(post);
                    }}
                  >
                    Read Guide →
                  </button>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      <div className="outlier-workflow-bar">
        <span>Test your own upcoming video against these benchmarks inside the live studio.</span>
        <button type="button" className="board-foot-btn" onClick={onInspectAudit}>
          Open Live Studio Preview →
        </button>
      </div>

      {/* Article Reader Modal */}
      {activeArticle && (
        <div
          className="light-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="res-article-modal-title"
          onClick={() => setActiveArticle(null)}
        >
          <div className="light-modal-sheet" onClick={(e) => e.stopPropagation()}>
            <div className="light-modal-bar">
              <div>
                <span className="blog-cat-pill">{activeArticle.category}</span>
                <small>
                  {activeArticle.publishedAt} · {activeArticle.readTime}
                </small>
              </div>
              <button
                type="button"
                className="light-modal-close"
                aria-label="Close article"
                onClick={() => setActiveArticle(null)}
              >
                <Icon name="close" />
              </button>
            </div>

            <h2 id="res-article-modal-title">{activeArticle.title}</h2>
            <p className="light-modal-lead">{activeArticle.description}</p>

            <div className="light-modal-takeaway">
              <strong>Key Pre-Upload Takeaway</strong>
              <p>{activeArticle.keyTakeaway}</p>
            </div>

            <div className="light-modal-sections">
              {activeArticle.sections.map((sec) => (
                <section key={sec.heading}>
                  <h4>{sec.heading}</h4>
                  {sec.body.map((p) => (
                    <p key={p}>{p}</p>
                  ))}
                  {sec.bullets && (
                    <ul>
                      {sec.bullets.map((b) => (
                        <li key={b}>{b}</li>
                      ))}
                    </ul>
                  )}
                </section>
              ))}
            </div>

            <div className="light-modal-footer">
              <span>Want to run these checks on your own thumbnail?</span>
              <button
                type="button"
                className="button button-dark"
                onClick={() => {
                  setActiveArticle(null);
                  onOpenAuth();
                }}
              >
                Test Your Video Free →
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
