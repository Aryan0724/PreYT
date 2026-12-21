"use client";

import { useState } from "react";
import Link from "next/link";
import { FREE, PLANS } from "@/lib/plans";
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

const PLAN_DESCRIPTIONS: Record<(typeof PLANS)[number]["id"], string> = {
  free: `Run ${FREE.noLoginChecks} checks without an account, or sign in free for ${FREE.accountCreditsPerMonth} credits/month.`,
  pro: "For regular YouTube creators running weekly title, thumbnail, and competitor checks.",
  pro_max: "For multi-channel creators and teams tracking more channels and competitors.",
};

function formatInr(amount: number) {
  return `₹${amount.toLocaleString("en-IN")}`;
}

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
            `Start with ${FREE.noLoginChecks} checks without an account. Free account gives ${FREE.accountCreditsPerMonth} credits/month.`}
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

        {/* Cards */}
        <div className="plans">
          {PLANS.map((tier) => {
            const isYearly = billing === "yearly";
            const amount = isYearly ? tier.yearlyInr : tier.priceInr;
            const periodLabel =
              tier.priceInr === 0
                ? tier.period
                : isYearly
                  ? "/ year"
                  : `/ ${tier.period}`;
            const billedLabel =
              tier.priceInr === 0
                ? `${FREE.accountCreditsPerMonth} credits/month with a free account`
                : isYearly
                  ? `Billed annually (₹${Math.round(tier.yearlyInr / 12).toLocaleString("en-IN")}/mo equivalent)`
                  : "Billed monthly via Razorpay";

            return (
              <article
                key={tier.id}
                className={`plan-card ${tier.popular ? "plan-popular" : ""}`}
              >
                {tier.popular && <span className="plan-popular-badge">Popular</span>}
                <div>
                  <h3 className="plan-name">{tier.name}</h3>
                  <p className="plan-desc">{PLAN_DESCRIPTIONS[tier.id]}</p>
                </div>

                <div className="plan-price-block">
                  <span className="plan-price">{formatInr(amount)}</span>
                  <span className="plan-price-unit">{periodLabel}</span>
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
