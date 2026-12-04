"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { BrandLogo } from "./BlackHole";
import { track } from "@/lib/analytics";

export const navItems = [
  { label: "Features", href: "#features" },
  { label: "Resources", href: "#resources" },
  { label: "Pricing", href: "#pricing" },
];

export function Header({
  activeView,
  onNavigate,
  onOpenAuth,
  onCheckTitle,
}: {
  activeView: "home" | "how-we-do-it" | "resources";
  onNavigate: (href: string) => void;
  onOpenAuth: () => void;
  onCheckTitle?: () => void;
}) {
  const [open, setOpen] = useState(false);
  const [activeHref, setActiveHref] = useState<string>("#features");

  useEffect(() => {
    if (activeView === "resources" || activeView === "how-we-do-it") {
      return;
    }

    const sections = navItems
      .filter((item) => item.href !== "#resources")
      .map((item) => document.querySelector<HTMLElement>(item.href))
      .filter((el): el is HTMLElement => Boolean(el));

    if (sections.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target.id) {
          setActiveHref(`#${visible[0].target.id}`);
        }
      },
      { rootMargin: "-30% 0px -50% 0px", threshold: [0.1, 0.3] },
    );

    sections.forEach((sec) => observer.observe(sec));
    return () => observer.disconnect();
  }, [activeView]);

  const currentHref = activeView === "resources" ? "#resources" : activeHref;

  function handlePrimaryClick() {
    setOpen(false);
    track("cta_click", { location: "nav", label: "check_title" });
    if (onCheckTitle) {
      onCheckTitle();
      return;
    }
    onOpenAuth();
  }

  return (
    <div className="topbar-sticky-wrap">
      <header className="topbar">
        <a
          className="brand"
          href="#top"
          aria-label="preYT home"
          onClick={(e) => {
            e.preventDefault();
            setOpen(false);
            onNavigate("#top");
          }}
        >
          <BrandLogo />
        </a>
        <nav className={open ? "nav-open" : ""} aria-label="Primary">
          {navItems.map((item) => {
            const resolvedHref =
              activeView === "home"
                ? item.href
                : item.href === "#resources"
                  ? "/blog"
                  : `/${item.href}`;
            return (
              <a
                key={item.label}
                href={resolvedHref}
                className={currentHref === item.href ? "nav-active" : ""}
                onClick={(e) => {
                  e.preventDefault();
                  setActiveHref(item.href);
                  setOpen(false);
                  onNavigate(item.href);
                }}
              >
                {item.label}
              </a>
            );
          })}
          <Link
            href="/login"
            onClick={() => {
              setOpen(false);
              track("cta_click", { location: "nav", label: "log_in" });
            }}
            style={{ fontSize: "14px", fontWeight: 500, opacity: 0.85 }}
          >
            Log in
          </Link>
          <button
            type="button"
            className="button button-red mobile-nav-cta"
            onClick={handlePrimaryClick}
          >
            Check title
          </button>
        </nav>
        <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
          <Link
            href="/login"
            className="hidden sm:inline-block"
            onClick={() => track("cta_click", { location: "nav", label: "log_in" })}
            style={{
              fontSize: "14px",
              fontWeight: 500,
              color: "#52525b",
              textDecoration: "none",
            }}
          >
            Log in
          </Link>
          <button
            type="button"
            className="button button-red header-cta"
            onClick={handlePrimaryClick}
          >
            Check title
          </button>
        </div>
        <button
          type="button"
          className="menu"
          onClick={() => setOpen(!open)}
          aria-label="Toggle navigation"
          aria-expanded={open}
        >
          <span />
          <span />
        </button>
      </header>
    </div>
  );
}
