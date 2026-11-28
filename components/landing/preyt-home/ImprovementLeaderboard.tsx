"use client";

import { useEffect, useMemo, useState } from "react";
import {
  FEEDBACK_CATEGORIES,
  initialLeaderboardEntries,
  type FeedbackCategory,
  type LeaderboardEntry,
} from "./data/leaderboardSeed";
import { Icon } from "./Icons";

const STORAGE_ENTRIES_KEY = "preyt_leaderboard_entries_v1";
const STORAGE_VOTES_KEY = "preyt_leaderboard_user_votes_v1";

function mapCategoryToBackend(cat: FeedbackCategory): string {
  if (cat === "Feed Simulator") return "Mobile Simulator"
  if (cat === "Outliers & Radar") return "Creator Radar"
  if (cat === "Audit Engine") return "Thumbnail Forensics"
  if (cat === "A/B Split Lab") return "A/B Lab"
  return "General"
}

function mapStatusLabel(status?: string): LeaderboardEntry["status"] {
  if (status === "in_progress") return "In Progress"
  if (status === "planned") return "Planned"
  if (status === "completed") return "Shipped"
  return "Under Review"
}

export function ImprovementLeaderboard() {
  const [entries, setEntries] = useState<LeaderboardEntry[]>(initialLeaderboardEntries);

  const [userVotes, setUserVotes] = useState<Record<string, "up" | "down">>({});
  const [sortBy, setSortBy] = useState<"top" | "newest">("top");
  const [filterCat, setFilterCat] = useState<"All" | FeedbackCategory>("All");
  const [searchTerm, setSearchTerm] = useState("");

  const [author, setAuthor] = useState("");
  const [channelSize, setChannelSize] = useState("");
  const [category, setCategory] = useState<FeedbackCategory>("Audit Engine");
  const [title, setTitle] = useState("");
  const [details, setDetails] = useState("");
  const [submittedNotice, setSubmittedNotice] = useState(false);

  useEffect(() => {
    try {
      const savedEntries = localStorage.getItem(STORAGE_ENTRIES_KEY);
      if (savedEntries) {
        const parsed = JSON.parse(savedEntries) as LeaderboardEntry[];
        if (Array.isArray(parsed) && parsed.length > 0) setEntries(parsed);
      }
      const savedVotes = localStorage.getItem(STORAGE_VOTES_KEY);
      if (savedVotes) setUserVotes(JSON.parse(savedVotes) as Record<string, "up" | "down">);
    } catch {
      // Ignore storage errors
    }

    fetch("/api/suggestions?sort=top", { cache: "no-store" })
      .then((res) => res.json())
      .then((json: { success?: boolean; suggestions?: Array<Record<string, unknown>> }) => {
        if (json?.success && Array.isArray(json.suggestions)) {
          const remoteEntries: LeaderboardEntry[] = json.suggestions.map((s) => {
            const rawCat = String(s.category || "").toLowerCase();
            const mappedCategory: FeedbackCategory =
              rawCat.includes("feed") || rawCat.includes("mobile") || rawCat.includes("thumb")
                ? "Feed Simulator"
                : rawCat.includes("out") || rawCat.includes("trend") || rawCat.includes("radar")
                  ? "Outliers & Radar"
                  : rawCat.includes("split") || rawCat.includes("a/b") || rawCat.includes("compare")
                    ? "A/B Split Lab"
                    : "Audit Engine";

            return {
              id: String(s.id || `srv-${Date.now()}`),
              title: String(s.title || ""),
              details: String(s.description || ""),
              author: String(s.author_name || "Creator Member"),
              channelSize: String(s.author_channel || "YouTube Creator"),
              category: mappedCategory,
              status: mapStatusLabel(String(s.status || "")),
              upvotes: Number(s.upvotes ?? 1),
              downvotes: Number(s.downvotes ?? 0),
              createdAt: s.created_at ? new Date(String(s.created_at)).getTime() : Date.now(),
              timeLabel: s.created_at ? new Date(String(s.created_at)).toLocaleDateString() : "Recently",
            };
          });
          setEntries(remoteEntries);
        }
      })
      .catch(() => {
        // Seed + localStorage fallback remains active
      });
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_ENTRIES_KEY, JSON.stringify(entries));
    } catch {
      // Ignore storage errors
    }
  }, [entries]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_VOTES_KEY, JSON.stringify(userVotes));
    } catch {
      // Ignore storage errors
    }
  }, [userVotes]);

  function handleVote(id: string, direction: "up" | "down") {
    const prev = userVotes[id];
    const nextType = prev === direction ? "clear" : direction;
    setEntries((curr) =>
      curr.map((item) => {
        if (item.id !== id) return item;
        let upvotes = item.upvotes;
        let downvotes = item.downvotes;

        if (prev === "up") upvotes -= 1;
        if (prev === "down") downvotes -= 1;

        if (prev !== direction) {
          if (direction === "up") upvotes += 1;
          else downvotes += 1;
        }
        return { ...item, upvotes, downvotes };
      }),
    );

    setUserVotes((curr) => {
      const next = { ...curr };
      if (prev === direction) delete next[id];
      else next[id] = direction;
      return next;
    });

    fetch("/api/suggestions/vote", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, type: nextType, previousType: prev || null }),
    }).catch(() => {});
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const cleanTitle = title.trim();
    const cleanDetails = details.trim();
    if (!cleanTitle || !cleanDetails) return;

    const cleanAuthor = author.trim() || "Creator Member";
    const cleanChannel = channelSize.trim() || "YouTube Creator";
    let createdId = `fb-${Date.now()}`;

    try {
      const res = await fetch("/api/suggestions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: cleanTitle,
          description: cleanDetails,
          category: mapCategoryToBackend(category),
          author_name: cleanAuthor,
          author_channel: cleanChannel,
        }),
      });
      const json = (await res.json()) as { success?: boolean; suggestion?: { id?: string } };
      if (res.ok && json?.suggestion?.id) {
        createdId = json.suggestion.id;
      }
    } catch {
      // Keep local entry even if API temporarily offline
    }

    const newEntry: LeaderboardEntry = {
      id: createdId,
      title: cleanTitle,
      details: cleanDetails,
      author: cleanAuthor,
      channelSize: cleanChannel,
      category,
      status: "Under Review",
      upvotes: 1,
      downvotes: 0,
      createdAt: Date.now(),
      timeLabel: "Just now",
    };

    setEntries((curr) => [newEntry, ...curr]);
    setUserVotes((curr) => ({ ...curr, [newEntry.id]: "up" }));
    setTitle("");
    setDetails("");
    setAuthor("");
    setChannelSize("");
    setSubmittedNotice(true);
    window.setTimeout(() => setSubmittedNotice(false), 3500);
  }

  const rankedEntries = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    const filtered = entries.filter((item) => {
      const catMatch = filterCat === "All" || item.category === filterCat;
      const queryMatch =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.details.toLowerCase().includes(q) ||
        item.author.toLowerCase().includes(q);
      return catMatch && queryMatch;
    });

    return [...filtered].sort((a, b) => {
      if (sortBy === "newest") return b.createdAt - a.createdAt;
      const scoreDiff = b.upvotes - b.downvotes - (a.upvotes - a.downvotes);
      if (scoreDiff !== 0) return scoreDiff;
      return b.upvotes - a.upvotes;
    });
  }, [entries, filterCat, sortBy, searchTerm]);

  const totalVotesCast = entries.reduce((sum, item) => sum + item.upvotes + item.downvotes, 0);

  return (
    <section className="section leaderboard-section" id="leaderboard">
      <div className="section-heading">
        <h2>Help shape what we build next</h2>
        <p>
          Tell us how we can make PreYT better for your channel. Write a product review or feature
          idea below, and upvote or downvote suggestions from other creators.
        </p>
      </div>

      <div className="leaderboard-layout">
        <form className="leaderboard-composer" onSubmit={handleSubmit}>
          <div className="composer-head">
            <span className="stage-badge">Community Roadmap</span>
            <small className="tabular-nums">
              {entries.length} ideas · {totalVotesCast} votes
            </small>
          </div>
          <h3>Write a review or suggest a feature</h3>
          <p>
            Your feedback enters the live leaderboard immediately and can be voted on by everyone.
          </p>

          <div className="composer-grid">
            <label>
              <span>Your name or handle</span>
              <input
                type="text"
                placeholder="e.g. Alex Kim"
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
                maxLength={40}
              />
            </label>
            <label>
              <span>Channel size / role</span>
              <input
                type="text"
                placeholder="e.g. 45K subs or Editor"
                value={channelSize}
                onChange={(e) => setChannelSize(e.target.value)}
                maxLength={32}
              />
            </label>
          </div>

          <label>
            <span>Area of PreYT</span>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as FeedbackCategory)}
            >
              {FEEDBACK_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </label>

          <label>
            <span>Improvement headline *</span>
            <input
              type="text"
              placeholder="e.g. Export mobile + dark mode preview cards as PNG"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              maxLength={110}
            />
          </label>

          <label>
            <span>How would this make PreYT better? *</span>
            <textarea
              rows={4}
              placeholder="Share what slowed you down, what you want improved, or a workflow you wish existed..."
              value={details}
              onChange={(e) => setDetails(e.target.value)}
              required
              maxLength={420}
            />
          </label>

          <button type="submit" className="button button-red composer-submit">
            <Icon name="plus" /> Post to Leaderboard
          </button>

          {submittedNotice && (
            <div className="composer-toast" role="status">
              <Icon name="check" /> Posted! Your suggestion is now live on the leaderboard.
            </div>
          )}
        </form>

        <div className="leaderboard-board">
          <div className="leaderboard-controls">
            <div className="leaderboard-search">
              <Icon name="search" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search feedback..."
                aria-label="Search feedback leaderboard"
              />
            </div>
            <div className="leaderboard-sort">
              <button
                type="button"
                className={sortBy === "top" ? "sort-active" : ""}
                onClick={() => setSortBy("top")}
              >
                Top Voted
              </button>
              <button
                type="button"
                className={sortBy === "newest" ? "sort-active" : ""}
                onClick={() => setSortBy("newest")}
              >
                Newest
              </button>
            </div>
          </div>

          <div className="leaderboard-filters" role="group" aria-label="Filter by category">
            {(["All", ...FEEDBACK_CATEGORIES] as const).map((cat) => (
              <button
                type="button"
                key={cat}
                className={filterCat === cat ? "lb-filter-active" : ""}
                onClick={() => setFilterCat(cat)}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="leaderboard-list">
            {rankedEntries.map((item, idx) => {
              const netScore = item.upvotes - item.downvotes;
              const myVote = userVotes[item.id];
              const statusSlug = item.status.toLowerCase().replace(/\s+/g, "-");

              return (
                <article className="leaderboard-card" key={item.id}>
                  <div className="vote-column" aria-label={`Vote on ${item.title}`}>
                    <button
                      type="button"
                      className={`vote-btn ${myVote === "up" ? "voted-up" : ""}`}
                      onClick={() => handleVote(item.id, "up")}
                      aria-label={`Upvote (${item.upvotes})`}
                      title="Upvote"
                    >
                      <Icon name="thumbUp" />
                    </button>
                    <strong
                      className={`tabular-nums ${netScore >= 0 ? "net-positive" : "net-negative"}`}
                    >
                      {netScore}
                    </strong>
                    <button
                      type="button"
                      className={`vote-btn ${myVote === "down" ? "voted-down" : ""}`}
                      onClick={() => handleVote(item.id, "down")}
                      aria-label={`Downvote (${item.downvotes})`}
                      title="Downvote"
                    >
                      <Icon name="thumbDown" />
                    </button>
                  </div>

                  <div className="leaderboard-content">
                    <div className="leaderboard-meta-top">
                      <span className="rank-badge tabular-nums">#{idx + 1}</span>
                      <span className="cat-pill">{item.category}</span>
                      <span className={`status-pill status-${statusSlug}`}>{item.status}</span>
                    </div>
                    <h4>{item.title}</h4>
                    <p>{item.details}</p>
                    <div className="leaderboard-meta-bottom">
                      <span>
                        <b>{item.author}</b> · {item.channelSize}
                      </span>
                      <small className="tabular-nums">
                        {item.upvotes} {item.upvotes === 1 ? "upvote" : "upvotes"} ·{" "}
                        {item.downvotes} {item.downvotes === 1 ? "downvote" : "downvotes"} ·{" "}
                        {item.timeLabel}
                      </small>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
