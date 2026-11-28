import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Contact PreYT",
  description:
    "Contact PreYT for support, enterprise inquiries, or feedback about YouTube title, thumbnail, and packaging analysis tools.",
  alternates: {
    canonical: "https://preyt.integralgroups.in/contact",
  },
  openGraph: {
    title: "Contact PreYT",
    description: "Support, enterprise inquiries, and feedback for PreYT.",
    url: "https://preyt.integralgroups.in/contact",
    siteName: "PreYT",
    type: "website",
  },
}

export default function ContactLayout({ children }: { children: React.ReactNode }) {
  return children
}
