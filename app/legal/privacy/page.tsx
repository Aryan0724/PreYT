import type { Metadata } from "next"
import Link from "next/link"
import { Navbar } from "@/components/landing/navbar"
import { Footer } from "@/components/landing/footer"
import { BreadcrumbSchema } from "@/components/seo/json-ld"
import { ShieldCheck, Lock, Eye, FileText, CheckCircle2, AlertCircle, Building, Globe, Scale } from "lucide-react"

export const metadata: Metadata = {
  title: "Privacy Policy & DPDP Act Compliance",
  description: "Exhaustive Privacy Policy and Data Governance Statement governing PreYT under the Digital Personal Data Protection Act 2023 (India), GDPR (EU), CCPA (US), and YouTube API Developer Policies.",
  alternates: {
    canonical: "https://preyt.integralgroups.in/legal/privacy",
  },
  openGraph: {
    title: "Privacy Policy & DPDP Act Compliance — PreYT Platform",
    description: "Learn how PreYT safeguards creator metadata, drafts, and YouTube analytics with full DPDP Act 2023, GDPR, and Google API compliance.",
    url: "https://preyt.integralgroups.in/legal/privacy",
    siteName: "PreYT",
  }
}

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-[#FAF9F6] text-neutral-900 selection:bg-red-100 selection:text-red-900 flex flex-col justify-between">
      <BreadcrumbSchema
        items={[
          { name: "Home", url: "/" },
          { name: "Legal", url: "/legal/privacy" },
          { name: "Privacy Policy", url: "/legal/privacy" }
        ]}
      />
      <div>
        <Navbar variant="light" />

        <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-24 space-y-12">
          {/* Header */}
          <div className="space-y-4 border-b border-neutral-200 pb-8">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-50 border border-red-200 text-red-700 text-xs font-mono font-bold tracking-wider uppercase">
              <ShieldCheck className="w-3.5 h-3.5 text-red-600" />
              <span>STATUTORY DATA GOVERNANCE // DPDP ACT 2023 &amp; GLOBAL REGIMES</span>
            </div>
            <h1 className="text-3xl sm:text-5xl font-black text-neutral-950 tracking-tight leading-tight">
              Privacy Policy &amp; Data Governance
            </h1>
            <p className="text-xs sm:text-sm text-neutral-500 font-mono">
              Operating Entity: Integral Groups Studio (Trading as PreYT) · Effective Date: October 29, 2026 · Last Updated: November 1, 2026 · Jurisdiction: Republic of India &amp; Global Operations
            </p>
          </div>

          {/* Core Content Body */}
          <article className="space-y-12 text-sm sm:text-base text-neutral-700 leading-relaxed font-normal">
            
            {/* Section 1: Data Fiduciary & Statutory Framework */}
            <section className="space-y-3">
              <h2 className="text-xl font-bold text-neutral-950 flex items-center gap-2">
                <span className="text-red-600 font-mono text-base">01.</span>
                <span>Data Fiduciary Identity &amp; Regulatory Framework</span>
              </h2>
              <p>
                This Privacy Policy and Data Governance Statement (&quot;Privacy Policy&quot;) describes how <strong>Integral Groups Studio</strong>, an enterprise organized under the laws of the Republic of India and operating the digital creator performance platform <strong>PreYT</strong> (&quot;PreYT&quot;, &quot;we&quot;, &quot;us&quot;, &quot;our&quot;, or &quot;Data Fiduciary&quot;), collects, processes, stores, discloses, and protects personal data, creative assets, and telemetry collected through <a href="https://preyt.integralgroups.in" className="text-red-600 underline font-medium">https://preyt.integralgroups.in</a>, our web application dashboards, subdomains, and pre-upload decision APIs (collectively, the &quot;Service&quot;).
              </p>
              <p>
                This policy has been drafted in strict conformance with the following statutory regimes:
              </p>
              <ul className="list-disc pl-5 space-y-1 text-xs sm:text-sm text-neutral-600">
                <li><strong>Republic of India:</strong> The Digital Personal Data Protection Act, 2023 (&quot;DPDP Act 2023&quot;), the Information Technology Act, 2000 (&quot;IT Act 2000&quot;), and the Information Technology (Intermediary Guidelines and Digital Media Ethics Code) Rules, 2021.</li>
                <li><strong>European Union &amp; United Kingdom:</strong> Regulation (EU) 2016/679 (General Data Protection Regulation or &quot;GDPR&quot;) and the UK Data Protection Act 2018 / UK GDPR.</li>
                <li><strong>United States:</strong> The California Consumer Privacy Act of 2018, as amended by the California Privacy Rights Act of 2020 (&quot;CCPA/CPRA&quot;), and applicable federal guidelines.</li>
                <li><strong>Developer Ecosystems:</strong> The YouTube API Services Terms of Service and the Google API Services User Data Policy.</li>
              </ul>
            </section>

            {/* Section 2: Mandatory YouTube API Services & Google Disclosure */}
            <section className="space-y-3">
              <h2 className="text-xl font-bold text-neutral-950 flex items-center gap-2">
                <span className="text-red-600 font-mono text-base">02.</span>
                <span>Mandatory YouTube API Services &amp; Google User Data Disclosure</span>
              </h2>
              <div className="p-6 rounded-2xl bg-white border border-neutral-200 shadow-2xs space-y-4 text-xs sm:text-sm">
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-lg bg-red-50 text-red-600 flex items-center justify-center shrink-0 mt-0.5">
                    <Building className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="font-bold text-sm text-neutral-950">Integration with YouTube Data API v3</h3>
                    <p className="text-xs text-neutral-600 mt-0.5">
                      PreYT connects to official YouTube Data API v3 endpoints to assist creators in evaluating packaging glanceability, subscriber velocity, and historical audience packaging benchmarks.
                    </p>
                  </div>
                </div>

                <div className="space-y-3 text-neutral-600 border-t border-neutral-100 pt-3">
                  <p>
                    <strong>1. Binding Third-Party Terms:</strong> By choosing to connect your YouTube channel or authenticate via Google OAuth, you explicitly agree to be bound by the{" "}
                    <a href="https://www.youtube.com/t/terms" target="_blank" rel="noopener noreferrer" className="text-red-600 underline font-bold">
                      YouTube Terms of Service
                    </a>{" "}
                    and acknowledge that your data is handled in accordance with the{" "}
                    <a href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer" className="text-red-600 underline font-bold">
                      Google Privacy Policy
                    </a>.
                  </p>
                  <p>
                    <strong>2. Minimum Scopes Requested:</strong> PreYT strictly limits its API requests to the following minimum necessary scopes:
                  </p>
                  <ul className="list-disc pl-5 space-y-1 font-mono text-[11px] text-neutral-700">
                    <li><code>openid</code>, <code>https://www.googleapis.com/auth/userinfo.email</code>, <code>https://www.googleapis.com/auth/userinfo.profile</code>: Used solely to provision your workspace, verify your account identity, and display your creator profile name and avatar.</li>
                    <li><code>https://www.googleapis.com/auth/youtube.readonly</code> (Optional / Read-Only): Used strictly to read channel statistics (channel ID, title, handle, subscriber count, total video count, and public upload playlist IDs) for archetype baseline calibration.</li>
                  </ul>
                  <p>
                    <strong>3. Google API Limited Use Requirements:</strong> PreYT&apos;s use and transfer to any other app of information received from Google APIs adheres to the{" "}
                    <a href="https://developers.google.com/terms/api-services-user-data-policy" target="_blank" rel="noopener noreferrer" className="text-red-600 underline font-bold">
                      Google API Services User Data Policy
                    </a>, including the Limited Use requirements. Specifically:
                  </p>
                  <ul className="list-disc pl-5 space-y-1 text-xs text-neutral-600">
                    <li>We do not use Google user data to train generalized AI/ML foundation models without your explicit opt-in.</li>
                    <li>We never sell, rent, or transfer Google user data to data brokers, advertising networks, or third-party marketing entities.</li>
                    <li>Human access to your raw Google user data is strictly prohibited unless required to resolve critical technical errors with your explicit written consent, or where required by law.</li>
                  </ul>
                  <p>
                    <strong>4. Zero Password Storage:</strong> PreYT never accesses, requests, logs, or stores your Google or YouTube account passwords. Authentication is conducted solely via cryptographically signed OAuth 2.0 access and refresh tokens stored in secure, encrypted server-side databases or HttpOnly cookies.
                  </p>
                  <p>
                    <strong>5. Revocation of Access:</strong> You may immediately revoke PreYT&apos;s access to your Google and YouTube data at any time via the{" "}
                    <a href="https://security.google.com/settings/security/permissions" target="_blank" rel="noopener noreferrer" className="text-red-600 underline font-bold">
                      Google Security Permissions Settings
                    </a>. Revocation immediately terminates our ability to synchronize channel statistics.
                  </p>
                  <p>
                    <strong>6. Data Purge &amp; Deletion Requests:</strong> You can disconnect your channel at any moment from your Channel DNA dashboard or request complete deletion of all channel records by emailing <a href="mailto:contact@integralgroups.in" className="text-red-600 underline font-bold">contact@integralgroups.in</a>. All cached channel records are permanently purged within 30 days.
                  </p>
                </div>
              </div>
            </section>

            {/* Section 3: Information We Collect & Lawful Bases */}
            <section className="space-y-3">
              <h2 className="text-xl font-bold text-neutral-950 flex items-center gap-2">
                <span className="text-red-600 font-mono text-base">03.</span>
                <span>Categories of Personal Data Collected &amp; Lawful Bases</span>
              </h2>
              <p>
                Under Section 6 of the DPDP Act 2023 and Article 6 of the GDPR, we process personal data strictly pursuant to lawful, specific, and documented purposes:
              </p>
              <div className="overflow-x-auto rounded-xl border border-neutral-200 bg-white">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="bg-neutral-50 border-b border-neutral-200 text-neutral-900 font-bold">
                      <th className="p-3">Data Category</th>
                      <th className="p-3">Specific Elements</th>
                      <th className="p-3">Purpose &amp; Processing Activity</th>
                      <th className="p-3">Lawful Basis (DPDP / GDPR)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-neutral-100 text-neutral-600">
                    <tr>
                      <td className="p-3 font-semibold text-neutral-900">Identity &amp; Account Data</td>
                      <td className="p-3">Full name, email address, avatar URL, Google User ID</td>
                      <td className="p-3">Workspace authentication, account provisioning, transactional notices</td>
                      <td className="p-3">Contractual necessity (Art. 6(1)(b)) &amp; Informed Consent (Sec. 6 DPDP)</td>
                    </tr>
                    <tr>
                      <td className="p-3 font-semibold text-neutral-900">Creative Packaging Drafts</td>
                      <td className="p-3">Uploaded thumbnail images (PNG/JPEG), draft video titles, hook concepts</td>
                      <td className="p-3">Executing computer vision heuristics (contrast ratio, safe-zone map, title truncation)</td>
                      <td className="p-3">Explicit Consent &amp; Performance of requested diagnostic evaluation</td>
                    </tr>
                    <tr>
                      <td className="p-3 font-semibold text-neutral-900">Channel Telemetry</td>
                      <td className="p-3">Channel handle, public subscriber count, video count, total views</td>
                      <td className="p-3">Calibrating niche heuristic benchmarks and baseline CTR expectations</td>
                      <td className="p-3">Consent &amp; Legitimate Uses (Sec. 7 DPDP / Art. 6(1)(f) GDPR)</td>
                    </tr>
                    <tr>
                      <td className="p-3 font-semibold text-neutral-900">Technical &amp; Telemetry Data</td>
                      <td className="p-3">IP address, browser user-agent, operating system, diagnostic logs</td>
                      <td className="p-3">DDoS defense, fraud prevention, brute-force rate-limiting, uptime monitoring</td>
                      <td className="p-3">Legitimate Interest &amp; Security compliance under IT Act 2000</td>
                    </tr>
                    <tr>
                      <td className="p-3 font-semibold text-neutral-900">Billing &amp; Transaction Data</td>
                      <td className="p-3">Subscription tier, billing country, transaction IDs (PCI-DSS compliant)</td>
                      <td className="p-3">Invoicing, GST/tax compliance, subscription provisioning</td>
                      <td className="p-3">Legal obligation under Indian Goods &amp; Services Tax (GST) Act</td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <p className="text-xs text-neutral-500 font-mono">
                * Note on Payment Data: PreYT does not store or process debit/credit card numbers or CVVs. All transactions are securely handled by PCI-DSS Level 1 certified payment processors.
              </p>
            </section>

            {/* Section 4: Children's Data Protection */}
            <section className="space-y-3">
              <h2 className="text-xl font-bold text-neutral-950 flex items-center gap-2">
                <span className="text-red-600 font-mono text-base">04.</span>
                <span>Protection of Children&apos;s Personal Data (Section 9 DPDP Act)</span>
              </h2>
              <div className="p-5 rounded-2xl bg-amber-50 border border-amber-200 text-amber-950 text-xs sm:text-sm space-y-2">
                <div className="flex items-center gap-2 font-bold text-amber-900">
                  <AlertCircle className="w-4 h-4 text-amber-700" />
                  <span>Strict Prohibition on Children&apos;s Tracking &amp; Underage Use</span>
                </div>
                <p>
                  In accordance with <strong>Section 9 of the Digital Personal Data Protection Act, 2023 (India)</strong> and the Children&apos;s Online Privacy Protection Act (&quot;COPPA&quot;, US), PreYT is exclusively intended for use by individuals who are at least <strong>18 years of age</strong> (or the legal age of majority in their respective jurisdiction).
                </p>
                <ul className="list-disc pl-5 space-y-1 text-amber-900 text-xs">
                  <li>We do not knowingly collect, process, or solicit personal data from children under 18 years of age.</li>
                  <li>We do not engage in behavioral tracking, targeted advertisements, or profiling of children.</li>
                  <li>If we learn that a minor under 18 has submitted personal data without verifiable parental consent, we will immediately delete that information from our active servers within 24 hours of notification. Parents or legal guardians may notify us at <a href="mailto:grievance@integralgroups.in" className="underline font-bold">grievance@integralgroups.in</a>.</li>
                </ul>
              </div>
            </section>

            {/* Section 5: Rights of Data Principals under DPDP Act 2023 */}
            <section className="space-y-3">
              <h2 className="text-xl font-bold text-neutral-950 flex items-center gap-2">
                <span className="text-red-600 font-mono text-base">05.</span>
                <span>Enforceable Rights of Data Principals (India DPDP Act 2023)</span>
              </h2>
              <p>
                Every Indian citizen and Data Principal whose personal data is processed by PreYT holds the following statutory rights under Chapter III (Sections 11–14) of the DPDP Act 2023:
              </p>
              <div className="grid sm:grid-cols-2 gap-4 pt-2">
                <div className="p-4 rounded-xl bg-white border border-neutral-200 space-y-1.5 shadow-2xs">
                  <div className="font-bold text-xs text-neutral-950 flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    <span>Right to Access &amp; Summary (Section 11)</span>
                  </div>
                  <p className="text-xs text-neutral-600 leading-relaxed">
                    You have the right to obtain a summary of all personal data held about you, the identities of all Data Fiduciaries/Processors with whom it has been shared, and any other information prescribed by the Data Protection Board.
                  </p>
                </div>

                <div className="p-4 rounded-xl bg-white border border-neutral-200 space-y-1.5 shadow-2xs">
                  <div className="font-bold text-xs text-neutral-950 flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    <span>Right to Correction &amp; Erasure (Section 12)</span>
                  </div>
                  <p className="text-xs text-neutral-600 leading-relaxed">
                    You have the right to correct inaccurate or misleading personal data, complete incomplete data, update outdated data, and request the permanent erasure of personal data that is no longer necessary for the specified purpose.
                  </p>
                </div>

                <div className="p-4 rounded-xl bg-white border border-neutral-200 space-y-1.5 shadow-2xs">
                  <div className="font-bold text-xs text-neutral-950 flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    <span>Right to Grievance Redressal (Section 13)</span>
                  </div>
                  <p className="text-xs text-neutral-600 leading-relaxed">
                    You have the right to register a grievance with our designated Grievance Officer. If you do not receive a satisfactory response within 30 days, you hold the right to appeal to the <strong>Data Protection Board of India</strong>.
                  </p>
                </div>

                <div className="p-4 rounded-xl bg-white border border-neutral-200 space-y-1.5 shadow-2xs">
                  <div className="font-bold text-xs text-neutral-950 flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    <span>Right to Nominate (Section 14)</span>
                  </div>
                  <p className="text-xs text-neutral-600 leading-relaxed">
                    You have the right to designate another individual who shall, in the event of your death or incapacity, exercise your data principal rights on your behalf under the Act.
                  </p>
                </div>
              </div>
            </section>

            {/* Section 6: Global Data Subject Rights (GDPR & CCPA/CPRA) */}
            <section className="space-y-3">
              <h2 className="text-xl font-bold text-neutral-950 flex items-center gap-2">
                <span className="text-red-600 font-mono text-base">06.</span>
                <span>International Data Subject Rights (GDPR, UK &amp; CCPA/CPRA)</span>
              </h2>
              <div className="space-y-3 text-xs sm:text-sm">
                <p>
                  <strong>For Users in the European Economic Area (EEA) and United Kingdom:</strong> Under Articles 15 through 22 of the GDPR, you hold the right to access your personal data, rectify inaccurate records, request erasure (&quot;Right to be Forgotten&quot;), restrict processing, object to automated profiling, and receive your data in a structured, machine-readable format (Data Portability). You also hold the right to lodge a complaint with an EU Supervisory Authority in your member state.
                </p>
                <p>
                  <strong>For California Residents (CCPA/CPRA):</strong> Under the California Consumer Privacy Act, as amended by the CPRA:
                </p>
                <ul className="list-disc pl-5 space-y-1 text-neutral-600 text-xs">
                  <li><strong>Notice of Non-Sale of Personal Data:</strong> PreYT does not &quot;sell&quot; or &quot;share&quot; personal information or creative draft assets to third parties as defined under California law.</li>
                  <li><strong>Right to Know &amp; Delete:</strong> You have the right to request twice per calendar year what personal information we collected, used, and disclosed about you during the prior 12 months, and request its permanent deletion.</li>
                  <li><strong>Non-Discrimination:</strong> We will never discriminate against you, deny service, charge different rates, or reduce quality of service for exercising your CCPA privacy rights.</li>
                </ul>
              </div>
            </section>

            {/* Section 7: Cross-Border Transfers & Storage */}
            <section className="space-y-3">
              <h2 className="text-xl font-bold text-neutral-950 flex items-center gap-2">
                <span className="text-red-600 font-mono text-base">07.</span>
                <span>Cross-Border Data Transfers &amp; Cloud Infrastructure</span>
              </h2>
              <p>
                Personal data collected by PreYT may be stored and processed on secure cloud infrastructure located in India, the United States, or the European Union. In accordance with <strong>Section 16 of the DPDP Act 2023</strong> and Chapter V of the GDPR:
              </p>
              <ul className="list-disc pl-5 space-y-1.5 text-xs sm:text-sm text-neutral-600">
                <li>We do not transfer personal data to any country or territory that has been blacklisted or restricted by the Central Government of India under the DPDP Act.</li>
                <li>Transfers across international borders are governed by Standard Contractual Clauses (SCCs) and enterprise data protection agreements with reputable infrastructure providers (e.g. Vercel, Amazon Web Services, Google Cloud Platform).</li>
                <li>All data at rest is protected with AES-256 encryption, and data in transit is secured via TLS 1.3 cryptographic protocols.</li>
              </ul>
            </section>

            {/* Section 8: Statutory Grievance Redressal Officer */}
            <section className="space-y-3">
              <h2 className="text-xl font-bold text-neutral-950 flex items-center gap-2">
                <span className="text-red-600 font-mono text-base">08.</span>
                <span>Statutory Grievance Redressal Officer &amp; Legal Notices</span>
              </h2>
              <div className="p-6 rounded-2xl bg-white border border-neutral-200 shadow-2xs space-y-3 text-xs sm:text-sm">
                <p>
                  Pursuant to <strong>Section 8(10) of the DPDP Act 2023</strong> and Rule 3(2) of the Information Technology (Intermediary Guidelines) Rules 2021, the designated Data Protection and Grievance Redressal Officer for PreYT and Integral Groups Studio is:
                </p>
                <div className="p-4 rounded-xl bg-neutral-50 border border-neutral-200 font-mono text-xs space-y-1.5 text-neutral-800">
                  <div><strong>Designation:</strong> Data Protection &amp; Statutory Grievance Officer</div>
                  <div><strong>Operating Entity:</strong> Integral Groups Studio</div>
                  <div><strong>Jurisdiction:</strong> New Delhi, India</div>
                  <div><strong>Official Email:</strong> <a href="mailto:grievance@integralgroups.in" className="text-red-600 underline font-bold">grievance@integralgroups.in</a></div>
                  <div><strong>General Inquiries:</strong> <a href="mailto:contact@integralgroups.in" className="text-red-600 underline font-bold">contact@integralgroups.in</a></div>
                  <div><strong>Website:</strong> <a href="https://preyt.integralgroups.in" className="text-red-600 underline">https://preyt.integralgroups.in</a></div>
                  <div><strong>Acknowledgment SLA:</strong> Formal acknowledgment within 48 business hours.</div>
                  <div><strong>Statutory Resolution SLA:</strong> Final resolution or escalation within 30 calendar days.</div>
                </div>
                <p className="text-xs text-neutral-500">
                  If an Indian Data Principal is unsatisfied with our Grievance Redressal response, they have the statutory right under Section 13(3) of the DPDP Act 2023 to file an appeal before the <strong>Data Protection Board of India</strong>.
                </p>
              </div>
            </section>

            {/* Section 9: Updates to Policy */}
            <section className="space-y-3">
              <h2 className="text-xl font-bold text-neutral-950 flex items-center gap-2">
                <span className="text-red-600 font-mono text-base">09.</span>
                <span>Policy Revisions &amp; Notice of Modifications</span>
              </h2>
              <p>
                We reserve the right to revise this Privacy Policy periodically to reflect technological updates, changes in platform capabilities, or statutory modifications issued by the Data Protection Board of India or global authorities. Significant changes will be prominently announced on the website and communicated to registered creators via email prior to becoming effective.
              </p>
            </section>
          </article>
        </main>
      </div>

      <Footer />
    </div>
  )
}
