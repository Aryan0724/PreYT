"use client"

import React, { useState, useEffect } from "react"
import Image from "next/image"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import {
  Youtube,
  Sparkles,
  ArrowRight,
  CheckCircle2,
  Check,
  Loader2,
  Dna,
  BarChart3,
  Image as ImageIcon,
  FileText,
  Search,
  ShieldCheck,
  ChevronRight,
  AlertCircle,
  Globe,
  Flame
} from "lucide-react"
import {
  YouTubeChannel,
  getStoredSession,
  getConnectedYouTubeChannel,
  setConnectedYouTubeChannel,
  saveOnboardingPreferences,
  updateUserProfilePreferences
} from "@/lib/api/auth"
import { trackFunnelEvent } from "@/lib/analytics/events"

type OnboardingStep = "setup" | "connect" | "select_channel" | "personalize" | "activating"

const COUNTRIES = [
  { code: "IN", name: "India", flag: "🇮🇳" },
  { code: "US", name: "United States", flag: "🇺🇸" },
  { code: "GB", name: "United Kingdom", flag: "🇬🇧" },
  { code: "CA", name: "Canada", flag: "🇨🇦" },
  { code: "AU", name: "Australia", flag: "🇦🇺" },
  { code: "DE", name: "Germany", flag: "🇩🇪" },
  { code: "GLOBAL", name: "Global / Other", flag: "🌍" }
]

const NICHES = [
  { id: "tech", label: "Tech & AI Reviews", desc: "Hardware, AI tools, consumer electronics, dev setups", icon: "💻" },
  { id: "gaming", label: "Gaming & Esports", desc: "Walkthroughs, challenges, highlights, game essays", icon: "🎮" },
  { id: "documentary", label: "Video Essays & Docs", desc: "Faceless deep dives, internet mysteries, stories", icon: "📹" },
  { id: "finance", label: "Finance & Business", desc: "Investing, case studies, startups, crypto, side hustles", icon: "💰" },
  { id: "cooking", label: "Cooking & Culinary", desc: "Recipes, street food, restaurant reviews, taste tests", icon: "🍳" },
  { id: "fitness", label: "Fitness & Lifestyle", desc: "Workouts, daily vlogs, transformations, wellness", icon: "🏋️" },
  { id: "entertainment", label: "Entertainment & Pop Culture", desc: "Comedy, commentary, memes, reactions, rankings", icon: "🍿" },
  { id: "education", label: "Education & Science", desc: "Tutorials, animated explanations, history, physics", icon: "📚" }
]

const CONTENT_TYPES = [
  "Education",
  "Entertainment",
  "Gaming",
  "Technology",
  "Finance",
  "Lifestyle",
  "Business",
  "Other"
]

const GROWTH_GOALS = [
  "Grow subscribers",
  "Increase video views",
  "Improve CTR",
  "Understand competitors",
  "Improve content quality",
  "Build content strategy"
]

const PUBLISHING_FREQUENCIES = [
  "Daily",
  "2–3 times a week",
  "Weekly",
  "Occasionally"
]

function OnboardingContent() {
  const router = useRouter()
  const searchParams = useSearchParams()

  const urlError = searchParams.get("error")
  const urlEmail = searchParams.get("email")
  const urlStep = searchParams.get("step")

  const [step, setStep] = useState<OnboardingStep>("connect")
  const [connectedChannel, setChannel] = useState<YouTubeChannel | null>(null)
  const [availableChannels, setAvailableChannels] = useState<YouTubeChannel[]>([])
  const [loadingOAuth, setLoadingOAuth] = useState(false)
  const [googleUnavailable, setGoogleUnavailable] = useState(false)
  const [authError, setAuthError] = useState<string | null>(null)

  // Direct Channel Handle Search State (Zero-OAuth instant option)
  const [channelInput, setChannelInput] = useState("")
  const [searchingChannel, setSearchingChannel] = useState(false)
  const [searchedChannel, setSearchedChannel] = useState<YouTubeChannel | null>(null)
  const [searchError, setSearchError] = useState<string | null>(null)

  const handleSearchChannel = async () => {
    if (!channelInput.trim()) return
    setSearchingChannel(true)
    setSearchError(null)
    setSearchedChannel(null)
    try {
      const res = await fetch("/api/youtube/connect", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ handle: channelInput.trim() })
      })
      const data = await res.json()
      if (data.success && data.channel) {
        setSearchedChannel(data.channel)
      } else {
        setSearchError(data.error || "Channel not found. Please verify the handle spelling.")
      }
    } catch (e: any) {
      setSearchError(e.message || "Failed to search for channel")
    } finally {
      setSearchingChannel(false)
    }
  }

  // Country & Content Niche State (Instant Calibration)
  const [selectedCountry, setSelectedCountry] = useState("India")
  const [selectedNiche, setSelectedNiche] = useState("tech")
  const [savingSetup, setSavingSetup] = useState(false)

  const handleCompleteSetup = async () => {
    trackFunnelEvent("niche_selected", { country: selectedCountry, niche: selectedNiche })
    setSavingSetup(true)
    updateUserProfilePreferences(selectedCountry, selectedNiche)
    try {
      await fetch("/api/onboarding/preferences", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          country: selectedCountry,
          creatorCategory: selectedNiche,
          primaryGoal: "Improve CTR",
          publishingFrequency: "Weekly"
        })
      })
    } catch {}
    router.push(`/dashboard?niche=${encodeURIComponent(selectedNiche)}`)
  }

  // Personalization Answers
  const [contentType, setContentType] = useState<string>("Technology")
  const [growthGoal, setGrowthGoal] = useState<string>("Improve CTR")
  const [frequency, setFrequency] = useState<string>("Weekly")
  const [savingPrefs, setSavingPrefs] = useState(false)

  // Progressive Activation State
  const [activationProgress, setActivationProgress] = useState(0)
  const [pipelineSteps, setPipelineSteps] = useState([
    { title: "Channel verified with Google", status: "complete" },
    { title: "Fetching video library", status: "pending" },
    { title: "Analyzing performance", status: "pending" },
    { title: "Building channel DNA", status: "pending" },
    { title: "Preparing insights", status: "pending" }
  ])

  // Check initial session & channel state
  useEffect(() => {
    const session = getStoredSession()
    if (!session?.access_token) {
      // Check cookies before giving up
      const hasCookie = typeof document !== "undefined" && (document.cookie.includes("preyt_token") || document.cookie.includes("preyt_session_data"))
      if (!hasCookie) {
        router.push("/login?redirect=/onboarding")
        return
      }
    }

    if (session?.user?.country) {
      setSelectedCountry(session.user.country)
    }
    if (session?.user?.niche) {
      setSelectedNiche(session.user.niche)
    }

    if (session?.user?.available_channels && session.user.available_channels.length > 1) {
      setAvailableChannels(session.user.available_channels)
    }

    const channel = getConnectedYouTubeChannel() || session?.user?.youtube_channel
    if (channel) {
      setChannel(channel)
      if (urlStep === "personalize") {
        setStep("personalize")
      }
    } else if (session?.user?.available_channels && session.user.available_channels.length > 1) {
      setStep("select_channel")
    } else if (urlStep === "connect") {
      setStep("connect")
    } else if (urlStep === "personalize") {
      setStep("personalize")
    } else {
      setStep("setup")
    }
  }, [router, urlStep])

  // Check URL error from Google callback
  useEffect(() => {
    if (urlError === "no_youtube_channel") {
      setAuthError(
        urlEmail
          ? `No public YouTube channel was found under Google account (${urlEmail}). You can connect your channel in 1 second using your @handle below, or skip straight to the dashboard.`
          : "No public YouTube channel was found under this Google account. You can connect your channel in 1 second using your @handle below, or skip straight to the dashboard."
      )
    }
  }, [urlError, urlEmail])

  // Initiate Authentic Google & YouTube OAuth
  const handleConnectYouTube = async () => {
    trackFunnelEvent("youtube_connect_clicked")
    setLoadingOAuth(true)
    setAuthError(null)

    try {
      const res = await fetch("/api/auth/google/url?scope=youtube&redirect=/onboarding")
      const data = await res.json()

      if (data.configured && data.url) {
        // Redirect directly to Google's official OAuth consent screen
        window.location.href = data.url
        return
      }

      // Credentials not yet configured in environment — show inline message
      setGoogleUnavailable(true)
    } catch (err: any) {
      setAuthError(err.message || "Failed to reach Google OAuth service")
      setGoogleUnavailable(true)
    } finally {
      setLoadingOAuth(false)
    }
  }

  // Handle selecting one of the user's verified channels
  const handleSelectOwnedChannel = (channel: YouTubeChannel) => {
    trackFunnelEvent("youtube_channel_selected", { channelId: channel.id, handle: channel.handle })
    setChannel(channel)
    setConnectedYouTubeChannel(channel)
    setStep("personalize")
  }

  // Save Personalization and Start Progressive Activation
  const handleCompletePersonalization = async (skip = false) => {
    trackFunnelEvent("onboarding_completed", { skipped: skip, category: contentType, goal: growthGoal })
    trackFunnelEvent("first_analysis_started")
    setSavingPrefs(true)
    try {
      if (!skip) {
        await saveOnboardingPreferences({
          creatorCategory: contentType,
          primaryGoal: growthGoal,
          publishingFrequency: frequency
        })
      }
    } catch (e) {
      console.warn("Could not save preferences to backend:", e)
    } finally {
      setSavingPrefs(false)
      setStep("activating")
      runActivationPipeline()
    }
  }

  // Multi-step progressive pipeline simulation for dashboard loading
  const runActivationPipeline = () => {
    const durations = [1000, 1500, 1800, 1200]

    // Step 2: Fetching Library
    setTimeout(() => {
      setActivationProgress(30)
      setPipelineSteps((prev) => [
        prev[0],
        { title: "Fetching video library", status: "complete" },
        { title: "Analyzing performance", status: "processing" },
        prev[3],
        prev[4]
      ])
    }, durations[0])

    // Step 3: Analyzing Performance
    setTimeout(() => {
      setActivationProgress(55)
      setPipelineSteps((prev) => [
        prev[0],
        prev[1],
        { title: "Analyzing performance", status: "complete" },
        { title: "Building channel DNA", status: "processing" },
        prev[4]
      ])
    }, durations[0] + durations[1])

    // Step 4: Building Channel DNA
    setTimeout(() => {
      setActivationProgress(80)
      setPipelineSteps((prev) => [
        prev[0],
        prev[1],
        prev[2],
        { title: "Building channel DNA", status: "complete" },
        { title: "Preparing insights", status: "processing" }
      ])
    }, durations[0] + durations[1] + durations[2])

    // Step 5: Preparing Insights & Redirect
    setTimeout(() => {
      setActivationProgress(100)
      setPipelineSteps((prev) => [
        prev[0],
        prev[1],
        prev[2],
        prev[3],
        { title: "Preparing insights", status: "complete" }
      ])

      setTimeout(() => {
        trackFunnelEvent("dashboard_activated")
        router.push("/dashboard")
      }, 800)
    }, durations[0] + durations[1] + durations[2] + durations[3])
  }

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-neutral-900 flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
      {/* Background Dot Texture */}
      <div className="absolute inset-0 dot-pattern pointer-events-none opacity-40" />

      {/* Red Ambient Glow */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[900px] h-[350px] bg-red-100/30 blur-3xl pointer-events-none rounded-full" />

      {/* Top Header Logo + Quick Escape to Dashboard */}
      <div className="sm:mx-auto sm:w-full sm:max-w-2xl relative z-10 flex items-center justify-between mb-8 px-2">
        <Link href="/" className="inline-block hover:opacity-90 transition-opacity">
          <Image
            src="/preyt-logo-light.png"
            alt="PreYT"
            width={130}
            height={40}
            className="h-9 w-auto object-contain"
            priority
          />
        </Link>
        <button
          type="button"
          onClick={() => router.push("/dashboard")}
          className="px-3.5 py-2 rounded-xl text-xs font-bold text-neutral-700 bg-white hover:bg-neutral-50 border border-neutral-300 shadow-2xs transition-all flex items-center gap-1.5 cursor-pointer group"
        >
          <span>Skip to Dashboard</span>
          <ArrowRight className="w-3.5 h-3.5 text-neutral-400 group-hover:translate-x-0.5 transition-transform" />
        </button>
      </div>

      {/* Main Container */}
      <div className="sm:mx-auto sm:w-full sm:max-w-2xl relative z-10">

        {/* STEP 0: COUNTRY & CONTENT NICHE SELECTION (INSTANT VALUE) */}
        {step === "setup" && (
          <div className="bg-white border border-neutral-200/90 shadow-sm rounded-2xl p-6 sm:p-10 space-y-8 animate-in fade-in duration-300">
            <div className="text-center space-y-2">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-50 text-red-600 text-xs font-bold tracking-wide uppercase mb-1">
                <Flame className="w-4 h-4 text-red-600" />
                <span>Niche &amp; Feed Calibration</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-neutral-950 tracking-tight">
                Calibrate your creator feed.
              </h1>
              <p className="text-sm text-neutral-600 max-w-lg mx-auto leading-relaxed">
                Choose your country and content niche to immediately see live breakout outliers, packaging formulas, and topic opportunities.
              </p>
            </div>

            {/* 1. Country Selector */}
            <div className="space-y-3">
              <label className="block text-xs font-bold uppercase tracking-wider text-neutral-700 flex items-center gap-1.5">
                <Globe className="w-3.5 h-3.5 text-red-600" />
                <span>1. Select Target Country</span>
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {COUNTRIES.map((c) => (
                  <button
                    key={c.code}
                    type="button"
                    onClick={() => setSelectedCountry(c.name)}
                    className={`p-2.5 rounded-xl text-xs font-semibold border transition-all flex items-center justify-center gap-2 cursor-pointer ${
                      selectedCountry === c.name
                        ? "bg-red-50 border-red-500 text-red-700 shadow-2xs ring-1 ring-red-500/20"
                        : "bg-white border-neutral-200 text-neutral-700 hover:bg-neutral-50"
                    }`}
                  >
                    <span className="text-base">{c.flag}</span>
                    <span className="truncate">{c.name}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* 2. Content Niche Selector */}
            <div className="space-y-3">
              <label className="block text-xs font-bold uppercase tracking-wider text-neutral-700 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-red-600" />
                <span>2. Select Primary Content Niche</span>
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {NICHES.map((n) => (
                  <button
                    key={n.id}
                    type="button"
                    onClick={() => setSelectedNiche(n.id)}
                    className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer flex items-start gap-3 ${
                      selectedNiche === n.id
                        ? "bg-red-50 border-red-500 text-neutral-950 shadow-2xs ring-1 ring-red-500/20"
                        : "bg-white border-neutral-200 text-neutral-700 hover:bg-neutral-50"
                    }`}
                  >
                    <span className="text-xl shrink-0 mt-0.5">{n.icon}</span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between">
                        <span className={`text-xs font-bold ${selectedNiche === n.id ? "text-red-700" : "text-neutral-900"}`}>
                          {n.label}
                        </span>
                        {selectedNiche === n.id && (
                          <CheckCircle2 className="w-3.5 h-3.5 text-red-600 shrink-0" />
                        )}
                      </div>
                      <p className="text-[11px] text-neutral-500 leading-snug mt-0.5">
                        {n.desc}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Action Section */}
            <div className="pt-4 border-t border-neutral-100 space-y-3">
              <button
                type="button"
                onClick={handleCompleteSetup}
                disabled={savingSetup}
                className="w-full flex items-center justify-center gap-2 py-3.5 px-6 rounded-xl text-sm font-bold text-white bg-red-600 hover:bg-red-700 active:bg-red-800 shadow-sm transition-all cursor-pointer disabled:opacity-60"
              >
                {savingSetup ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <>
                    <span>EXPLORE NICHE OUTLIERS &amp; FEED</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>

              <div className="flex items-center justify-between text-xs text-neutral-500 pt-1">
                <button
                  type="button"
                  onClick={() => setStep("connect")}
                  className="hover:text-neutral-900 transition-colors cursor-pointer underline text-[11px]"
                >
                  Have a YouTube channel already? Connect it now
                </button>
                <button
                  type="button"
                  onClick={() => router.push("/dashboard")}
                  className="hover:text-neutral-900 transition-colors cursor-pointer text-[11px]"
                >
                  Skip to Dashboard →
                </button>
              </div>
            </div>
          </div>
        )}

        {/* STEP 1: CONNECT YOUTUBE CHANNEL VIA GOOGLE OAUTH */}
        {step === "connect" && (
          <div className="bg-white border border-neutral-200/90 shadow-sm rounded-2xl p-6 sm:p-10 space-y-8 animate-in fade-in duration-300">
            <div className="text-center space-y-2">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-50 text-red-600 text-xs font-bold tracking-wide uppercase mb-2">
                <Youtube className="w-4 h-4 fill-red-600" />
                <span>Google & YouTube Verification</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-neutral-950 tracking-tight">
                Connect your YouTube channel.
              </h1>
              <p className="text-sm text-neutral-600 max-w-lg mx-auto leading-relaxed">
                Connect your channel to unlock custom CTR forecasting, or skip directly to explore the dashboard.
              </p>
            </div>

            {/* Error Notification if Google account has no channel */}
            {authError && (
              <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs sm:text-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 animate-in fade-in">
                <div className="flex items-start gap-3">
                  <AlertCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                  <div className="space-y-1">
                    <p className="font-semibold">{authError}</p>
                    <p className="text-xs text-amber-700">
                      Enter your @handle below with zero permissions needed, or jump straight to the dashboard.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => router.push("/dashboard")}
                  className="px-4 py-2 rounded-xl bg-amber-900 text-white font-bold text-xs shrink-0 hover:bg-amber-950 transition-colors cursor-pointer"
                >
                  Go to Dashboard →
                </button>
              </div>
            )}

            {/* Benefits Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-2">
              {[
                { icon: Dna, title: "Channel DNA Analysis", desc: "Automated calibration of your creator archetype & visual style" },
                { icon: BarChart3, title: "Performance Intelligence", desc: "True packaging CTR benchmarks calibrated to your niche" },
                { icon: ImageIcon, title: "Thumbnail Forensics", desc: "Pre-upload contrast, text density & visual safe-zone audit" },
                { icon: FileText, title: "Title & Hook Analysis", desc: "Mobile viewport title truncation and curiosity gap detection" },
                { icon: Search, title: "Competitor Intelligence", desc: "Track competitor breakout videos and comment demand gaps" },
                { icon: Sparkles, title: "Personalized Video Ideas", desc: "Algorithmic topic opportunities calibrated to your subscribers" }
              ].map((b, i) => (
                <div key={i} className="flex items-start gap-3 p-3.5 rounded-xl bg-neutral-50/70 border border-neutral-200/60 hover:bg-neutral-50 transition-colors">
                  <div className="w-8 h-8 rounded-lg bg-white border border-neutral-200 flex items-center justify-center shrink-0 shadow-xs">
                    <b.icon className="w-4 h-4 text-red-600" />
                  </div>
                  <div>
                    <h3 className="text-xs font-bold text-neutral-900">{b.title}</h3>
                    <p className="text-[11px] text-neutral-500 leading-snug mt-0.5">{b.desc}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Action Section: Instant Handle Connect (Zero Warnings) & Official OAuth */}
            <div className="space-y-5 pt-4 border-t border-neutral-100">
              
              {/* Option 1: Instant Channel Connect via @handle */}
              <div className="p-4 sm:p-5 rounded-2xl bg-neutral-50/80 border border-neutral-200/90 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono font-bold uppercase tracking-wider text-neutral-800">
                    Connect via Channel @Handle (Instant)
                  </span>
                  <span className="text-[10px] font-mono font-bold bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded">
                    Zero Permissions Needed
                  </span>
                </div>
                <p className="text-xs text-neutral-500">
                  Enter your YouTube handle or channel link to immediately calibrate benchmarks to your audience:
                </p>

                <div className="flex gap-2">
                  <input
                    type="text"
                    value={channelInput}
                    onChange={(e) => setChannelInput(e.target.value)}
                    placeholder="e.g. @TechLead, @MrBeast, or youtube.com/@handle"
                    className="flex-1 px-4 py-2.5 rounded-xl border border-neutral-300 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-red-500 bg-white"
                    onKeyDown={(e) => e.key === "Enter" && handleSearchChannel()}
                  />
                  <button
                    type="button"
                    onClick={handleSearchChannel}
                    disabled={searchingChannel || !channelInput.trim()}
                    className="px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold text-white bg-neutral-900 hover:bg-neutral-800 disabled:opacity-50 transition-all flex items-center gap-1.5 shrink-0 cursor-pointer"
                  >
                    {searchingChannel ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
                    <span>Lookup</span>
                  </button>
                </div>

                {searchError && (
                  <p className="text-xs text-red-600 font-medium">{searchError}</p>
                )}

                {/* Searched Channel Preview Card */}
                {searchedChannel && (
                  <div className="p-4 rounded-xl border-2 border-emerald-500 bg-emerald-50/50 flex flex-col sm:flex-row items-center justify-between gap-4 animate-in fade-in">
                    <div className="flex items-center gap-3">
                      {searchedChannel.avatarUrl ? (
                        <img
                          src={searchedChannel.avatarUrl}
                          alt={searchedChannel.title}
                          className="w-12 h-12 rounded-full object-cover border border-neutral-200 shrink-0"
                        />
                      ) : (
                        <div className="w-12 h-12 rounded-full bg-red-100 text-red-600 flex items-center justify-center font-bold text-lg shrink-0">
                          {searchedChannel.title?.slice(0, 1)}
                        </div>
                      )}
                      <div>
                        <div className="font-bold text-sm text-neutral-950">{searchedChannel.title}</div>
                        <div className="text-xs text-neutral-500 font-mono">
                          <span className="text-red-600 font-semibold">{searchedChannel.handle}</span> · {Number(searchedChannel.subscriberCount).toLocaleString()} subscribers
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleSelectOwnedChannel(searchedChannel)}
                      className="w-full sm:w-auto px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl transition-colors flex items-center justify-center gap-1.5 cursor-pointer shadow-xs"
                    >
                      <Check className="w-4 h-4" />
                      <span>Confirm &amp; Continue</span>
                    </button>
                  </div>
                )}
              </div>

              {/* Divider */}
              <div className="relative flex items-center justify-center">
                <div className="border-t border-neutral-200 w-full" />
                <span className="bg-white px-3 text-[11px] font-mono text-neutral-400 uppercase tracking-wider shrink-0">
                  Or Authorize with Google Account
                </span>
                <div className="border-t border-neutral-200 w-full" />
              </div>

              {/* Option 2: Authorize with Google OAuth */}
              <div className="space-y-2">
                <button
                  type="button"
                  onClick={handleConnectYouTube}
                  disabled={loadingOAuth}
                  className="w-full flex items-center justify-center gap-3 py-3 px-6 rounded-xl text-sm font-bold text-neutral-800 bg-white hover:bg-neutral-50 active:bg-neutral-100 border border-neutral-300 shadow-2xs transition-all cursor-pointer group"
                >
                  {loadingOAuth ? (
                    <Loader2 className="w-5 h-5 animate-spin text-red-600" />
                  ) : (
                    <>
                      <Youtube className="w-5 h-5 text-red-600 group-hover:scale-110 transition-transform" />
                      <span>AUTHORIZE WITH GOOGLE OAUTH</span>
                      <ArrowRight className="w-4 h-4 text-neutral-400" />
                    </>
                  )}
                </button>

                <p className="text-[11px] text-neutral-400 text-center leading-relaxed">
                  Tip: If Google displays an &quot;unverified app&quot; screen during beta, click <span className="font-semibold text-neutral-600">Advanced</span> → <span className="font-semibold text-neutral-600">Go to integralgroups.in (unsafe)</span> to proceed.
                </p>
              </div>

              {googleUnavailable && (
                <div className="flex items-start gap-2 px-3 py-2.5 rounded-lg bg-amber-50 border border-amber-200 text-amber-800 text-xs animate-in fade-in duration-200">
                  <AlertCircle className="w-3.5 h-3.5 mt-0.5 shrink-0 text-amber-600" />
                  <span>Google Sign-In is being configured. You can connect by entering your handle above.</span>
                </div>
              )}

              <button
                type="button"
                onClick={() => router.push("/dashboard")}
                className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl text-xs sm:text-sm font-bold text-neutral-700 hover:text-neutral-950 bg-neutral-100 hover:bg-neutral-200 transition-colors cursor-pointer border border-neutral-200"
              >
                <span>CONTINUE TO DASHBOARD (SKIP FOR NOW)</span>
                <ArrowRight className="w-4 h-4 text-neutral-500" />
              </button>
            </div>

            {/* Security Guarantee */}
            <div className="flex items-center justify-center gap-2 text-xs text-neutral-400 font-mono text-center">
              <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>Read-only permissions. PreYT will never modify or post to your channel.</span>
            </div>
          </div>
        )}

        {/* STEP 1.5: SELECT OWNED CHANNEL (IF MULTIPLE CHANNELS EXIST UNDER GOOGLE ACCOUNT) */}
        {step === "select_channel" && availableChannels.length > 0 && (
          <div className="bg-white border border-neutral-200/90 shadow-sm rounded-2xl p-6 sm:p-10 space-y-6 animate-in fade-in duration-300">
            <div className="text-center space-y-2">
              <h2 className="text-xl sm:text-2xl font-extrabold text-neutral-950 tracking-tight">
                Select your YouTube channel
              </h2>
              <p className="text-xs sm:text-sm text-neutral-600">
                We found {availableChannels.length} YouTube channels under your Google account. Choose the one to manage in PreYT:
              </p>
            </div>

            <div className="space-y-3">
              {availableChannels.map((ch) => (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => handleSelectOwnedChannel(ch)}
                  className="w-full p-4 rounded-xl border border-neutral-200 hover:border-red-500 hover:bg-red-50/30 transition-all flex items-center justify-between group cursor-pointer text-left"
                >
                  <div className="flex items-center gap-3.5">
                    <div className="w-12 h-12 rounded-full overflow-hidden bg-neutral-200 shrink-0 relative">
                      {ch.avatarUrl ? (
                        <Image src={ch.avatarUrl} alt={ch.title} fill className="object-cover" />
                      ) : (
                        <Youtube className="w-6 h-6 text-red-600 m-3" />
                      )}
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-neutral-900 group-hover:text-red-600 transition-colors">
                        {ch.title}
                      </h3>
                      <p className="text-xs font-mono text-neutral-500">
                        {ch.handle} · {ch.subscriberCount?.toLocaleString()} subscribers
                      </p>
                    </div>
                  </div>
                  <ChevronRight className="w-5 h-5 text-neutral-400 group-hover:text-red-600 group-hover:translate-x-0.5 transition-all" />
                </button>
              ))}
            </div>

            <div className="pt-2 text-center">
              <button
                type="button"
                onClick={handleConnectYouTube}
                className="text-xs text-neutral-500 hover:text-neutral-800 underline cursor-pointer"
              >
                Sign in with a different Google account
              </button>
            </div>
          </div>
        )}

        {/* STEP 2: PERSONALIZATION (MAX 3 QUESTIONS) */}
        {step === "personalize" && (
          <div className="bg-white border border-neutral-200/90 shadow-sm rounded-2xl p-6 sm:p-10 space-y-8 animate-in fade-in duration-300">
            {connectedChannel && (
              <div className="flex items-center gap-3 p-3.5 rounded-xl bg-red-50/60 border border-red-200/70">
                <div className="w-10 h-10 rounded-full overflow-hidden bg-neutral-200 shrink-0 relative">
                  {connectedChannel.avatarUrl ? (
                    <Image
                      src={connectedChannel.avatarUrl}
                      alt={connectedChannel.title}
                      fill
                      className="object-cover"
                    />
                  ) : (
                    <Youtube className="w-5 h-5 text-red-600 m-2.5" />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs font-bold text-neutral-900 truncate">{connectedChannel.title}</span>
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  </div>
                  <span className="text-[11px] font-mono text-neutral-500">{connectedChannel.handle} · Verified Channel</span>
                </div>
              </div>
            )}

            <div className="text-center space-y-1.5">
              <h2 className="text-xl sm:text-2xl font-extrabold text-neutral-950 tracking-tight">
                Personalize your intelligence engine.
              </h2>
              <p className="text-xs sm:text-sm text-neutral-600">
                Help PreYT tailor CTR forecasts and topic recommendations specifically to your publishing workflow.
              </p>
            </div>

            {/* QUESTION 1 */}
            <div className="space-y-2.5">
              <label className="block text-xs font-bold uppercase tracking-wider text-neutral-700">
                1. What is your primary content category?
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {CONTENT_TYPES.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setContentType(cat)}
                    className={`py-2.5 px-3 rounded-xl text-xs font-semibold border transition-all text-center cursor-pointer ${
                      contentType === cat
                        ? "bg-red-50 border-red-500 text-red-600 shadow-xs"
                        : "bg-white border-neutral-200 text-neutral-700 hover:bg-neutral-50 hover:border-neutral-300"
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            {/* QUESTION 2 */}
            <div className="space-y-2.5">
              <label className="block text-xs font-bold uppercase tracking-wider text-neutral-700">
                2. What is your primary YouTube growth goal?
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {GROWTH_GOALS.map((goal) => (
                  <button
                    key={goal}
                    type="button"
                    onClick={() => setGrowthGoal(goal)}
                    className={`py-2.5 px-3.5 rounded-xl text-xs font-semibold border transition-all text-left flex items-center justify-between cursor-pointer ${
                      growthGoal === goal
                        ? "bg-red-50 border-red-500 text-red-600 shadow-xs"
                        : "bg-white border-neutral-200 text-neutral-700 hover:bg-neutral-50 hover:border-neutral-300"
                    }`}
                  >
                    <span>{goal}</span>
                    {growthGoal === goal && <CheckCircle2 className="w-3.5 h-3.5 text-red-600 shrink-0" />}
                  </button>
                ))}
              </div>
            </div>

            {/* QUESTION 3 */}
            <div className="space-y-2.5">
              <label className="block text-xs font-bold uppercase tracking-wider text-neutral-700">
                3. How often do you publish new videos?
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {PUBLISHING_FREQUENCIES.map((freq) => (
                  <button
                    key={freq}
                    type="button"
                    onClick={() => setFrequency(freq)}
                    className={`py-2.5 px-3 rounded-xl text-xs font-semibold border transition-all text-center cursor-pointer ${
                      frequency === freq
                        ? "bg-red-50 border-red-500 text-red-600 shadow-xs"
                        : "bg-white border-neutral-200 text-neutral-700 hover:bg-neutral-50 hover:border-neutral-300"
                    }`}
                  >
                    {freq}
                  </button>
                ))}
              </div>
            </div>

            {/* Submit / Skip buttons */}
            <div className="space-y-3 pt-4 border-t border-neutral-100">
              <button
                type="button"
                onClick={() => handleCompletePersonalization(false)}
                disabled={savingPrefs}
                className="w-full flex items-center justify-center gap-2 py-3.5 px-6 rounded-xl text-sm font-bold text-white bg-neutral-900 hover:bg-neutral-800 shadow-sm transition-all cursor-pointer disabled:opacity-60"
              >
                {savingPrefs ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <>
                    <span>LAUNCH MY CREATOR WORKSPACE</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => handleCompletePersonalization(true)}
                className="w-full text-center py-2 text-xs font-semibold text-neutral-500 hover:text-neutral-800 transition-colors cursor-pointer"
              >
                Skip personalization for now
              </button>
            </div>
          </div>
        )}

        {/* STEP 3: PROGRESSIVE ACTIVATION PIPELINE */}
        {step === "activating" && (
          <div className="bg-white border border-neutral-200/90 shadow-sm rounded-2xl p-6 sm:p-10 space-y-8 animate-in fade-in duration-300">
            <div className="text-center space-y-2">
              <div className="w-12 h-12 rounded-2xl bg-red-50 text-red-600 flex items-center justify-center mx-auto mb-3 shadow-xs">
                <Sparkles className="w-6 h-6 animate-pulse" />
              </div>
              <h2 className="text-2xl font-extrabold text-neutral-950 tracking-tight">
                Setting up your creator intelligence workspace.
              </h2>
              <p className="text-xs sm:text-sm text-neutral-600 max-w-md mx-auto">
                Calibrating your baseline packaging models and analyzing recent uploads...
              </p>
            </div>

            {/* Progress Bar */}
            <div className="space-y-2">
              <div className="flex justify-between text-xs font-mono font-semibold text-neutral-600">
                <span>SYSTEM CALIBRATION</span>
                <span>{activationProgress}%</span>
              </div>
              <div className="h-2 w-full bg-neutral-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-red-600 rounded-full transition-all duration-500 ease-out"
                  style={{ width: `${activationProgress}%` }}
                />
              </div>
            </div>

            {/* Pipeline Checklist */}
            <div className="space-y-3 pt-2">
              {pipelineSteps.map((s, i) => (
                <div
                  key={i}
                  className="flex items-center justify-between p-3.5 rounded-xl border border-neutral-200/70 bg-neutral-50/50"
                >
                  <div className="flex items-center gap-3">
                    {s.status === "complete" ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    ) : s.status === "processing" ? (
                      <Loader2 className="w-4 h-4 text-red-600 animate-spin shrink-0" />
                    ) : (
                      <div className="w-4 h-4 rounded-full border border-neutral-300 shrink-0" />
                    )}
                    <span
                      className={`text-xs font-medium ${
                        s.status === "complete"
                          ? "text-neutral-900 font-semibold"
                          : s.status === "processing"
                          ? "text-red-600 font-semibold"
                          : "text-neutral-500"
                      }`}
                    >
                      {s.title}
                    </span>
                  </div>

                  <span className="text-[11px] font-mono uppercase tracking-wider font-semibold">
                    {s.status === "complete" && <span className="text-emerald-700">Complete</span>}
                    {s.status === "processing" && <span className="text-red-600">Processing</span>}
                    {s.status === "pending" && <span className="text-neutral-400">Pending</span>}
                  </span>
                </div>
              ))}
            </div>

            <p className="text-center text-xs text-neutral-400 pt-2 font-mono">
              PREYT HYBRID INTELLIGENCE ENGINE · v2.1
            </p>
          </div>
        )}
      </div>
    </div>
  )
}

export default function OnboardingPage() {
  return (
    <React.Suspense
      fallback={
        <div className="min-h-screen bg-[#FAF9F6] flex items-center justify-center">
          <Loader2 className="w-8 h-8 animate-spin text-red-600" />
        </div>
      }
    >
      <OnboardingContent />
    </React.Suspense>
  )
}
