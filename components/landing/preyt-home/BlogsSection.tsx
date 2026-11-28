"use client";

import { useEffect, useState } from "react";
import { blogArticles, type BlogArticle } from "./data/articles";
import { Icon } from "./Icons";

type CategoryFilter = "All" | BlogArticle["category"];

const categories: CategoryFilter[] = [
  "All",
  "Titles & Thumbnails",
  "Video Strategy",
  "Competitor Research",
];

export function BlogsSection({
  onOpenAuth,
  onOpenResources,
}: {
  onOpenAuth: () => void;
  onOpenResources?: (targetHash?: string) => void;
}) {
  const [filter, setFilter] = useState<CategoryFilter>("All");
  const [activeArticle, setActiveArticle] = useState<BlogArticle | null>(null);

  useEffect(() => {
    if (!activeArticle) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActiveArticle(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeArticle]);

  const filtered =
    filter === "All" ? blogArticles : blogArticles.filter((a) => a.category === filter);
  const featured = filtered[0] ?? blogArticles[0];
  const rest = filtered.slice(1, 4);

  return (
    <section className="light-blogs-section" id="blogs">
      <div className="light-section-inner">
        <div className="light-section-header">
          <span className="light-eyebrow">Resources · PreYT Research Desk</span>
          <h2>Research guides &amp; articles from the preYT Desk</h2>
          <p>
            Evidence-backed playbooks on mobile title cutoffs, duration badge safe zones, dark mode
            contrast, and why high-impression videos still miss clicks.
          </p>

          <div className="light-filter-row" role="tablist" aria-label="Filter articles">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={filter === cat}
                className={filter === cat ? "is-active" : ""}
                onClick={() => setFilter(cat)}
              >
                {cat === "All" ? "All Top Guides" : cat}
              </button>
            ))}
          </div>
        </div>

        {onOpenResources && (
          <div className="light-resources-banner">
            <div>
              <strong>Explore full Resources Hub:</strong> Side-by-side{" "}
              <em>preYT vs. VidIQ / Unlisted Drafts / Canva</em>{" "}
              comparisons, Before &amp; After packaging case logs, and CTR rules.
            </div>
            <div className="light-resources-actions">
              <button type="button" onClick={() => onOpenResources("#comparisons")}>
                Comparison Pages →
              </button>
              <button type="button" onClick={() => onOpenResources("#case-logs")}>
                Case Study Logs →
              </button>
            </div>
          </div>
        )}

        {/* Featured Editorial Lead Card */}
        <article className="blog-lead-card" onClick={() => setActiveArticle(featured)}>
          <div className="blog-lead-body">
            <div className="blog-lead-meta">
              <span className="blog-cat-pill">{featured.category}</span>
              <span className="blog-stat-pill">{featured.featuredStat}</span>
              <small>
                {featured.publishedAt} · {featured.readTime}
              </small>
            </div>
            <h3>{featured.title}</h3>
            <p>{featured.description}</p>
            <div className="blog-lead-takeaway">
              <strong>Key takeaway:</strong> {featured.keyTakeaway}
            </div>
            <button
              type="button"
              className="blog-read-btn"
              onClick={(e) => {
                e.stopPropagation();
                setActiveArticle(featured);
              }}
            >
              Read full research report →
            </button>
          </div>
        </article>

        {/* Clean Light Cards Grid */}
        <div className="light-blog-grid">
          {rest.map((post) => (
            <article
              key={post.slug}
              className="light-blog-card"
              onClick={() => setActiveArticle(post)}
            >
              <div className="lbc-top">
                <span className="blog-cat-pill">{post.category}</span>
                <small>{post.readTime}</small>
              </div>
              <h4>{post.title}</h4>
              <p>{post.description}</p>
              <div className="lbc-stat-note">{post.featuredStat}</div>
              <div className="lbc-foot">
                <div className="lbc-tags">
                  {post.tags.slice(0, 2).map((t) => (
                    <span key={t}>{t}</span>
                  ))}
                </div>
                <button
                  type="button"
                  className="lbc-read-link"
                  onClick={(e) => {
                    e.stopPropagation();
                    setActiveArticle(post);
                  }}
                >
                  Read →
                </button>
              </div>
            </article>
          ))}
        </div>
      </div>

      {/* Light Editorial Reader Modal */}
      {activeArticle && (
        <div
          className="light-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="blog-modal-title"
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

            <h2 id="blog-modal-title">{activeArticle.title}</h2>
            <p className="light-modal-lead">{activeArticle.description}</p>

            <div className="light-modal-takeaway">
              <strong>Key Pre-Upload Takeaway</strong>
              <p>{activeArticle.keyTakeaway}</p>
            </div>

            <div className="light-modal-sections">
              {activeArticle.sections.map((sec) => (
                <section key={sec.heading}>
                  <h3>{sec.heading}</h3>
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
              <span>Ready to check your own video title &amp; thumbnail?</span>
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
    </section>
  );
}
