import type { Metadata } from "next"
import Link from "next/link"
import { Navbar } from "@/components/landing/navbar"
import { Footer } from "@/components/landing/footer"
import {
  ShieldCheck,
  Youtube,
  Lock,
  Eye,
  CheckCircle2,
  FileText,
  AlertCircle,
  ExternalLink,
  Server,
  Trash2
} from "lucide-react"

export const metadata: Metadata = {
  title: "YouTube API Services Compliance & Developer Policy Statement",
  description: "Official declaration of adherence to Google API Services User Data Policy, YouTube API Services Terms of Service, and Developer Policies (Sections II, III.D, and III.E).",
  alternates: {
    canonical: "https://preyt.integralgroups.in/legal/youtube-api-compliance",
  },
}

export default function YouTubeApiCompliancePage() {
  return (
    <div className="min-h-screen bg-[#FAF9F6] text-neutral-900 selection:bg-red-100 selection:text-red-900 flex flex-col justify-between">
      <Navbar variant="light" />

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-24 w-full">
        {/* Header */}
        <div className="space-y-4 pb-8 border-b border-neutral-200">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-50 border border-red-200 text-red-700 text-xs font-mono font-bold uppercase tracking-wider">
            <Youtube className="w-3.5 h-3.5 fill-red-600" />
            <span>[ YOUTUBE API DEVELOPER POLICIES SPECIFICATION ]</span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-black text-neutral-950 tracking-tight leading-tight">
            YouTube API Services <br />
            <span className="text-red-600">Compliance &amp; Data Safeguards</span>
          </h1>

          <p className="text-sm sm:text-base text-neutral-600 leading-relaxed font-normal">
            Last Updated: November 1, 2026 · Architectural specification for Google Cloud OAuth verification, third-party developer audits, and creator transparency.
          </p>
        </div>

        {/* Core Summary Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 py-8">
          <div className="p-4 rounded-2xl bg-white border border-neutral-200 shadow-2xs space-y-1.5">
            <div className="flex items-center gap-2 text-red-600 font-bold text-xs">
              <Eye className="w-4 h-4" />
              <span>100% Read-Only</span>
            </div>
            <p className="text-xs text-neutral-600">
              Only <code className="text-neutral-900 font-mono">youtube.readonly</code> requested. Zero edit, upload, or deletion rights.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-white border border-neutral-200 shadow-2xs space-y-1.5">
            <div className="flex items-center gap-2 text-emerald-600 font-bold text-xs">
              <ShieldCheck className="w-4 h-4" />
              <span>Section III.E Adherence</span>
            </div>
            <p className="text-xs text-neutral-600">
              Strict separation between proprietary heuristics and public API statistics. No disparaging rankings.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-white border border-neutral-200 shadow-2xs space-y-1.5">
            <div className="flex items-center gap-2 text-blue-600 font-bold text-xs">
              <Trash2 className="w-4 h-4" />
              <span>1-Click Data Purge</span>
            </div>
            <p className="text-xs text-neutral-600">
              Immediate deletion of cached tokens and metadata upon user disconnection. Zero retention beyond 30 days.
            </p>
          </div>
        </div>

        {/* Detailed Sections */}
        <div className="space-y-10 text-neutral-800 text-sm sm:text-base leading-relaxed">

          {/* Section 1 */}
          <section className="space-y-3">
            <h2 className="text-xl font-bold text-neutral-950 flex items-center gap-2">
              <span>1. Overview &amp; Agreement to YouTube Terms</span>
            </h2>
            <p className="text-neutral-700">
              PreYT utilizes official YouTube API Services to allow creators to connect their channel for draft packaging diagnostics. By using PreYT, users agree to be bound by the{" "}
              <a
                href="https://www.youtube.com/t/terms"
                target="_blank"
                rel="noreferrer"
                className="text-red-600 font-semibold underline underline-offset-2 hover:text-red-700"
              >
                YouTube Terms of Service
              </a>{" "}
              and the{" "}
              <a
                href="https://policies.google.com/privacy"
                target="_blank"
                rel="noreferrer"
                className="text-red-600 font-semibold underline underline-offset-2 hover:text-red-700"
              >
                Google Privacy Policy
              </a>.
            </p>
          </section>

          {/* Section 2 */}
          <section className="space-y-3">
            <h2 className="text-xl font-bold text-neutral-950">
              2. Scopes Requested &amp; Minimal Access Principle (Section II.1)
            </h2>
            <p className="text-neutral-700">
              PreYT adheres strictly to Google's principle of data minimization. We only request the minimum permission necessary to identify the creator and display public baseline stats:
            </p>
            <div className="p-4 rounded-xl bg-white border border-neutral-200 font-mono text-xs space-y-2">
              <div className="flex items-center justify-between text-neutral-900 font-bold">
                <span>https://www.googleapis.com/auth/youtube.readonly</span>
                <span className="text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">Non-Sensitive</span>
              </div>
              <p className="text-neutral-500 font-sans">
                Permits PreYT to retrieve public channel details (channel handle, title, public subscriber count, total video count) to calibrate visual archetype heuristics.
              </p>
            </div>
            <p className="text-neutral-700 text-xs sm:text-sm">
              PreYT <strong>never</strong> requests write permissions, channel management rights, comment moderation scopes, or private analytics reporting scopes (<code className="font-mono text-red-600">youtubeAnalytics</code>).
            </p>
          </section>

          {/* Section 3: Section III.E Compliance */}
          <section className="space-y-3">
            <h2 className="text-xl font-bold text-neutral-950">
              3. Channel Benchmarks &amp; Derived Metrics Compliance (Section III.E.4)
            </h2>
            <div className="p-4 rounded-2xl bg-amber-50/70 border border-amber-200 text-neutral-900 space-y-2 text-xs sm:text-sm">
              <div className="flex items-center gap-2 font-bold text-amber-900">
                <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
                <span>Strict Separation of Proprietary Computer Vision Models from YouTube Data</span>
              </div>
              <p className="leading-relaxed">
                In strict compliance with <strong>Section III.E.4 of the YouTube Developer Policies</strong>, PreYT does not create unauthorized comparative rankings, calculate disparaging creator metrics, or claim that our diagnostic heuristics represent official YouTube performance guarantees.
              </p>
            </div>
            <ul className="space-y-2 text-neutral-700 list-disc list-inside">
              <li>
                <strong>Unaltered Public Data:</strong> Public statistics (subscribers, views) are displayed strictly as retrieved via YouTube API endpoints without alteration or exaggeration.
              </li>
              <li>
                <strong>Proprietary Model Disclosure:</strong> All diagnostic metrics—including thumbnail luminance contrast, mobile title character truncation, and curiosity gap scoring—are proprietary computer vision and natural language processing heuristics calculated by PreYT independently of YouTube LLC.
              </li>
              <li>
                <strong>Creator Archetype Reference Models:</strong> Public channels featured in our Creator DNA tools are curated reference models for visual packaging study (thumbnail typography and lighting patterns) selected by the creator, not an algorithmic competitive ranking.
              </li>
            </ul>
          </section>

          {/* Section 4 */}
          <section className="space-y-3">
            <h2 className="text-xl font-bold text-neutral-950">
              4. Data Storage, Cache Refresh &amp; Deletion (Section III.D)
            </h2>
            <p className="text-neutral-700">
              In accordance with Section III.D.2.b of the YouTube Developer Policies:
            </p>
            <ul className="space-y-1.5 text-neutral-700 list-disc list-inside text-xs sm:text-sm">
              <li>No YouTube API data is cached or stored for longer than 30 calendar days without a full re-fetch.</li>
              <li>Tokens are encrypted using AES-256 in local PC database storage (<code className="font-mono text-neutral-900">backend/storage/preyt.db</code>).</li>
              <li>When a creator clicks <strong>Disconnect Channel</strong>, their stored channel tokens and cached statistics are immediately purged from our database.</li>
              <li>Users can also revoke PreYT's access at any time via the{" "}
                <a
                  href="https://myaccount.google.com/permissions"
                  target="_blank"
                  rel="noreferrer"
                  className="text-red-600 font-semibold underline underline-offset-2 hover:text-red-700"
                >
                  Google Security Permissions Page
                </a>.
              </li>
            </ul>
          </section>

          {/* Section 5 */}
          <section className="space-y-3 pt-4 border-t border-neutral-200">
            <h2 className="text-xl font-bold text-neutral-950">
              5. Screencast &amp; Third-Party Audit Contact
            </h2>
            <p className="text-neutral-700 text-xs sm:text-sm leading-relaxed">
              For YouTube Developer Compliance auditors or creators requiring architectural walkthroughs or compliance screencasts, contact our engineering team directly at:
            </p>
            <div className="p-4 rounded-xl bg-white border border-neutral-200 text-xs font-mono space-y-1 text-neutral-800">
              <p><strong>Entity:</strong> PreYT Intelligence Inc. (Under Integral Groups Studio)</p>
              <p><strong>Compliance Officer:</strong> Aryan (Engineering Lead)</p>
              <p><strong>Direct Email:</strong> <a href="mailto:support@integralgroups.in" className="text-red-600 hover:underline">support@integralgroups.in</a></p>
              <p><strong>Official URL:</strong> https://preyt.integralgroups.in</p>
            </div>
          </section>

        </div>
      </main>

      <Footer />
    </div>
  )
}
