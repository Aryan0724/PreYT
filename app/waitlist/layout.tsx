import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Early Access Updates",
  description:
    "Get PreYT product updates. Start with 3 free checks without an account and 150 credits/month with a free account.",
  alternates: {
    canonical: "https://preyt.integralgroups.in/waitlist",
  },
  robots: {
    index: false,
    follow: true,
  },
}

export default function WaitlistLayout({ children }: { children: React.ReactNode }) {
  return children
}
