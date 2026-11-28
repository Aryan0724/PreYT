import type { Metadata } from "next"
import Link from "next/link"
import { Navbar } from "@/components/landing/navbar"
import { Footer } from "@/components/landing/footer"
import { BreadcrumbSchema } from "@/components/seo/json-ld"
import { ShieldCheck, CheckCircle2, AlertCircle, FileText, Scale, Lock, UserCheck, HeartHandshake } from "lucide-react"

export const metadata: Metadata = {
  title: "DPDP Act 2023 Compliance & Data Principal Portal",
  description: "Official statutory declaration of compliance by PreYT and Integral Groups Studio under the Digital Personal Data Protection Act, 2023 (Republic of India).",
  alternates: {
    canonical: "https://preyt.integralgroups.in/legal/dpdp",
  },
  openGraph: {
    title: "DPDP Act 2023 Compliance — PreYT Platform",
    description: "Learn how PreYT complies with the Digital Personal Data Protection Act 2023, protecting Indian creators' personal and creative assets.",
    url: "https://preyt.integralgroups.in/legal/dpdp",
    siteName: "PreYT",
  }
}

export default function DPDPCompliancePage() {
  return (
    <div className="min-h-screen bg-[#FAF9F6] text-neutral-900 selection:bg-red-100 selection:text-red-900 flex flex-col justify-between">
      <BreadcrumbSchema
        items={[
          { name: "Home", url: "/" },
          { name: "Legal", url: "/legal/privacy" },
          { name: "DPDP Act Compliance", url: "/legal/dpdp" }
        ]}
      />
      <div>
        <Navbar variant="light" />

        <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-24 space-y-12">
          {/* Header */}
          <div className="space-y-4 border-b border-neutral-200 pb-8">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-mono font-bold tracking-wider uppercase">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
              <span>STATUTORY COMPLIANCE // REPUBLIC OF INDIA (DPDP ACT 2023)</span>
            </div>
            <h1 className="text-3xl sm:text-5xl font-black text-neutral-950 tracking-tight leading-tight">
              DPDP Act 2023 Compliance Statement &amp; Data Principal Portal
            </h1>
            <p className="text-xs sm:text-sm text-neutral-500 font-mono">
              Operating Entity: Integral Groups Studio (Trading as PreYT) · New Delhi, India · Effective: 2026
            </p>
          </div>

          {/* Core Content Body */}
          <article className="space-y-10 text-sm sm:text-base text-neutral-700 leading-relaxed font-normal">
            
            {/* Overview */}
            <section className="space-y-3">
              <h2 className="text-xl font-bold text-neutral-950 flex items-center gap-2">
                <span className="text-red-600 font-mono text-base">01.</span>
                <span>Statutory Scope &amp; Legal Framework</span>
              </h2>
              <p>
                This document sets forth the formal compliance charter of <strong>Integral Groups Studio</strong>, operating the creator performance platform <strong>PreYT</strong>, pursuant to the provisions of the <strong>Digital Personal Data Protection Act, 2023 (&quot;DPDP Act 2023&quot; or the &quot;Act&quot;)</strong> enacted by the Parliament of the Republic of India.
              </p>
              <p>
                Under the Act, PreYT serves as a <strong>&quot;Data Fiduciary&quot;</strong> in respect of the personal data of users, creators, and visitors who access our website, pre-upload decision engines, and APIs within the territory of India.
              </p>
            </section>

            {/* Statutory Roles */}
            <section className="space-y-3">
              <h2 className="text-xl font-bold text-neutral-950 flex items-center gap-2">
                <span className="text-red-600 font-mono text-base">02.</span>
                <span>PreYT&apos;s Legal Status as a Data Fiduciary (Section 2(i))</span>
              </h2>
              <div className="p-5 rounded-2xl bg-white border border-neutral-200 shadow-2xs space-y-2 text-xs sm:text-sm">
                <p>
                  As a Data Fiduciary, PreYT determines the purpose and means of processing personal data strictly for:
                </p>
                <ul className="list-disc pl-5 space-y-1 text-neutral-600">
                  <li><strong>Creator Workspace Authentication:</strong> Establishing secure login sessions and multi-tenancy verification.</li>
                  <li><strong>Packaging Diagnostics:</strong> Analyzing thumbnail images, title strings, and hook structures via automated computer-vision heuristics.</li>
                  <li><strong>Niche Baseline Calibration:</strong> Benchmarking creator packaging performance against aggregate public YouTube data.</li>
                  <li><strong>Security &amp; Abuse Prevention:</strong> Guarding against DDoS attacks, brute-force intrusions, and API quota abuse.</li>
                </ul>
              </div>
            </section>

            {/* Notice & Consent */}
            <section className="space-y-3">
              <h2 className="text-xl font-bold text-neutral-950 flex items-center gap-2">
                <span className="text-red-600 font-mono text-base">03.</span>
                <span>Notice &amp; Free, Specific, Informed Consent (Sections 5 &amp; 6)</span>
              </h2>
              <p>
                Under Section 6(1) of the DPDP Act 2023, consent given by a Data Principal must be free, specific, informed, unconditional, and unambiguous with clear affirmative action:
              </p>
              <ul className="list-disc pl-5 space-y-1.5 text-xs sm:text-sm text-neutral-600">
                <li><strong>Clear Notice:</strong> Prior to requesting consent, PreYT presents an itemized notice outlining the personal data to be collected and the exact purpose of processing.</li>
                <li><strong>Language Accessibility:</strong> In accordance with Section 5(3), Data Principals in India have the right to access this notice in English or any of the 22 languages specified in the Eighth Schedule to the Constitution of India upon request.</li>
                <li><strong>Right to Withdraw Consent (Section 6(4)):</strong> A Data Principal has the statutory right to withdraw their consent at any time with the same ease with which it was given. Upon withdrawal of consent, PreYT ceases all processing of that data within 72 hours and purges stored records within 30 days.</li>
              </ul>
            </section>

            {/* Children's Protections */}
            <section className="space-y-3">
              <h2 className="text-xl font-bold text-neutral-950 flex items-center gap-2">
                <span className="text-red-600 font-mono text-base">04.</span>
                <span>Processing of Children&apos;s Personal Data (Section 9)</span>
              </h2>
              <div className="p-5 rounded-2xl bg-amber-50 border border-amber-200 text-amber-950 text-xs sm:text-sm space-y-2">
                <div className="flex items-center gap-2 font-bold text-amber-900">
                  <AlertCircle className="w-4 h-4 text-amber-700" />
                  <span>Statutory Compliance with Section 9</span>
                </div>
                <p>
                  Section 9 of the DPDP Act 2023 strictly prohibits the processing of personal data that is likely to cause any detrimental effect on the well-being of a child (defined as an individual who has not completed 18 years of age).
                </p>
                <ul className="list-disc pl-5 space-y-1 text-amber-900 text-xs">
                  <li>PreYT is strictly designed for adults (18+). We do not market to, solicit, or knowingly process the data of children.</li>
                  <li>We do not undertake tracking, behavioral monitoring, or targeted advertisements directed at children.</li>
                </ul>
              </div>
            </section>

            {/* Data Principal Rights */}
            <section className="space-y-3">
              <h2 className="text-xl font-bold text-neutral-950 flex items-center gap-2">
                <span className="text-red-600 font-mono text-base">05.</span>
                <span>Enforceable Rights of Data Principals (Sections 11 to 14)</span>
              </h2>
              <p>
                Under Chapter III of the Act, every Indian creator holds the following statutory rights:
              </p>
              <div className="grid sm:grid-cols-2 gap-4 pt-2">
                <div className="p-4 rounded-xl bg-white border border-neutral-200 space-y-1.5 shadow-2xs">
                  <div className="font-bold text-xs text-neutral-950 flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    <span>Right to Access Information (Section 11)</span>
                  </div>
                  <p className="text-xs text-neutral-600 leading-relaxed">
                    Request a summary of your personal data, uploaded draft files, and the identities of any Data Processors with whom it has been shared.
                  </p>
                </div>

                <div className="p-4 rounded-xl bg-white border border-neutral-200 space-y-1.5 shadow-2xs">
                  <div className="font-bold text-xs text-neutral-950 flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    <span>Right to Correction &amp; Erasure (Section 12)</span>
                  </div>
                  <p className="text-xs text-neutral-600 leading-relaxed">
                    Request correction of inaccurate data, updating of incomplete records, and complete deletion of your account and thumbnail files.
                  </p>
                </div>

                <div className="p-4 rounded-xl bg-white border border-neutral-200 space-y-1.5 shadow-2xs">
                  <div className="font-bold text-xs text-neutral-950 flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    <span>Right of Grievance Redressal (Section 13)</span>
                  </div>
                  <p className="text-xs text-neutral-600 leading-relaxed">
                    Submit grievances directly to our statutory Grievance Officer, with the right to appeal to the <strong>Data Protection Board of India</strong>.
                  </p>
                </div>

                <div className="p-4 rounded-xl bg-white border border-neutral-200 space-y-1.5 shadow-2xs">
                  <div className="font-bold text-xs text-neutral-950 flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    <span>Right to Nominate (Section 14)</span>
                  </div>
                  <p className="text-xs text-neutral-600 leading-relaxed">
                    Nominate any individual who shall, in the event of your death or incapacity, exercise your data rights under the Act.
                  </p>
                </div>
              </div>
            </section>

            {/* Duties of Data Principals */}
            <section className="space-y-3">
              <h2 className="text-xl font-bold text-neutral-950 flex items-center gap-2">
                <span className="text-red-600 font-mono text-base">06.</span>
                <span>Duties of Data Principals (Section 15)</span>
              </h2>
              <p>
                Under Section 15 of the Act, Data Principals also have statutory responsibilities when interacting with a Data Fiduciary:
              </p>
              <ul className="list-disc pl-5 space-y-1 text-xs sm:text-sm text-neutral-600">
                <li>You must not register false, misleading, or frivolous grievances or complaints.</li>
                <li>You must not impersonate another individual when providing personal data for an account.</li>
                <li>You must ensure that any information you furnish while exercising your right to correction or erasure is verifiably authentic.</li>
              </ul>
            </section>

            {/* Grievance Officer & Data Protection Board of India */}
            <section className="space-y-3">
              <h2 className="text-xl font-bold text-neutral-950 flex items-center gap-2">
                <span className="text-red-600 font-mono text-base">07.</span>
                <span>Grievance Redressal &amp; Appeal to Data Protection Board of India</span>
              </h2>
              <div className="p-6 rounded-2xl bg-white border border-neutral-200 shadow-2xs space-y-3 text-xs sm:text-sm">
                <p>
                  In accordance with <strong>Section 8(10) of the DPDP Act 2023</strong>, please direct all statutory notices, privacy inquiries, or grievances to:
                </p>
                <div className="p-4 rounded-xl bg-neutral-50 border border-neutral-200 font-mono text-xs space-y-1.5 text-neutral-800">
                  <div><strong>Designation:</strong> Statutory Data Protection &amp; Grievance Officer</div>
                  <div><strong>Fiduciary Entity:</strong> Integral Groups Studio</div>
                  <div><strong>Jurisdiction:</strong> New Delhi, Republic of India</div>
                  <div><strong>Email:</strong> <a href="mailto:grievance@integralgroups.in" className="text-red-600 underline font-bold">grievance@integralgroups.in</a></div>
                  <div><strong>Escalation Email:</strong> <a href="mailto:contact@integralgroups.in" className="text-red-600 underline font-bold">contact@integralgroups.in</a></div>
                  <div><strong>Statutory Acknowledgment:</strong> Within 48 business hours</div>
                  <div><strong>Statutory Resolution Deadline:</strong> Within 30 calendar days</div>
                </div>
                <p className="text-xs text-neutral-600 pt-1">
                  <strong>Right of Appeal:</strong> If you do not receive a response within 30 days, or if you are dissatisfied with the resolution provided by our Grievance Officer, you have the statutory right under Section 13(3) of the Act to file a complaint directly with the <strong>Data Protection Board of India (DPBI)</strong>.
                </p>
              </div>
            </section>
          </article>
        </main>
      </div>

      <Footer />
    </div>
  )
}
