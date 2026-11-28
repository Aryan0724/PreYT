"use client";

import { useEffect, useRef, useState } from "react";
import "./styles/landing-base.css";
import "./styles/sections.css";
import "./styles/dashboard-light.css";
import "./styles/final-polish.css";
import { AuthModal, GoogleIcon, triggerDirectGoogleLogin } from "./AuthModal";
import { BlackHole } from "./BlackHole";
import { BlogsSection } from "./BlogsSection";
import { CustomerReviews } from "./CustomerReviews";
import { FeaturesEducation } from "./FeaturesEducation";
import { Footer } from "./Footer";
import { Header } from "./Header";
import { HowWeDoItPage } from "./HowWeDoItPage";
import { ImprovementLeaderboard } from "./ImprovementLeaderboard";
import { PreYTDashboard } from "./PreYTDashboard";
import { PricingSection } from "./PricingSection";
import { ResourcesPage } from "./ResourcesPage";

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

  useEffect(() => {
    const syncHash = () => setView(getViewFromHash(window.location.hash));
    syncHash();
    window.addEventListener("hashchange", syncHash);
    return () => window.removeEventListener("hashchange", syncHash);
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

  return (
    <div id="top" className="preyt-landing-root">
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
                <span>FREE</span>
                Pre-upload YouTube packaging &amp; CTR Intelligence
              </div>

              <h1>PreYT fixes your title &amp; thumbnail before you hit upload</h1>

              <p>
                PreYT shows you mobile cutoffs, 14:20 badge collisions, dark-mode contrast, and
                opening hook match in one live studio before publishing.
              </p>

              <div className="hero-cta-row">
                <button
                  type="button"
                  className="button button-dark hero-main-cta"
                  onClick={() => setAuthOpen(true)}
                >
                  Test My Video Free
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

            <div className="board-wrap" id="audit">
              <PreYTDashboard titleInputRef={titleInputRef} />
            </div>
          </section>

          <div className="dark-page">
            <div className="solar-flare-transition" />
            <FeaturesEducation
              onOpenHowWeDoIt={() => handleNavigate("#how-we-do-it")}
            />
            <ImprovementLeaderboard />
            <CustomerReviews onJumpToAudit={jumpToLiveAudit} />
            <PricingSection onOpenAuth={() => setAuthOpen(true)} />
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
