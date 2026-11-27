"use client";

import { useState } from "react";

export function PricingSection({ onOpenAuth }: { onOpenAuth: () => void }) {
  const [billing, setBilling] = useState<"monthly" | "yearly">("yearly");

  const tiers = [
    {
      name: "Free Starter",
      price: "$0",
      period: "forever",
      billed: "No credit card required",
      desc: "Quick pre-upload checks for any creator who wants to publish with confidence.",
      features: [
        "Interactive Title Character Diagnostic",
        "Mobile 50-Char Cutoff Simulator",
        "Dark Mode Contrast Scorer",
        "14:20 Timestamp Corner Guard",
        "3 Packaging Audits / Day",
      ],
      cta: "Start Free Check",
      popular: false,
    },
    {
      name: "Creator Pro",
      price: billing === "yearly" ? "$12" : "$16",
      period: "/ month",
      billed: billing === "yearly" ? "Billed annually ($144/yr)" : "Billed monthly",
      desc: "Unlimited audits, AI hooks, and outlier research for weekly YouTube creators.",
      features: [
        "Unlimited Packaging Audits",
        "iPhone, Desktop & Dark Mode Simulator",
        "Full 10× Outlier Niche Library",
        "PreYT AI: 10 High-CTR Hooks per Audit",
        "30s Script-to-Thumbnail Retention Shield",
        "Historical Channel Intelligence",
      ],
      cta: "Continue with Google · Free Trial",
      popular: true,
    },
    {
      name: "Studio & Agency",
      price: billing === "yearly" ? "$39" : "$49",
      period: "/ month",
      billed: billing === "yearly" ? "Billed annually ($468/yr)" : "Billed monthly",
      desc: "For production teams, thumbnail designers, and multi-channel creator studios.",
      features: [
        "Everything in Creator Pro",
        "Up to 5 Team Members",
        "Multi-Channel Workspaces",
        "Shared Designer Review & Approvals",
        "Channel DNA Packaging Presets",
        "Priority Engine & Support",
      ],
      cta: "Open Studio Workspace",
      popular: false,
    },
  ];

  return (
    <section className="dark-page" id="pricing" style={{ paddingBottom: 0 }}>
      <div className="pricing-section-wrap">
        <div className="pricing-eyebrow">
          <span className="pricing-eyebrow-pill">SIMPLE PRICING</span>
        </div>
        <h2 className="pricing-heading">Pricing</h2>
        <p className="pricing-subhead">
          Choose the plan that matches your workflow — no hidden fees, no surprises.
        </p>

        {/* Toggle */}
        <div className="pricing-toggle">
          <span className={billing === "monthly" ? "is-active" : ""}>Monthly</span>
          <button
            type="button"
            className={`toggle-track ${billing === "yearly" ? "is-yearly" : ""}`}
            aria-pressed={billing === "yearly"}
            onClick={() => setBilling(billing === "yearly" ? "monthly" : "yearly")}
          >
            <span className="toggle-thumb" />
          </button>
          <span className={billing === "yearly" ? "is-active" : ""}>
            Yearly <span style={{ color: "#22c55e", marginLeft: 4 }}>Save 25%</span>
          </span>
        </div>

        {/* Cards */}
        <div className="plans">
          {tiers.map((tier) => (
            <article key={tier.name} className={`plan-card ${tier.popular ? "plan-popular" : ""}`}>
              {tier.popular && <span className="plan-popular-badge">Recommended</span>}
              <div>
                <h3 className="plan-name">{tier.name}</h3>
                <p className="plan-desc">{tier.desc}</p>
              </div>

              <div className="plan-price-block">
                <span className="plan-price">{tier.price}</span>
                <span className="plan-price-unit">{tier.period}</span>
              </div>
              <p className="plan-billed">{tier.billed}</p>

              <button
                type="button"
                className="plan-cta"
                onClick={onOpenAuth}
              >
                {tier.cta} →
              </button>

              <div className="plan-divider" />

              <ul className="plan-features">
                {tier.features.map((feat) => (
                  <li key={feat}>{feat}</li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
