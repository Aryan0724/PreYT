import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Early Access Updates",
  description:
    "Get PreYT early access updates. PreYT is free during early access with no card required.",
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
