import type { Metadata } from "next"
import Link from "next/link"
import { Navbar } from "@/components/landing/navbar"
import { Footer } from "@/components/landing/footer"
import { BreadcrumbSchema } from "@/components/seo/json-ld"
import { FileText, Shield, CheckCircle2, AlertTriangle, Scale, Lock, ShieldAlert, Award, Gavel } from "lucide-react"

export const metadata: Metadata = {
  title: "Terms of Service & Creator Agreement",
  description: "Comprehensive Terms of Service and Creator Contract governing the PreYT platform under the laws of the Republic of India and international standards.",
  alternates: {
    canonical: "https://preyt.integralgroups.in/legal/terms",
  },
  openGraph: {
    title: "Terms of Service & Creator Agreement — PreYT Platform",
    description: "Review PreYT's binding creator agreement covering 100% creator IP rights, algorithmic disclaimers, liability limitations, and arbitration terms.",
    url: "https://preyt.integralgroups.in/legal/terms",
    siteName: "PreYT",
  }
}

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-[#FAF9F6] text-neutral-900 selection:bg-red-100 selection:text-red-900 flex flex-col justify-between">
      <BreadcrumbSchema
        items={[
          { name: "Home", url: "/" },
          { name: "Legal", url: "/legal/terms" },
          { name: "Terms of Service", url: "/legal/terms" }
        ]}
      />
      <div>
        <Navbar variant="light" />

        <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-24 space-y-12">
          {/* Header */}
          <div className="space-y-4 border-b border-neutral-200 pb-8">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-neutral-100 border border-neutral-200 text-neutral-800 text-xs font-mono font-bold tracking-wider uppercase">
              <Scale className="w-3.5 h-3.5 text-neutral-700" />
              <span>CONTRACTUAL TERMS // GLOBAL CREATOR PLATFORM</span>
            </div>
            <h1 className="text-3xl sm:text-5xl font-black text-neutral-950 tracking-tight leading-tight">
              Terms of Service &amp; Creator Agreement
            </h1>
            <p className="text-xs sm:text-sm text-neutral-500 font-mono">
              Operating Entity: Integral Groups Studio (Trading as PreYT) · Effective Date: October 29, 2026 · Last Updated: November 1, 2026 · Governing Law: Republic of India
            </p>
          </div>

          {/* Core Content Body */}
          <article className="space-y-12 text-sm sm:text-base text-neutral-700 leading-relaxed font-normal">
            
            {/* Section 1: Acceptance & Eligibility */}
            <section className="space-y-3">
              <h2 className="text-xl font-bold text-neutral-950 flex items-center gap-2">
                <span className="text-red-600 font-mono text-base">01.</span>
                <span>Acceptance of Terms &amp; Legal Capacity</span>
              </h2>
              <p>
                These Terms of Service (&quot;Terms&quot;, &quot;Agreement&quot;) constitute a legally binding contract between you (whether individually as a creator, or on behalf of an entity, &quot;User&quot;, &quot;you&quot;, or &quot;your&quot;) and <strong>Integral Groups Studio</strong>, operating the platform <strong>PreYT</strong> (&quot;PreYT&quot;, &quot;Company&quot;, &quot;we&quot;, &quot;us&quot;, or &quot;our&quot;).
              </p>
              <p>
                By registering an account, accessing <a href="https://preyt.integralgroups.in" className="text-red-600 underline font-medium">https://preyt.integralgroups.in</a>, uploading packaging assets, connecting a YouTube channel, or using our diagnostic APIs, you expressly represent and warrant that:
              </p>
              <ul className="list-disc pl-5 space-y-1 text-xs sm:text-sm text-neutral-600">
                <li>You are at least <strong>18 years of age</strong> and hold full legal competence and authority to enter into a valid, enforceable contract under the <strong>Indian Contract Act, 1872</strong> and the laws of your home jurisdiction.</li>
                <li>You have read, understood, and irrevocably agree to be bound by these Terms and our <Link href="/legal/privacy" className="text-red-600 underline">Privacy Policy</Link>.</li>
                <li>If you are accessing the Service on behalf of a production agency, company, or multi-channel network (MCN), you possess express legal authorization to bind that entity to this Agreement.</li>
              </ul>
              <div className="p-4 rounded-xl bg-neutral-100 border border-neutral-200 text-neutral-800 text-xs font-mono">
                <strong>IMPORTANT NOTICE:</strong> IF YOU DO NOT AGREE TO ALL OF THESE TERMS, YOU ARE EXPRESSLY PROHIBITED FROM USING THE SERVICE AND MUST CEASE UTILIZING PREYT IMMEDIATELY.
              </div>
            </section>

            {/* Section 2: Creator IP Ownership */}
            <section className="space-y-3">
              <h2 className="text-xl font-bold text-neutral-950 flex items-center gap-2">
                <span className="text-red-600 font-mono text-base">02.</span>
                <span>100% Creator Intellectual Property Ownership</span>
              </h2>
              <div className="p-6 rounded-2xl bg-white border border-neutral-200 shadow-2xs space-y-3 text-xs sm:text-sm">
                <div className="flex items-center gap-2 font-bold text-neutral-950">
                  <Award className="w-4 h-4 text-emerald-600" />
                  <span>Uncompromised Creator Copyright Guarantee</span>
                </div>
                <p>
                  We believe creators should always own their work. You retain <strong>100% exclusive, perpetual copyright, ownership, and all intellectual property rights</strong> in and to all creative content, thumbnail graphics, video titles, packaging concepts, draft descriptions, and scripts uploaded to PreYT (&quot;User Content&quot;).
                </p>
                <ul className="list-disc pl-5 space-y-1.5 text-neutral-600">
                  <li><strong>Zero Claim of Ownership:</strong> PreYT does not claim any ownership, title, copyright, or commercial rights in your uploaded creative work.</li>
                  <li><strong>Limited Processing License:</strong> Solely to provide you with the Service, you grant PreYT a temporary, non-exclusive, revocable, royalty-free license to host, display, and process your thumbnail images through automated OpenCV computer-vision pipelines (e.g. contrast calculation, mobile safe-zone alignment, and perceptual luminance mapping). This processing license terminates immediately upon deletion of your files or closure of your account.</li>
                  <li><strong>Company Proprietary Rights:</strong> PreYT and Integral Groups Studio retain all exclusive rights, title, copyright, and patent rights in the software, algorithms, heuristic weight matrices, UI design, source code, logos, trademarks, and documentation. You may not copy, modify, distribute, or reverse engineer any part of PreYT.</li>
                </ul>
              </div>
            </section>

            {/* Section 3: Third-Party YouTube Services */}
            <section className="space-y-3">
              <h2 className="text-xl font-bold text-neutral-950 flex items-center gap-2">
                <span className="text-red-600 font-mono text-base">03.</span>
                <span>YouTube API Services &amp; Third-Party Disclaimers</span>
              </h2>
              <p>
                PreYT is an independent software tool that connects to official YouTube Data API v3 endpoints. <strong>PreYT is NOT sponsored by, endorsed by, affiliated with, or operated by YouTube LLC, Google LLC, or Alphabet Inc.</strong>
              </p>
              <ul className="list-disc pl-5 space-y-1.5 text-xs sm:text-sm text-neutral-600">
                <li><strong>Authorization of YouTube API Use:</strong> You explicitly authorize PreYT to use the official YouTube Data API on your behalf. All YouTube content displayed in PreYT (videos, thumbnails, descriptions) is under YouTube LLC\'s copyright; PreYT does not claim any ownership of third-party YouTube media. PreYT\'s use of YouTube data is strictly subject to the <a href="https://developers.google.com/youtube/terms" target="_blank" rel="noopener noreferrer" className="text-red-600 underline font-bold">YouTube API Services Terms of Service</a>.</li>
                <li><strong>Compliance with YouTube Developer Policies:</strong> By connecting your YouTube channel or authenticating through Google, you agree to comply with the <a href="https://www.youtube.com/t/terms" target="_blank" rel="noopener noreferrer" className="text-red-600 underline font-bold">YouTube Terms of Service</a>, <a href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer" className="text-red-600 underline font-bold">Google Privacy Policy</a>, and YouTube Community Guidelines.</li>
                <li>PreYT does not publish, alter, delete, or upload videos to your YouTube channel without your explicit one-click confirmation.</li>
                <li>We are not responsible for any changes made by YouTube to its API endpoints, developer quotas, or ranking algorithms that may affect the availability or accuracy of channel telemetry.</li>
              </ul>
            </section>

            {/* Section 4: Algorithmic & Warranty Disclaimer */}
            <section className="space-y-3">
              <h2 className="text-xl font-bold text-neutral-950 flex items-center gap-2">
                <span className="text-red-600 font-mono text-base">04.</span>
                <span>Algorithmic Outcome Disclaimer &amp; No Warranty</span>
              </h2>
              <div className="p-6 rounded-2xl bg-amber-50/70 border border-amber-300 text-amber-950 text-xs sm:text-sm space-y-3">
                <div className="flex items-center gap-2 font-bold text-amber-900">
                  <ShieldAlert className="w-4 h-4 text-amber-700" />
                  <span>Statutory Disclaimer of Performance Guarantees</span>
                </div>
                <p>
                  PREYT IS A PRE-UPLOAD DECISION-SUPPORT TOOL DESIGNED TO DETECT OBJECTIVE TECHNICAL DEFECTS (SUCH AS MOBILE TITLE TRUNCATION, SAFE-ZONE OVERLAPS, AND LUMINANCE CONTRAST LOSS).
                </p>
                <p>
                  <strong>TO THE MAXIMUM EXTENT PERMITTED UNDER APPLICABLE LAW:</strong>
                </p>
                <ul className="list-disc pl-5 space-y-1 text-amber-900 text-xs">
                  <li>THE SERVICE, AUDITS, SCORES, AND PREDICTIONS ARE PROVIDED ON AN <strong>&quot;AS IS&quot;</strong> AND <strong>&quot;AS AVAILABLE&quot;</strong> BASIS WITHOUT WARRANTIES OF ANY KIND, EITHER EXPRESS, STATUTORY, OR IMPLIED.</li>
                  <li>PREYT EXPRESSLY DISCLAIMS ANY WARRANTY OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE, VIRALITY, CLICK-THROUGH RATE (CTR) INCREASE, MONETIZATION APPROVAL, AUDIENCE GROWTH, OR REVENUE OUTCOMES.</li>
                  <li>YOUTUBE&apos;S ALGORITHM IS AN INDEPENDENT PROPRIETARY SYSTEM THAT RELIES ON VIEWING HISTORY, AUDIENCE RETENTION, SESSION TIME, AND PLATFORM VELOCITY. A PERFECT PACKAGING SCORE ON PREYT DOES NOT GUARANTEE THAT YOUTUBE WILL RECOMMEND, PROMOTE, OR DISTRIBUTE YOUR VIDEO.</li>
                  <li>ALL CREATIVE, EDITORIAL, AND PUBLISHING DECISIONS REMAIN SOLELY YOUR RESPONSIBILITY AS A CREATOR.</li>
                </ul>
              </div>
            </section>

            {/* Section 5: Limitation of Liability */}
            <section className="space-y-3">
              <h2 className="text-xl font-bold text-neutral-950 flex items-center gap-2">
                <span className="text-red-600 font-mono text-base">05.</span>
                <span>Statutory Limitation of Liability</span>
              </h2>
              <div className="p-5 rounded-2xl bg-white border border-neutral-200 shadow-2xs space-y-3 text-xs sm:text-sm text-neutral-700">
                <p>
                  TO THE MAXIMUM EXTENT PERMITTED BY THE LAWS OF THE REPUBLIC OF INDIA AND APPLICABLE INTERNATIONAL LAW:
                </p>
                <ul className="list-disc pl-5 space-y-1.5 text-neutral-600 text-xs">
                  <li>
                    <strong>EXCLUSION OF CONSEQUENTIAL DAMAGES:</strong> IN NO EVENT SHALL INTEGRAL GROUPS STUDIO, PREYT, ITS FOUNDERS, DIRECTORS, EMPLOYEES, AGENTS, PARTNERS, OR LICENSORS BE LIABLE FOR ANY INDIRECT, INCIDENTAL, SPECIAL, EXEMPLARY, PUNITIVE, OR CONSEQUENTIAL DAMAGES WHATSOEVER, INCLUDING WITHOUT LIMITATION DAMAGES FOR LOSS OF PROFITS, LOSS OF REVENUE, LOSS OF YOUTUBE CHANNEL ACCESS, ACCOUNT SUSPENSION, CHANNEL STRIKES, LOSS OF DATA, GOODWILL, OR BUSINESS INTERRUPTION, ARISING OUT OF OR IN CONNECTION WITH YOUR USE OR INABILITY TO USE THE SERVICE.
                  </li>
                  <li>
                    <strong>AGGREGATE LIABILITY CAP:</strong> THE TOTAL CUMULATIVE LIABILITY OF PREYT AND INTEGRAL GROUPS STUDIO ARISING UNDER OR RELATING TO THIS AGREEMENT, WHETHER IN CONTRACT, TORT (INCLUDING NEGLIGENCE), BREACH OF STATUTORY DUTY, OR OTHERWISE, SHALL BE STRICTLY LIMITED TO THE GREATER OF: (A) THE TOTAL AMOUNT ACTUALLY PAID BY YOU TO PREYT IN THE THREE (3) MONTHS IMMEDIATELY PRECEDING THE CLAIM, OR (B) ONE THOUSAND INDIAN RUPEES (₹1,000 INR).
                  </li>
                </ul>
              </div>
            </section>

            {/* Section 6: User Indemnification */}
            <section className="space-y-3">
              <h2 className="text-xl font-bold text-neutral-950 flex items-center gap-2">
                <span className="text-red-600 font-mono text-base">06.</span>
                <span>Indemnification by Creator</span>
              </h2>
              <p>
                You agree to defend, indemnify, and hold harmless Integral Groups Studio, PreYT, its officers, directors, contractors, and affiliates from and against any third-party claims, liabilities, damages, losses, expenses, or legal costs (including reasonable attorneys&apos; fees) arising out of or related to:
              </p>
              <ul className="list-disc pl-5 space-y-1 text-xs sm:text-sm text-neutral-600">
                <li>Your violation of these Terms or any applicable statutory law (including copyright, trademark, or privacy rights).</li>
                <li>Any User Content uploaded by you that infringes, misappropriates, or violates the intellectual property, privacy, or publicity rights of any third party.</li>
                <li>Your unauthorized use or abuse of the YouTube Data API or violation of the YouTube Community Guidelines.</li>
              </ul>
            </section>

            {/* Section 7: Acceptable Use & Prohibited Conduct */}
            <section className="space-y-3">
              <h2 className="text-xl font-bold text-neutral-950 flex items-center gap-2">
                <span className="text-red-600 font-mono text-base">07.</span>
                <span>Acceptable Use &amp; Prohibited Conduct</span>
              </h2>
              <p>
                You agree to use PreYT only for legitimate creator research and pre-upload decision-making. You agree that you shall NOT:
              </p>
              <ul className="list-disc pl-5 space-y-1 text-xs sm:text-sm text-neutral-600">
                <li>Deploy automated crawlers, scrapers, bots, or unauthorized automated tools to scrape platform intelligence, benchmark scores, or article data.</li>
                <li>Attempt to decompile, reverse engineer, disassemble, or discover the underlying source code of our computer vision algorithms or scoring weight matrices.</li>
                <li>Upload thumbnail graphics that contain malware, CSAM, hate speech, unlawful defamation, or content that violates Indian law (including the Information Technology Act, 2000).</li>
                <li>Attempt to bypass rate limits, probe infrastructure vulnerabilities, or execute brute-force attacks against administrative endpoints.</li>
              </ul>
              <p className="text-xs text-neutral-500">
                Violation of acceptable use policies results in immediate termination of account access and may lead to civil or criminal prosecution under Sections 43 and 66 of the IT Act, 2000.
              </p>
            </section>

            {/* Section 8: Subscription, Billing & Refund Policy */}
            <section className="space-y-3">
              <h2 className="text-xl font-bold text-neutral-950 flex items-center gap-2">
                <span className="text-red-600 font-mono text-base">08.</span>
                <span>Subscriptions, Billing &amp; Refund Policy</span>
              </h2>
              <div className="space-y-2 text-xs sm:text-sm text-neutral-600">
                <p>
                  <strong>1. Subscription Terms:</strong> Paid subscriptions (Creator Pro and Studio tiers) are billed on a recurring monthly or annual basis. By subscribing, you authorize PreYT&apos;s payment processors to charge your selected payment method on each billing renewal date.
                </p>
                <p>
                  <strong>2. Cancellation:</strong> You can cancel your subscription at any time directly through your Account Settings. Cancellation prevents future billing cycles from charging; your paid features remain active until the end of your prepaid billing period.
                </p>
                <p>
                  <strong>3. Refund Policy:</strong> Because PreYT delivers instantaneous compute-intensive computer vision audits, API queries, and packaging diagnostics upon request, all fees paid for subscription cycles and single audit packages are non-refundable once compute has been provisioned, except where required by statutory consumer protection laws in India.
                </p>
              </div>
            </section>

            {/* Section 9: Intermediary Safe Harbor */}
            <section className="space-y-3">
              <h2 className="text-xl font-bold text-neutral-950 flex items-center gap-2">
                <span className="text-red-600 font-mono text-base">09.</span>
                <span>Intermediary Safe Harbor (Section 79 IT Act, 2000)</span>
              </h2>
              <p>
                In respect of third-party video metadata, user-submitted thumbnail drafts, and public YouTube data indexed for packaging analysis, PreYT functions as an <strong>Intermediary</strong> as defined under Section 2(1)(w) of the <strong>Information Technology Act, 2000</strong>.
              </p>
              <p>
                In compliance with <strong>Section 79 of the IT Act, 2000</strong> and the Information Technology (Intermediary Guidelines) Rules, 2021, PreYT observes due diligence and operates a formal notice-and-takedown mechanism. If any copyright holder believes that content hosted or evaluated on PreYT infringes their copyright, they may file a formal takedown request to our Grievance Officer at <a href="mailto:grievance@integralgroups.in" className="text-red-600 underline font-bold">grievance@integralgroups.in</a> with verified evidence of copyright ownership.
              </p>
            </section>

            {/* Section 10: Governing Law & Dispute Resolution */}
            <section className="space-y-3">
              <h2 className="text-xl font-bold text-neutral-950 flex items-center gap-2">
                <span className="text-red-600 font-mono text-base">10.</span>
                <span>Governing Law, Exclusive Jurisdiction &amp; Arbitration</span>
              </h2>
              <div className="p-6 rounded-2xl bg-white border border-neutral-200 shadow-2xs space-y-3 text-xs sm:text-sm">
                <div className="flex items-center gap-2 font-bold text-neutral-950">
                  <Gavel className="w-4 h-4 text-neutral-700" />
                  <span>Mandatory Indian Law &amp; Arbitration Clause</span>
                </div>
                <p>
                  <strong>1. Governing Law:</strong> These Terms and any dispute or claim arising out of or in connection with them (including non-contractual disputes or claims) shall be governed by, and construed in accordance with, the laws of the <strong>Republic of India</strong>, without giving effect to any principles of conflicts of law.
                </p>
                <p>
                  <strong>2. Exclusive Jurisdiction:</strong> Subject to the arbitration clause below, you agree that the courts located in <strong>New Delhi, India</strong> shall have exclusive jurisdiction over any legal proceedings arising out of or relating to these Terms.
                </p>
                <p>
                  <strong>3. Commercial Arbitration:</strong> Any dispute, controversy, or claim arising out of, relating to, or in connection with these Terms, including any question regarding their existence, validity, interpretation, breach, or termination, shall be referred to and finally resolved by binding arbitration under the <strong>Arbitration and Conciliation Act, 1996 (India)</strong>. The arbitration shall be conducted by a single mutual arbitrator appointed by Integral Groups Studio. The seat and legal place of arbitration shall be New Delhi, India. The language of arbitration shall be English. The arbitral award shall be final and binding on both parties.
                </p>
              </div>
            </section>

            {/* Section 11: Legal Notices & Contact */}
            <section className="space-y-3">
              <h2 className="text-xl font-bold text-neutral-950 flex items-center gap-2">
                <span className="text-red-600 font-mono text-base">11.</span>
                <span>Contact &amp; Statutory Notices</span>
              </h2>
              <p>
                All legal notices, inquiries regarding these Terms, or notifications of claims should be addressed in writing to:
              </p>
              <div className="p-4 rounded-xl bg-neutral-50 border border-neutral-200 font-mono text-xs space-y-1 text-neutral-800">
                <div><strong>Operating Entity:</strong> Integral Groups Studio (Trading as PreYT)</div>
                <div><strong>Legal Department:</strong> <a href="mailto:contact@integralgroups.in" className="text-red-600 underline">contact@integralgroups.in</a></div>
                <div><strong>Statutory Grievance:</strong> <a href="mailto:grievance@integralgroups.in" className="text-red-600 underline">grievance@integralgroups.in</a></div>
                <div><strong>Location:</strong> New Delhi, India</div>
              </div>
            </section>
          </article>
        </main>
      </div>

      <Footer />
    </div>
  )
}
