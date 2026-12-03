"use client"

import React, { useState } from "react"
import Link from "next/link"
import Image from "next/image"
import {
  Smartphone,
  ShieldAlert,
  Eye,
  Sparkles,
  CheckCircle2,
  ArrowRight,
  Copy,
  Check,
  Sun,
  Moon,
  AlertTriangle,
  Flame,
  CheckCircle,
  HelpCircle
} from "lucide-react"

export function NotionEngineeringSections() {
  const [activeTab, setActiveTab] = useState<"cutoff" | "timestamp" | "darkmode" | "synergy">("cutoff")
  
  // Interactive mini-tester state for Tab 1 (Title Cutoff)
  const [testTitle, setTestTitle] = useState("Why 90% of Local AI Setups Fail in Production")
  const [copiedId, setCopiedId] = useState<string | null>(null)
  const [feedTheme, setFeedTheme] = useState<"dark" | "light">("dark")

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text)
    setCopiedId(id)
    setTimeout(() => setCopiedId(null), 2000)
  }

  const titleLength = testTitle.length
  const isCutoff = titleLength > 50
  const visibleMobileTitle = isCutoff ? testTitle.slice(0, 48) + "..." : testTitle

  return (
    <div className="bg-white text-[#191919]" id="how-it-works">
      
      {/* ==================================================================== */}
      {/* 1. SIMPLE VALUE STRIP (4 Direct Facts)                               */}
      {/* ==================================================================== */}
      <section className="py-10 bg-[#FAF9F6] border-t border-b border-[#E8E7E4]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-left">
            
            <div className="border-l-2 border-[#111111] pl-3.5">
              <span className="text-2xl sm:text-3xl font-extrabold font-mono text-[#111111] block">
                16:9
              </span>
              <span className="text-xs text-[#5A5A5A] mt-1 block font-medium">
                Recommended 1280×720 thumbnail aspect ratio
              </span>
            </div>

            <div className="border-l-2 border-[#111111] pl-3.5">
              <span className="text-2xl sm:text-3xl font-extrabold font-mono text-[#111111] block">
                50 Chars
              </span>
              <span className="text-xs text-[#5A5A5A] mt-1 block font-medium">
                Where YouTube truncates titles on smartphone feeds
              </span>
            </div>

            <div className="border-l-2 border-[#111111] pl-3.5">
              <span className="text-2xl sm:text-3xl font-extrabold font-mono text-[#111111] block">
                1.5 Sec
              </span>
              <span className="text-xs text-[#5A5A5A] mt-1 block font-medium">
                Time viewers take to decide whether to click or scroll
              </span>
            </div>

            <div className="border-l-2 border-[#111111] pl-3.5">
              <span className="text-2xl sm:text-3xl font-extrabold font-mono text-[#111111] block">
                0 Login
              </span>
              <span className="text-xs text-[#5A5A5A] mt-1 block font-medium">
                Needed to run your pre-upload audit right now
              </span>
            </div>

          </div>
        </div>
      </section>

      {/* ==================================================================== */}
      {/* 2. WHAT WE DO & HOW WE MAKE SURE IT WORKS                            */}
      {/* ==================================================================== */}
      <section className="py-20 border-b border-[#E8E7E4]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center flex flex-col items-center">
          
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F1F1EF] text-xs font-semibold text-[#4D4D4D] mb-4">
            <Sparkles className="w-3.5 h-3.5 text-[#EE1122]" />
            <span>HOW PREYT EASES YOUR WORKLOAD</span>
          </div>

          <h2 className="text-3xl sm:text-5xl font-black tracking-tight text-[#111111] leading-tight max-w-3xl">
            What we do, how you use it, and why it saves your video.
          </h2>

          <p className="mt-4 text-base sm:text-lg text-[#5A5A5A] max-w-2xl leading-relaxed">
            You spend 40 hours shooting and editing. Don't waste it on packaging mistakes that take 30 seconds to catch. Here are the 4 direct checks that protect your launch:
          </p>

          {/* Interactive Feature Tabs ("Only what's important") */}
          <div className="mt-10 w-full">
            <div className="flex flex-wrap items-center justify-center gap-2 p-1.5 bg-[#FAF9F6] border border-[#E8E7E4] rounded-2xl max-w-2xl mx-auto">
              <button
                onClick={() => setActiveTab("cutoff")}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                  activeTab === "cutoff"
                    ? "bg-[#111111] text-white shadow-sm"
                    : "text-[#5A5A5A] hover:text-[#111111] hover:bg-white"
                }`}
              >
                <Smartphone className="w-4 h-4" />
                <span>1. Mobile Cutoff</span>
              </button>

              <button
                onClick={() => setActiveTab("timestamp")}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                  activeTab === "timestamp"
                    ? "bg-[#111111] text-white shadow-sm"
                    : "text-[#5A5A5A] hover:text-[#111111] hover:bg-white"
                }`}
              >
                <ShieldAlert className="w-4 h-4" />
                <span>2. Safe Zones</span>
              </button>

              <button
                onClick={() => setActiveTab("darkmode")}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                  activeTab === "darkmode"
                    ? "bg-[#111111] text-white shadow-sm"
                    : "text-[#5A5A5A] hover:text-[#111111] hover:bg-white"
                }`}
              >
                <Eye className="w-4 h-4" />
                <span>3. Feed Contrast</span>
              </button>

              <button
                onClick={() => setActiveTab("synergy")}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                  activeTab === "synergy"
                    ? "bg-[#111111] text-white shadow-sm"
                    : "text-[#5A5A5A] hover:text-[#111111] hover:bg-white"
                }`}
              >
                <Sparkles className="w-4 h-4" />
                <span>4. Title + Art Synergy</span>
              </button>
            </div>

            {/* TAB CONTENT CARDS */}
            <div className="mt-8 text-left bg-white border border-[#E8E7E4] rounded-2xl shadow-sm p-6 sm:p-8">
              
              {/* TAB 1: Mobile Cutoff */}
              {activeTab === "cutoff" && (
                <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
                  <div className="md:col-span-6 space-y-4">
                    <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#EE1122]">
                      Feature #1 · Mobile Title Cutoff Check
                    </span>
                    <h3 className="text-2xl sm:text-3xl font-bold text-[#111111]">
                      Stop losing your best hook behind "..."
                    </h3>
                    
                    <div className="space-y-2 text-sm text-[#5A5A5A] leading-relaxed">
                      <p>
                        <strong>What it is:</strong> Over 70% of viewers scroll on a phone. YouTube cuts titles off at ~50 characters with an ellipsis (...). If your main curiosity trigger is at character 60, viewers never see it.
                      </p>
                      <p>
                        <strong>How to use it:</strong> Paste your title in the box on the right. Watch the live counter. If it turns yellow, simply rearrange your words so the most exciting punchline is within the first 50 characters.
                      </p>
                      <p className="text-xs text-[#2F3437] font-semibold bg-[#FAF9F6] p-2.5 rounded-lg border border-[#E8E7E4]">
                        💡 <strong>How this eases your workload:</strong> You no longer have to upload unlisted test videos to YouTube just to check how the title looks on your phone.
                      </p>
                    </div>
                  </div>

                  {/* Interactive Live Title Playground */}
                  <div className="md:col-span-6 bg-[#FAF9F6] border border-[#E8E7E4] rounded-xl p-5 space-y-4">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-[#111111]">Try typing any title below:</span>
                      <span className={`font-mono font-bold px-2 py-0.5 rounded ${
                        isCutoff ? "bg-amber-100 text-amber-800" : "bg-emerald-100 text-emerald-800"
                      }`}>
                        {titleLength} / 50 Chars {isCutoff ? "(Truncated on phones)" : "(Mobile Safe)"}
                      </span>
                    </div>

                    <input
                      type="text"
                      value={testTitle}
                      onChange={(e) => setTestTitle(e.target.value)}
                      className="w-full text-sm font-medium px-3.5 py-2.5 rounded-lg border border-[#D0D0CD] bg-white focus:outline-none focus:ring-2 focus:ring-[#111111]"
                      placeholder="Type any video title..."
                    />

                    {/* Quick Presets */}
                    <div className="flex flex-wrap gap-1.5 items-center">
                      <span className="text-[11px] text-[#787774]">Try presets:</span>
                      <button
                        onClick={() => setTestTitle("Why 90% of Local AI Setups Fail in Production")}
                        className="text-[11px] bg-white hover:bg-[#F0EFEA] border border-[#E8E7E4] px-2 py-1 rounded text-[#2F3437] cursor-pointer"
                      >
                        Punchy (48 chars)
                      </button>
                      <button
                        onClick={() => setTestTitle("How I Built a Profitable SaaS in 30 Days Without Any Prior Coding Knowledge")}
                        className="text-[11px] bg-white hover:bg-[#F0EFEA] border border-[#E8E7E4] px-2 py-1 rounded text-[#2F3437] cursor-pointer"
                      >
                        Too Long (77 chars)
                      </button>
                    </div>

                    {/* Live Mobile Feed Card Simulation */}
                    <div className="mt-3 p-3.5 rounded-lg bg-white border border-[#E8E7E4] space-y-2">
                      <div className="flex items-center gap-1.5 text-[10px] font-mono text-[#787774] uppercase">
                        <Smartphone className="w-3.5 h-3.5" />
                        <span>Simulated Phone Feed Preview</span>
                      </div>
                      <p className="text-sm font-semibold text-[#111111] leading-snug">
                        {visibleMobileTitle}
                      </p>
                      {isCutoff && (
                        <div className="flex items-center gap-1.5 text-xs text-amber-700 bg-amber-50 p-2 rounded border border-amber-200">
                          <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                          <span>The end of your title gets hidden behind an ellipsis on mobile!</span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 2: Timestamp Safe Zones */}
              {activeTab === "timestamp" && (
                <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
                  <div className="md:col-span-6 space-y-4">
                    <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#EE1122]">
                      Feature #2 · YouTube UI Safe Zones
                    </span>
                    <h3 className="text-2xl sm:text-3xl font-bold text-[#111111]">
                      Don't let the YouTube time badge cover your face or text.
                    </h3>
                    
                    <div className="space-y-2 text-sm text-[#5A5A5A] leading-relaxed">
                      <p>
                        <strong>What it is:</strong> YouTube permanently renders a black duration badge (like <code>14:20</code>) in the bottom-right corner of every thumbnail.
                      </p>
                      <p>
                        <strong>How to use it:</strong> When designing in Photoshop, Canva, or Figma, check the bottom-right quadrant. Keep faces, reaction expressions, and text out of that 180×60px area.
                      </p>
                      <p className="text-xs text-[#2F3437] font-semibold bg-[#FAF9F6] p-2.5 rounded-lg border border-[#E8E7E4]">
                        💡 <strong>How this eases your workload:</strong> Never publish a thumbnail only to realize an hour later that YouTube's timestamp covers your punchline or subject's face.
                      </p>
                    </div>

                    <div className="space-y-2 text-xs text-[#2F3437] pt-2">
                      <div className="flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                        <span>Detects bottom-right timestamp badge collision</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                        <span>Flags top-right "Watch Later" button overlay</span>
                      </div>
                    </div>
                  </div>

                  {/* Visual Simulation of Safe Zone */}
                  <div className="md:col-span-6">
                    <div className="relative aspect-video rounded-xl bg-neutral-900 border border-neutral-700 overflow-hidden p-4 flex flex-col justify-between">
                      <div className="text-xs font-mono text-emerald-400 bg-neutral-900/80 px-2.5 py-1 rounded w-fit border border-emerald-500/30">
                        SAFE ZONE (Keep your subject &amp; text here)
                      </div>

                      <div className="text-center text-neutral-400 text-xs">
                        [Thumbnail Canvas · 1280 × 720]
                      </div>

                      {/* YouTube Duration Badge Simulation */}
                      <div className="self-end bg-black text-white text-xs font-semibold px-2 py-1 rounded shadow-md border border-neutral-700 flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full bg-red-600 animate-pulse" />
                        <span>14:25</span>
                        <span className="text-[10px] text-red-300 font-mono">(DANGER ZONE)</span>
                      </div>
                    </div>
                    <p className="mt-2 text-xs text-[#787774] text-center">
                      The bottom-right corner is permanently covered by YouTube on every device.
                    </p>
                  </div>
                </div>
              )}

              {/* TAB 3: Feed Contrast */}
              {activeTab === "darkmode" && (
                <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
                  <div className="md:col-span-6 space-y-4">
                    <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#EE1122]">
                      Feature #3 · Dark Mode Contrast Test
                    </span>
                    <h3 className="text-2xl sm:text-3xl font-bold text-[#111111]">
                      Make sure your thumbnail pops off the dark feed.
                    </h3>
                    
                    <div className="space-y-2 text-sm text-[#5A5A5A] leading-relaxed">
                      <p>
                        <strong>What it is:</strong> Over 70% of viewers scroll YouTube in Dark Mode (#0F0F0F). Dark thumbnails with black edges melt into the background and get skipped.
                      </p>
                      <p>
                        <strong>How to use it:</strong> Toggle between Dark Mode and Light Mode below. If your thumbnail edges blur into the dark background, add rim lighting, contrast, or a subtle border.
                      </p>
                      <p className="text-xs text-[#2F3437] font-semibold bg-[#FAF9F6] p-2.5 rounded-lg border border-[#E8E7E4]">
                        💡 <strong>How this eases your workload:</strong> You see your thumbnail exactly as viewers see it before publishing, stopping low CTR before it hurts your channel.
                      </p>
                    </div>

                    <div className="flex items-center gap-2 pt-1">
                      <span className="text-xs font-medium text-[#787774]">Toggle Feed Theme:</span>
                      <button
                        onClick={() => setFeedTheme("dark")}
                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer ${
                          feedTheme === "dark" ? "bg-black text-white" : "bg-neutral-100 text-neutral-700"
                        }`}
                      >
                        <Moon className="w-3.5 h-3.5" />
                        <span>Dark Mode</span>
                      </button>
                      <button
                        onClick={() => setFeedTheme("light")}
                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer ${
                          feedTheme === "light" ? "bg-neutral-800 text-white" : "bg-neutral-100 text-neutral-700"
                        }`}
                      >
                        <Sun className="w-3.5 h-3.5" />
                        <span>Light Mode</span>
                      </button>
                    </div>
                  </div>

                  {/* Feed Mockup */}
                  <div className="md:col-span-6">
                    <div className={`p-4 rounded-xl border transition-colors ${
                      feedTheme === "dark" ? "bg-[#0F0F0F] text-white border-neutral-800" : "bg-[#F9F9F9] text-[#0F0F0F] border-[#E8E7E4]"
                    }`}>
                      <div className="text-[11px] font-mono mb-2 opacity-70">
                        YouTube Feed Simulator ({feedTheme.toUpperCase()})
                      </div>
                      
                      <div className="space-y-3">
                        <div className="aspect-video rounded-lg bg-gradient-to-tr from-rose-600 to-amber-500 flex items-center justify-center p-4 text-center font-bold text-white shadow-sm relative overflow-hidden">
                          <span className="text-lg sm:text-xl drop-shadow-md">
                            HIGH-CONTRAST THUMBNAIL
                          </span>
                          <span className="absolute bottom-2 right-2 bg-black/80 text-white text-[10px] px-1.5 py-0.5 rounded">
                            08:12
                          </span>
                        </div>
                        <div>
                          <p className="font-semibold text-sm line-clamp-2">
                            Why 90% of Local AI Setups Fail in Production
                          </p>
                          <p className="text-xs opacity-60 mt-0.5">
                            Tech Breakthroughs • 420K views • 2 days ago
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 4: Synergy */}
              {activeTab === "synergy" && (
                <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
                  <div className="md:col-span-6 space-y-4">
                    <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#EE1122]">
                      Feature #4 · Title + Art Synergy
                    </span>
                    <h3 className="text-2xl sm:text-3xl font-bold text-[#111111]">
                      Two elements. One irresistible story.
                    </h3>
                    
                    <div className="space-y-2 text-sm text-[#5A5A5A] leading-relaxed">
                      <p>
                        <strong>What it is:</strong> Repeating the exact same words in your title and thumbnail wastes valuable curiosity space (e.g. Title: "How to Build a Bunker", Thumbnail text: "Build a Bunker").
                      </p>
                      <p>
                        <strong>How to use it:</strong> Give your title and thumbnail two different jobs: let the title ask the curiosity question, and let the thumbnail show the visual stakes or proof.
                      </p>
                      <p className="text-xs text-[#2F3437] font-semibold bg-[#FAF9F6] p-2.5 rounded-lg border border-[#E8E7E4]">
                        💡 <strong>How this eases your workload:</strong> Double your hook power instantly without having to redesign thumbnails from scratch.
                      </p>
                    </div>

                    <div className="p-3.5 rounded-xl bg-[#FAF9F6] border border-[#E8E7E4] space-y-1.5 text-xs text-[#2F3437]">
                      <div className="flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-emerald-500" />
                        <span><strong>Title's Job:</strong> Raise high curiosity or a contrarian hook</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-emerald-500" />
                        <span><strong>Thumbnail's Job:</strong> Deliver visual proof, emotion, or tension</span>
                      </div>
                    </div>
                  </div>

                  <div className="md:col-span-6 space-y-3">
                    <div className="p-4 rounded-xl border border-red-200 bg-red-50/60 space-y-1">
                      <span className="text-xs font-bold text-red-700 flex items-center gap-1.5">
                        <span>❌ The Common Mistake (Repetition)</span>
                      </span>
                      <p className="text-xs text-[#5A5A5A]">Title: "I Traveled to Japan for 7 Days"</p>
                      <p className="text-xs text-[#5A5A5A]">Thumbnail Text: "7 Days in Japan"</p>
                      <p className="text-[11px] text-red-600 italic">Verdict: Low curiosity. Wastes precious thumbnail real estate.</p>
                    </div>

                    <div className="p-4 rounded-xl border border-emerald-200 bg-emerald-50/60 space-y-1">
                      <span className="text-xs font-bold text-emerald-800 flex items-center gap-1.5">
                        <CheckCircle className="w-3.5 h-3.5 text-emerald-600" />
                        <span>✅ High-Performing Synergy</span>
                      </span>
                      <p className="text-xs text-[#111111] font-semibold">Title: "Why Nobody Lives in Japan's Secret City"</p>
                      <p className="text-xs text-[#111111]">Thumbnail: Drone shot of empty skyscraper with "ABANDONED?" tag</p>
                      <p className="text-[11px] text-emerald-700 font-medium">Verdict: Title builds the mystery, thumbnail proves the reality.</p>
                    </div>
                  </div>
                </div>
              )}

            </div>

            {/* DIRECT CTA TO DASHBOARD (FREE AUDIT) */}
            <div className="mt-8 p-6 rounded-2xl bg-[#FAF9F6] border border-[#E8E7E4] flex flex-col sm:flex-row items-center justify-between gap-4 text-left">
              <div>
                <h4 className="text-base font-bold text-[#111111]">
                  Want to audit unlimited videos?
                </h4>
                <p className="text-xs sm:text-sm text-[#5A5A5A] mt-0.5">
                  Skip the signup form. Test your title &amp; thumbnail directly in the dashboard.
                </p>
              </div>

              <Link
                href="/dashboard/analyze"
                className="px-6 py-3 rounded-xl bg-[#111111] hover:bg-[#262626] text-white text-xs sm:text-sm font-semibold transition-all shrink-0 flex items-center gap-2 group shadow-sm"
              >
                <span>Skip to Dashboard (Free)</span>
                <ArrowRight className="w-4 h-4 text-neutral-400 group-hover:translate-x-0.5 transition-transform" />
              </Link>
            </div>

          </div>

        </div>
      </section>

      {/* ==================================================================== */}
      {/* 3. PROVEN OUTLIERS (Real Formats that 5x'd Views)                    */}
      {/* ==================================================================== */}
      <section className="py-20 border-b border-[#E8E7E4] bg-[#FAF9F6]" id="outliers">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
            <div>
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-[#F1F1EF] text-xs font-mono font-medium text-[#4D4D4D] mb-2">
                <Flame className="w-3.5 h-3.5 text-amber-600" />
                <span>OUTLIER DETECTION</span>
              </div>
              <h2 className="text-2xl sm:text-4xl font-black text-[#111111]">
                Videos that beat channel averages by 5x to 10x.
              </h2>
              <p className="mt-2 text-sm text-[#5A5A5A] max-w-xl">
                Raw view counts lie. A 500K view video on a 10M subscriber channel is an underperformer. But on an 80K subscriber channel, it's a 7x breakout. Here are recent proven outliers:
              </p>
            </div>

            <Link
              href="/dashboard/discover"
              className="text-xs sm:text-sm font-semibold text-[#111111] hover:underline flex items-center gap-1 shrink-0"
            >
              <span>Explore Outlier Database</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {/* Outlier Rows */}
          <div className="rounded-2xl border border-[#E8E7E4] bg-white shadow-sm divide-y divide-[#EFEFEF] overflow-hidden">
            {[
              {
                id: "o1",
                title: "I Replaced My Entire Engineering Team With 4 Local AI Models",
                ratio: "7.4x",
                views: "642K views",
                baseline: "Channel average: 86K",
                why: "Extreme contrast between massive traditional team vs. solo local AI."
              },
              {
                id: "o2",
                title: "The Silent Death of Open Source Software (2026)",
                ratio: "5.2x",
                views: "410K views",
                baseline: "Channel average: 78K",
                why: "Contrarian warning that threatens the viewer's current worldview."
              },
              {
                id: "o3",
                title: "Stop Running Local LLMs Like This (Production Mistake)",
                ratio: "4.8x",
                views: "385K views",
                baseline: "Channel average: 80K",
                why: "Direct urgency command that triggers fear of making a costly mistake."
              }
            ].map((row) => (
              <div key={row.id} className="p-4 sm:p-5 hover:bg-[#FAF9F6] transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-bold font-mono">
                      {row.ratio} Outlier Multiplier
                    </span>
                    <span className="text-xs text-[#787774]">
                      {row.views} • {row.baseline}
                    </span>
                  </div>
                  <h4 className="font-bold text-sm sm:text-base text-[#111111]">
                    "{row.title}"
                  </h4>
                  <p className="text-xs text-[#5A5A5A]">
                    <strong>Why it worked:</strong> {row.why}
                  </p>
                </div>

                <button
                  onClick={() => handleCopy(row.title, row.id)}
                  className="self-start sm:self-center px-3 py-1.5 rounded-lg bg-[#FAF9F6] hover:bg-[#111111] hover:text-white border border-[#E8E7E4] text-xs font-mono transition-colors shrink-0 cursor-pointer flex items-center gap-1.5"
                >
                  {copiedId === row.id ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedId === row.id ? "Copied" : "Copy Title"}</span>
                </button>
              </div>
            ))}
          </div>

        </div>
      </section>

    </div>
  )
}
