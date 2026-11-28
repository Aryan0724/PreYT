"use client";

import { useState } from "react";

export interface PublicPricingTier {
  id: string;
  name: string;
  monthlyPrice: string;
  yearlyPrice: string;
  period: string;
  monthlyBilled: string;
  yearlyBilled: string;
  desc: string;
  features: string[];
  cta: string;
  popular: boolean;
}

const defaultPricingTiers: PublicPricingTier[] = [
  {
    id: "free",
    name: "Free Starter",
    monthlyPrice: "$0",
    yearlyPrice: "$0",
    period: "forever",
    monthlyBilled: "No credit card required",
    yearlyBilled: "No credit card required",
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
    id: "pro",
    name: "Creator Pro",
    monthlyPrice: "$16",
    yearlyPrice: "$12",
    period: "/ month",
    monthlyBilled: "Billed monthly",
    yearlyBilled: "Billed annually ($144/yr)",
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
    id: "agency",
    name: "Studio & Agency",
    monthlyPrice: "$49",
    yearlyPrice: "$39",
    period: "/ month",
    monthlyBilled: "Billed monthly",
    yearlyBilled: "Billed annually ($468/yr)",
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

export function PricingSection({
  onOpenAuth,
  tiers: customTiers,
  heading,
  subheading,
}: {
  onOpenAuth: () => void;
  tiers?: PublicPricingTier[];
  heading?: string;
  subheading?: string;
}) {
  const [billing, setBilling] = useState<"monthly" | "yearly">("yearly");
  const sourceTiers = customTiers && customTiers.length > 0 ? customTiers : defaultPricingTiers;

  const tiers = sourceTiers.map((t) => ({
    ...t,
    price: billing === "yearly" ? t.yearlyPrice : t.monthlyPrice,
    billed: billing === "yearly" ? t.yearlyBilled : t.monthlyBilled,
  }));

  return (
    <section className="dark-page" id="pricing" style={{ paddingBottom: 0 }}>
      <div className="pricing-section-wrap">
        <div className="pricing-eyebrow">
          <span className="pricing-eyebrow-pill">SIMPLE PRICING</span>
        </div>
        <h2 className="pricing-heading">{heading || "Pricing"}</h2>
        <p className="pricing-subhead">
          {subheading || "Choose the plan that matches your workflow — no hidden fees, no surprises."}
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
