// lib/plans.ts - ONLY place plan facts live. Verified against lib/billing/razorpay-plans.ts.
export const FREE = {
  noLoginChecks: 3, // anonymous title/thumbnail checks before signup
  accountCreditsPerMonth: 150, // monthly credits with a free account
} as const;

export const PLANS = [
  {
    id: "free",
    name: "Free",
    priceInr: 0,
    yearlyInr: 0,
    period: "forever",
    features: [
      `${FREE.noLoginChecks} checks without an account`,
      `${FREE.accountCreditsPerMonth} credits/month with a free account`,
      "Title mobile cutoff preview",
      "Thumbnail contrast + safe-zone check",
    ],
    cta: "Check my title free",
    popular: false,
  },
  {
    id: "pro",
    name: "Pro",
    priceInr: 1299,
    yearlyInr: 12990,
    period: "month",
    features: [
      "2,000 credits/month",
      "3 channels",
      "10 competitors",
      "90-day history",
    ],
    cta: "Upgrade to Pro",
    popular: true,
  },
  {
    id: "pro_max",
    name: "Pro Max",
    priceInr: 2499,
    yearlyInr: 24990,
    period: "month",
    features: [
      "5,000 credits/month",
      "10 channels",
      "30 competitors",
      "Unlimited history",
    ],
    cta: "Upgrade to Pro Max",
    popular: false,
  },
] as const;
