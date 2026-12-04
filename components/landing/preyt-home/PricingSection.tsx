"use client";

import { useState } from "react";
import Link from "next/link";
import { FREE, HOMEPAGE_PLANS } from "@/lib/plans";
import { track } from "@/lib/analytics";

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

const PLAN_DESCRIPTIONS: Record<(typeof HOMEPAGE_PLANS)[number]["id"], string> = {
  free: `${FREE.noLoginChecks} checks without an account, ${FREE.accountCreditsPerMonth} credits/month with one.`,
  pro: "2,000 credits, 3 channels, 10 competitors, 90-day history.",
};

export function PricingSection({
  onOpenAuth,
  onJumpToChecker,
  heading,
  subheading,
}: {
  onOpenAuth: () => void;
  onJumpToChecker?: () => void;
  tiers?: PublicPricingTier[];
  heading?: string;
  subheading?: string;
}) {
  const [billing, setBilling] = useState<"monthly" | "yearly">("monthly");

  return (
    <section className="dark-page" id="pricing" style={{ paddingBottom: 0 }}>
      <div className="pricing-section-wrap">
        <div className="pricing-eyebrow">
          <span className="pricing-eyebrow-pill">PRICING</span>
        </div>
        <h2 className="pricing-heading">{heading || "Pricing"}</h2>
        <p className="pricing-subhead">
          {subheading ||
            `${FREE.noLoginChecks} free checks without an account. ${FREE.accountCreditsPerMonth} credits/month when you create one.`}
        </p>

        {/* Toggle */}
        <div className="pricing-toggle">
          <span className={billing === "monthly" ? "is-active" : ""}>Monthly</span>
          <button
            type="button"
            className={`toggle-track ${billing === "yearly" ? "is-yearly" : ""}`}
            aria-pressed={billing === "yearly"}
            aria-label="Toggle annual billing"
            onClick={() => setBilling(billing === "yearly" ? "monthly" : "yearly")}
          >
            <span className="toggle-thumb" />
          </button>
          <span className={billing === "yearly" ? "is-active" : ""}>
            Yearly <span style={{ color: "#22c55e", marginLeft: 4 }}>2 months free</span>
          </span>
        </div>

        {/* Cards (Free + Pro only) */}
        <div
          className="plans"
          style={{
            gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
            maxWidth: "780px",
            margin: "0 auto",
          }}
        >
          {HOMEPAGE_PLANS.map((tier) => {
            const isYearly = billing === "yearly";
            const inrAmount = isYearly ? tier.yearlyInr : tier.priceInr;
            const usdAmount = isYearly ? tier.yearlyApproxUsd : tier.approxUsd;
            const priceLabel =
              tier.id === "free"
                ? "$0"
                : `₹${inrAmount.toLocaleString("en-IN")} (~$${usdAmount})`;
            const periodLabel =
              tier.id === "free"
                ? ""
                : isYearly
                  ? "/year"
                  : "/month";
            const billedLabel =
              tier.id === "free"
                ? `${FREE.noLoginChecks} checks without an account, ${FREE.accountCreditsPerMonth} credits/month with one.`
                : isYearly
                  ? "Billed annually (2 months free)"
                  : "Billed monthly via Razorpay";

            return (
              <article
                key={tier.id}
                className={`plan-card ${tier.popular ? "plan-popular" : ""}`}
              >
                {tier.popular && <span className="plan-popular-badge">Pro</span>}
                <div>
                  <h3 className="plan-name">{tier.name}</h3>
                  <p className="plan-desc">{PLAN_DESCRIPTIONS[tier.id]}</p>
                </div>

                <div className="plan-price-block">
                  <span className="plan-price" style={{ fontSize: "clamp(26px, 3vw, 34px)" }}>
                    {priceLabel}
                  </span>
                  {periodLabel && <span className="plan-price-unit">{periodLabel}</span>}
                </div>
                <p className="plan-billed">{billedLabel}</p>

                {tier.id === "free" ? (
                  <button
                    type="button"
                    className="plan-cta"
                    onClick={() => {
                      track("cta_click", { location: "pricing", label: tier.cta });
                      if (onJumpToChecker) {
                        onJumpToChecker();
                      } else {
                        onOpenAuth();
                      }
                    }}
                  >
                    {tier.cta} →
                  </button>
                ) : (
                  <Link
                    href="/pricing"
                    className="plan-cta"
                    onClick={() =>
                      track("cta_click", { location: "pricing", label: tier.cta })
                    }
                  >
                    {tier.cta} →
                  </Link>
                )}

                <div className="plan-divider" />

                <ul className="plan-features">
                  {tier.features.map((feat) => (
                    <li key={feat}>{feat}</li>
                  ))}
                </ul>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
