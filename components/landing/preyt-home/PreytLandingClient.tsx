"use client";

import { useEffect, useRef, useState } from "react";
import "./styles/landing-base.css";
import "./styles/sections.css";
import "./styles/dashboard-light.css";
import "./styles/final-polish.css";
import { AuthModal, GoogleIcon, triggerDirectGoogleLogin, type AuthModalTrigger } from "./AuthModal";
import { InAppBrowserBanner } from "@/components/auth/inapp-browser-banner";
import { BlackHole } from "./BlackHole";
import { BlogsSection } from "./BlogsSection";
import { FeaturesEducation } from "./FeaturesEducation";
import { Footer } from "./Footer";
import { Header } from "./Header";
import { HowWeDoItPage } from "./HowWeDoItPage";
import { ImprovementLeaderboard } from "./ImprovementLeaderboard";
import { PreYTDashboard } from "./PreYTDashboard";
import { PricingSection, type PublicPricingTier } from "./PricingSection";
import { ResourcesPage } from "./ResourcesPage";
import type { PublicTestimonial } from "./CustomerReviews";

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
  const [authTrigger, setAuthTrigger] = useState<AuthModalTrigger>("cta");
  const [googlePending, setGooglePending] = useState(false);

  function openAuth(trigger: AuthModalTrigger = "cta") {
    setAuthTrigger(trigger);
    setAuthOpen(true);
  }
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
      openAuth("cta");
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
      <InAppBrowserBanner />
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
              onOpenAuth={() => openAuth("nav")}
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
                  onClick={() => openAuth("cta")}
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

            <BlackHole />
          </section>

          <section
            aria-label="How it works"
            style={{
              background: "#FAF9F6",
              borderTop: "1px solid #E5E7EB",
              borderBottom: "1px solid #E5E7EB",
              padding: "28px 20px",
            }}
          >
            <div
              style={{
                maxWidth: "960px",
                margin: "0 auto",
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
                gap: "16px",
              }}
            >
              {[
                { step: "1", text: "Paste your title." },
                { step: "2", text: "See the phone preview and flags." },
                { step: "3", text: "Fix and upload." },
              ].map((item) => (
                <div
                  key={item.step}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "12px",
                    background: "#ffffff",
                    border: "1px solid #E5E7EB",
                    borderRadius: "12px",
                    padding: "14px 16px",
                  }}
                >
                  <span
                    style={{
                      width: "26px",
                      height: "26px",
                      borderRadius: "999px",
                      background: "#111827",
                      color: "#ffffff",
                      display: "inline-flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: "12px",
                      fontWeight: 700,
                      flexShrink: 0,
                    }}
                  >
                    {item.step}
                  </span>
                  <span style={{ fontSize: "14px", fontWeight: 600, color: "#111827" }}>
                    {item.text}
                  </span>
                </div>
              ))}
            </div>
          </section>

          <div className="dark-page">
            <div className="solar-flare-transition" />
            <FeaturesEducation
              onOpenHowWeDoIt={() => handleNavigate("#how-we-do-it")}
            />
            <div className="board-wrap" id="audit" style={{ marginTop: "32px", marginBottom: "32px" }}>
              <PreYTDashboard
                titleInputRef={titleInputRef}
                defaultOutlierNiche={siteCfg?.defaultOutlierNiche}
              />
            </div>
            <PricingSection
              onOpenAuth={() => openAuth("cta")}
              onJumpToChecker={jumpToLiveAudit}
              heading={siteCfg?.pricingHeading}
            />
            <ImprovementLeaderboard />
          </div>

          <div className="solar-rise-transition" />

          <div className="cream-footer-shell">
            <BlogsSection
              onOpenAuth={() => openAuth("cta")}
              onOpenResources={(hash) => handleNavigate(hash ?? "#resources")}
            />
            <Footer onOpenAuth={() => openAuth("cta")} onNavigate={handleNavigate} />
          </div>
        </>
      ) : view === "resources" ? (
        <div className="dark-page how-view-shell">
          <Header
            activeView={view}
            onNavigate={handleNavigate}
            onOpenAuth={() => openAuth("nav")}
          />
          <ResourcesPage
            onBackHome={() => handleNavigate("#top")}
            onInspectAudit={jumpToLiveAudit}
            onOpenAuth={() => openAuth("cta")}
          />
          <div className="solar-rise-transition" />
          <div className="cream-footer-shell">
            <Footer onOpenAuth={() => openAuth("cta")} onNavigate={handleNavigate} />
          </div>
        </div>
      ) : (
        <div className="dark-page how-view-shell">
          <Header
            activeView={view}
            onNavigate={handleNavigate}
            onOpenAuth={() => openAuth("nav")}
          />
          <HowWeDoItPage
            onBackHome={() => handleNavigate("#top")}
            onInspectAudit={jumpToLiveAudit}
            onOpenAuth={() => openAuth("cta")}
          />
          <div className="solar-rise-transition" />
          <div className="cream-footer-shell">
            <Footer onOpenAuth={() => openAuth("cta")} onNavigate={handleNavigate} />
          </div>
        </div>
      )}

      <AuthModal
        open={authOpen}
        onClose={() => setAuthOpen(false)}
        onOpenPreviewDashboard={jumpToLiveAudit}
        trigger={authTrigger}
      />
    </div>
  );
}
