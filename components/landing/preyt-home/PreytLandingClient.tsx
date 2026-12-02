"use client";

import { useEffect, useRef, useState } from "react";
import "./styles/landing-base.css";
import "./styles/sections.css";
import "./styles/dashboard-light.css";
import "./styles/final-polish.css";
import { AuthModal, GoogleIcon, triggerDirectGoogleLogin } from "./AuthModal";
import { BlackHole } from "./BlackHole";
import { BlogsSection } from "./BlogsSection";
import { CustomerReviews, type PublicTestimonial } from "./CustomerReviews";
import { FeaturesEducation } from "./FeaturesEducation";
import { Footer } from "./Footer";
import { Header } from "./Header";
import { HowWeDoItPage } from "./HowWeDoItPage";
import { ImprovementLeaderboard } from "./ImprovementLeaderboard";
import { PreYTDashboard } from "./PreYTDashboard";
import { PricingSection, type PublicPricingTier } from "./PricingSection";
import { ResourcesPage } from "./ResourcesPage";

interface PublicSiteConfig {
  heroBadge?: string;
  heroEyebrow?: string;
  heroHeadline?: string;
  heroPrimaryCta?: string;
  defaultOutlierNiche?: string;
  featuredDemoHandle?: string;
  reviewsHeading?: string;
  reviewsSubheading?: string;
  reviewsRating?: string;
  reviewsRatingLabel?: string;
  pricingHeading?: string;
  pricingSubheading?: string;
}

interface PublicAnnouncement {
  badge?: string;
  message?: string;
  linkUrl?: string;
  variant?: "gradient-red" | "dark-slate" | "emerald-success" | "amber-warning";
  isActive?: boolean;
}

interface PublicCmsData {
  announcement?: PublicAnnouncement;
  testimonials?: PublicTestimonial[];
  pricing?: PublicPricingTier[];
  siteConfig?: PublicSiteConfig;
}

type PageView = "home" | "how-we-do-it" | "resources";

function getViewFromHash(hash: string): PageView {
  if (hash === "#how-we-do-it" || hash === "#how-it-works" || hash === "#outliers") {
    return "how-we-do-it";
  }
  if (
    hash === "#resources" ||
    hash === "#comparisons" ||
    hash === "#case-logs" ||
    hash === "#research-guides"
  ) {
    return "resources";
  }
  return "home";
}

export function PreytLandingClient() {
  const titleInputRef = useRef<HTMLInputElement>(null);
  const [authOpen, setAuthOpen] = useState(false);
  const [googlePending, setGooglePending] = useState(false);
  const [view, setView] = useState<PageView>("home");
  const [publicCms, setPublicCms] = useState<PublicCmsData | null>(null);
  const [announcementDismissed, setAnnouncementDismissed] = useState(false);

  useEffect(() => {
    const syncHash = () => setView(getViewFromHash(window.location.hash));
    syncHash();
    window.addEventListener("hashchange", syncHash);
    return () => window.removeEventListener("hashchange", syncHash);
  }, []);

  useEffect(() => {
    let active = true;
    fetch("/api/cms/public", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((json: { status?: string; data?: PublicCmsData } | null) => {
        if (active && json?.status === "success" && json.data) {
          setPublicCms(json.data);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const syncBody = () => {
      document.body.classList.toggle("is-scrolled", window.scrollY > 40);
    };
    syncBody();
    window.addEventListener("scroll", syncBody, { passive: true });
    return () => {
      document.body.classList.remove("is-scrolled");
      window.removeEventListener("scroll", syncBody);
    };
  }, []);

  function jumpToLiveAudit() {
    if (view !== "home") {
      setView("home");
      window.history.replaceState(null, "", "#audit");
      window.setTimeout(() => {
        document.getElementById("audit")?.scrollIntoView({ behavior: "smooth", block: "center" });
        titleInputRef.current?.focus();
      }, 90);
      return;
    }

    document.getElementById("audit")?.scrollIntoView({ behavior: "smooth", block: "center" });
    window.setTimeout(() => {
      titleInputRef.current?.focus();
    }, 450);
  }

  function handleNavigate(href: string) {
    if (href === "#how-we-do-it" || href === "#how-it-works" || href === "#outliers") {
      setView("how-we-do-it");
      window.history.replaceState(null, "", href);
      window.setTimeout(() => {
        if (href === "#outliers") {
          document.getElementById("outliers")?.scrollIntoView({ behavior: "smooth" });
        } else {
          window.scrollTo({ top: 0, behavior: "smooth" });
        }
      }, 60);
      return;
    }

    if (
      href === "#resources" ||
      href === "#comparisons" ||
      href === "#case-logs" ||
      href === "#research-guides"
    ) {
      setView("resources");
      window.history.replaceState(null, "", href);
      window.setTimeout(() => {
        const subId = href.slice(1);
        if (subId !== "resources") {
          document.getElementById(subId)?.scrollIntoView({ behavior: "smooth" });
        } else {
          window.scrollTo({ top: 0, behavior: "smooth" });
        }
      }, 60);
      return;
    }

    const scrollTarget = href.startsWith("#") ? href.slice(1) : "";
    if (view !== "home") {
      setView("home");
      window.history.replaceState(null, "", href);
      window.setTimeout(() => {
        if (!scrollTarget || scrollTarget === "top") {
          window.scrollTo({ top: 0, behavior: "smooth" });
        } else {
          document.getElementById(scrollTarget)?.scrollIntoView({ behavior: "smooth" });
        }
      }, 80);
      return;
    }

    window.history.replaceState(null, "", href);
    if (!scrollTarget || scrollTarget === "top") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else {
      document.getElementById(scrollTarget)?.scrollIntoView({ behavior: "smooth" });
    }
  }

  async function handleDirectGoogleHeroClick() {
    setGooglePending(true);
    const redirected = await triggerDirectGoogleLogin("/dashboard");
    setGooglePending(false);
    if (!redirected) {
      setAuthOpen(true);
    }
  }

  const siteCfg = publicCms?.siteConfig;
  const activeAnnouncement =
    !announcementDismissed && publicCms?.announcement?.isActive && publicCms.announcement.message
      ? publicCms.announcement
      : null;

  const announcementBg =
    activeAnnouncement?.variant === "emerald-success"
      ? "linear-gradient(90deg, #059669, #10b981)"
      : activeAnnouncement?.variant === "amber-warning"
        ? "linear-gradient(90deg, #d97706, #f59e0b)"
        : activeAnnouncement?.variant === "dark-slate"
          ? "linear-gradient(90deg, #0f172a, #1e293b)"
          : "linear-gradient(90deg, #dc2626, #ea580c)";

  return (
    <div id="top" className="preyt-landing-root">
      {activeAnnouncement && (
        <div
          role="region"
          aria-label="Announcement"
          style={{
            background: announcementBg,
            color: "#ffffff",
            padding: "8px 16px",
            fontSize: "13px",
            fontWeight: 600,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: "10px",
            flexWrap: "wrap",
            position: "relative",
            zIndex: 60,
          }}
        >
          {activeAnnouncement.badge && (
            <span
              style={{
                background: "rgba(255,255,255,0.2)",
                padding: "2px 8px",
                borderRadius: "999px",
                fontSize: "11px",
                fontWeight: 800,
                letterSpacing: "0.04em",
              }}
            >
              {activeAnnouncement.badge}
            </span>
          )}
          <span>{activeAnnouncement.message}</span>
          {activeAnnouncement.linkUrl && (
            <a
              href={activeAnnouncement.linkUrl}
              style={{
                color: "#ffffff",
                textDecoration: "underline",
                fontWeight: 700,
              }}
            >
              Explore →
            </a>
          )}
          <button
            type="button"
            onClick={() => setAnnouncementDismissed(true)}
            aria-label="Dismiss announcement"
            style={{
              background: "transparent",
              border: "none",
              color: "rgba(255,255,255,0.85)",
              cursor: "pointer",
              fontSize: "15px",
              lineHeight: 1,
              marginLeft: "6px",
            }}
          >
            ×
          </button>
        </div>
      )}

      {view === "home" ? (
        <>
          <section className="hero">
            <Header
              activeView={view}
              onNavigate={handleNavigate}
              onOpenAuth={() => setAuthOpen(true)}
            />

            <div className="hero-copy">
              <div className="eyebrow">
                <span>{siteCfg?.heroBadge || "FREE"}</span>
                {siteCfg?.heroEyebrow || "Pre-upload YouTube packaging & CTR Intelligence"}
              </div>

              <h1>
                {siteCfg?.heroHeadline || "PreYT fixes your title & thumbnail before you hit upload"}
              </h1>

              <div className="hero-cta-row">
                <button
                  type="button"
                  className="button button-dark hero-main-cta"
                  onClick={() => setAuthOpen(true)}
                >
                  {siteCfg?.heroPrimaryCta || "Test My Video Free"}
                </button>
                <button
                  type="button"
                  className="button hero-google-cta"
                  disabled={googlePending}
                  onClick={handleDirectGoogleHeroClick}
                >
                  <GoogleIcon />
                  <span>{googlePending ? "Connecting Google..." : "Continue with Google"}</span>
                </button>
              </div>
            </div>

            <div className="hero-badges-wrap" aria-label="Featured directory launches">
              <p className="hero-badges-kicker">Featured &amp; Verified On</p>
              <div className="hero-badges-strip">
                <a
                  href="https://dodolaunch.com/p/preyt?ref=badge"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hero-badge-link"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="https://dodolaunch.com/badge/preyt?theme=light"
                    alt="PreYT on DodoLaunch"
                    width={200}
                    height={54}
                  />
                </a>
                <a
                  href="https://fazier.com/launches/preyt.integralgroups.in"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hero-badge-link"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="https://fazier.com/api/v1//public/badges/launch_badges.svg?badge_type=launched&theme=light"
                    width={120}
                    height={38}
                    alt="Fazier badge"
                  />
                </a>
                <a
                  href="https://twelve.tools"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hero-badge-link"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="https://twelve.tools/badge1-light.svg"
                    alt="Featured on Twelve Tools"
                    width={148}
                    height={40}
                  />
                </a>
                <a
                  href="https://peerpush.com/p/preyt"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hero-badge-link"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="https://peerpush.com/p/preyt/badge.png"
                    alt="PreYT on PeerPush"
                    width={230}
                    height={65}
                  />
                </a>
                <a
                  href="https://launchaf.com/"
                  target="_blank"
                  rel="noopener noreferrer"
                  data-launchaf-badge="true"
                  className="hero-badge-link"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="https://launchaf.com/api/badge/light?v=launchaf-blue-2026-2"
                    alt="Featured on LaunchAF"
                    width={200}
                    height={56}
                  />
                </a>
              </div>
            </div>

            <BlackHole />

            <div className="board-wrap" id="audit">
              <PreYTDashboard
                titleInputRef={titleInputRef}
                defaultOutlierNiche={siteCfg?.defaultOutlierNiche}
              />
            </div>
          </section>

          <div className="dark-page">
            <div className="solar-flare-transition" />
            <FeaturesEducation
              onOpenHowWeDoIt={() => handleNavigate("#how-we-do-it")}
            />
            <ImprovementLeaderboard />
            <CustomerReviews
              onJumpToAudit={jumpToLiveAudit}
              testimonials={publicCms?.testimonials}
              heading={siteCfg?.reviewsHeading}
              subheading={siteCfg?.reviewsSubheading}
              rating={siteCfg?.reviewsRating}
              ratingLabel={siteCfg?.reviewsRatingLabel}
            />
            <PricingSection
              onOpenAuth={() => setAuthOpen(true)}
              tiers={publicCms?.pricing}
              heading={siteCfg?.pricingHeading}
              subheading={siteCfg?.pricingSubheading}
            />
          </div>

          <div className="solar-rise-transition" />

          <div className="cream-footer-shell">
            <BlogsSection
              onOpenAuth={() => setAuthOpen(true)}
              onOpenResources={(hash) => handleNavigate(hash ?? "#resources")}
            />
            <Footer onOpenAuth={() => setAuthOpen(true)} onNavigate={handleNavigate} />
          </div>
        </>
      ) : view === "resources" ? (
        <div className="dark-page how-view-shell">
          <Header
            activeView={view}
            onNavigate={handleNavigate}
            onOpenAuth={() => setAuthOpen(true)}
          />
          <ResourcesPage
            onBackHome={() => handleNavigate("#top")}
            onInspectAudit={jumpToLiveAudit}
            onOpenAuth={() => setAuthOpen(true)}
          />
          <div className="solar-rise-transition" />
          <div className="cream-footer-shell">
            <Footer onOpenAuth={() => setAuthOpen(true)} onNavigate={handleNavigate} />
          </div>
        </div>
      ) : (
        <div className="dark-page how-view-shell">
          <Header
            activeView={view}
            onNavigate={handleNavigate}
            onOpenAuth={() => setAuthOpen(true)}
          />
          <HowWeDoItPage
            onBackHome={() => handleNavigate("#top")}
            onInspectAudit={jumpToLiveAudit}
            onOpenAuth={() => setAuthOpen(true)}
          />
          <div className="solar-rise-transition" />
          <div className="cream-footer-shell">
            <Footer onOpenAuth={() => setAuthOpen(true)} onNavigate={handleNavigate} />
          </div>
        </div>
      )}

      <AuthModal
        open={authOpen}
        onClose={() => setAuthOpen(false)}
        onOpenPreviewDashboard={jumpToLiveAudit}
      />
    </div>
  );
}
