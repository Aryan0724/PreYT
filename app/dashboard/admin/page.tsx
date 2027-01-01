"use client"

import React, { useState, useEffect } from "react"
import {
  Users,
  Eye,
  Globe,
  Radio,
  Server,
  RefreshCw,
  Youtube,
  ShieldCheck,
  CheckCircle2,
  Clock,
  Layers,
  ArrowUpRight,
  Laptop,
  Smartphone,
  ExternalLink,
  Lock,
  Unlock,
  KeyRound,
  Download,
  Search,
  Flame,
  AlertCircle,
  FileSpreadsheet,
  FileJson,
  Sparkles,
  Zap,
  Activity,
  FileText,
  Plus,
  Edit3,
  Trash2,
  EyeOff,
  Check,
  Megaphone,
  Star,
  BookOpen,
  Sliders,
  Code,
  Heading2,
  Heading3,
  Bold,
  Italic,
  List,
  Quote,
  ArrowRight,
  ShieldAlert,
  ThumbsUp,
  ChevronUp,
  ChevronDown,
  Mail,
  Copy,
  Send,
  MessageSquarePlus
} from "lucide-react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { clearSession, getAuthHeaders } from "@/lib/api/auth"
import { AdminCreatorIntelligencePanel } from "@/components/admin/AdminCreatorIntelligencePanel"

function adminFetch(input: RequestInfo | URL, init: RequestInit = {}) {
  return fetch(input, {
    credentials: "include",
    ...init,
    headers: { ...getAuthHeaders(), ...(init.headers || {}) },
  })
}

export default function AdminTelemetryPage() {
  // Admin Security State
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState<boolean | null>(null)
  const [hasCreatorSession, setHasCreatorSession] = useState<boolean | null>(null)
  const [adminPin, setAdminPin] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [authenticating, setAuthenticating] = useState(false)
  const [authError, setAuthError] = useState<string | null>(null)
  const [securityStatus, setSecurityStatus] = useState<any>(null)

  // Primary Navigation Tabs
  const [activeTab, setActiveTab] = useState<"cms" | "creator_intel" | "suggestions" | "feedback" | "visitors" | "users" | "inspector" | "outliers" | "health">("cms")

  // Suggestions Management State
  const [adminSuggestions, setAdminSuggestions] = useState<any[]>([])
  const [loadingSuggestions, setLoadingSuggestions] = useState(false)
  const [suggestionStatusFilter, setSuggestionStatusFilter] = useState("all")
  const [updatingSuggestionId, setUpdatingSuggestionId] = useState<string | null>(null)

  // Dashboard Creator Feedback State
  const [adminFeedback, setAdminFeedback] = useState<any[]>([])
  const [feedbackStats, setFeedbackStats] = useState<any>({
    total: 0,
    new_count: 0,
    helpful_count: 0,
    needs_work_count: 0,
    contact_opt_in_count: 0,
    top_reasons: [],
  })
  const [loadingFeedback, setLoadingFeedback] = useState(false)
  const [feedbackStatusFilter, setFeedbackStatusFilter] = useState("all")
  const [feedbackPlacementFilter, setFeedbackPlacementFilter] = useState("all")
  const [updatingFeedbackId, setUpdatingFeedbackId] = useState<string | null>(null)

  // Telemetry & Data State
  const [overview, setOverview] = useState<any>(null)
  const [health, setHealth] = useState<any>(null)
  const [quotaData, setQuotaData] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [lastRefreshed, setLastRefreshed] = useState<Date>(new Date())
  const [autoRefresh, setAutoRefresh] = useState(true)

  // CMS State
  const [cmsSubTab, setCmsSubTab] = useState<"articles" | "announcement" | "testimonials" | "playbooks" | "site">("articles")
  const [cmsData, setCmsData] = useState<any>({
    articles: [],
    categories: [],
    announcement: null,
    testimonials: [],
    playbooks: [],
    pricing: [],
    siteConfig: null
  })
  const [loadingCms, setLoadingCms] = useState(false)
  const [cmsMessage, setCmsMessage] = useState<string | null>(null)
  const [siteConfigForm, setSiteConfigForm] = useState<any>({
    heroBadge: "FREE",
    heroEyebrow: "Pre-upload YouTube packaging & CTR Intelligence",
    heroHeadline: "PreYT fixes your title & thumbnail before you hit upload",
    heroPrimaryCta: "Test My Video Free",
    defaultOutlierNiche: "tech",
    featuredDemoHandle: "@AliAbdaal",
    topicQuickTopicsText: "",
    hooksQuickTopicsText: "",
    reviewsHeading: "Why creators check every video in preYT first",
    reviewsSubheading: "",
    reviewsRating: "4.9",
    reviewsRatingLabel: "",
    pricingHeading: "Pricing",
    pricingSubheading: "",
    maintenanceMode: false
  })
  const [savingSiteConfig, setSavingSiteConfig] = useState(false)
  const [pricingForm, setPricingForm] = useState<any[]>([])
  const [savingPricing, setSavingPricing] = useState(false)

  // CMS: Playbook Editor State
  const [isEditingPlaybook, setIsEditingPlaybook] = useState(false)
  const [playbookForm, setPlaybookForm] = useState<any>({
    id: "",
    niche: "tech",
    formulaName: "",
    multiplier: "5.0x",
    exampleTitle: "",
    powerWordsText: "",
    visualRulesText: ""
  })

  // User management state
  const [updatingUserId, setUpdatingUserId] = useState<string | null>(null)

  // CMS: Article Search & Filter
  const [articleSearch, setArticleSearch] = useState("")
  const [articleCategoryFilter, setArticleCategoryFilter] = useState("ALL")
  const [articleStatusFilter, setArticleStatusFilter] = useState("ALL")

  // CMS: Article Editor State
  const [isEditingArticle, setIsEditingArticle] = useState(false)
  const [editorMode, setEditorMode] = useState<"write" | "preview">("write")
  const [articleForm, setArticleForm] = useState<any>({
    slug: "",
    title: "",
    description: "",
    category: "YouTube SEO",
    categorySlug: "youtube-seo",
    readTime: "5 min read",
    author: { name: "PreYT Intelligence", role: "Packaging Analyst" },
    featuredImage: { url: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=1200&q=80", alt: "Article Cover" },
    tags: ["YouTube", "CTR", "Packaging"],
    content: "",
    isPublished: true
  })

  // CMS: Announcement Form State
  const [announcementForm, setAnnouncementForm] = useState<any>({
    badge: "NEW",
    message: "1-Click Mobile Feed Safe Zone Simulator is live! Test your packaging before filming.",
    linkUrl: "/tools/youtube-feed-preview",
    variant: "gradient-red",
    isActive: true
  })
  const [savingAnnouncement, setSavingAnnouncement] = useState(false)

  // CMS: Testimonial Modal State
  const [isAddingTestimonial, setIsAddingTestimonial] = useState(false)
  const [testimonialForm, setTestimonialForm] = useState<any>({
    creatorName: "",
    channelHandle: "@",
    avatarUrl: "https://i.pravatar.cc/150?u=creator",
    subscriberCount: "100K",
    beforeCtr: "3.5%",
    afterCtr: "8.2%",
    quote: "",
    isFeatured: true
  })

  // Feature: Channel Inspector State
  const [inspectQuery, setInspectQuery] = useState("")
  const [inspecting, setInspecting] = useState(false)
  const [inspectResult, setInspectResult] = useState<any>(null)
  const [inspectError, setInspectError] = useState<string | null>(null)

  // Feature: Niche Outlier Explorer State
  const [outlierNiche, setOutlierNiche] = useState("tech")
  const [outliers, setOutliers] = useState<any[]>([])
  const [nichePatterns, setNichePatterns] = useState<any>(null)
  const [loadingOutliers, setLoadingOutliers] = useState(false)

  // Feature: Registered Users Search
  const [userSearch, setUserSearch] = useState("")
  const [copiedUserEmail, setCopiedUserEmail] = useState<string | null>(null)
  const [copiedAllEmails, setCopiedAllEmails] = useState(false)

  const handleCopyUserEmail = (email: string) => {
    navigator.clipboard.writeText(email)
    setCopiedUserEmail(email)
    setTimeout(() => setCopiedUserEmail(null), 2000)
  }

  const handleCopyAllUserEmails = () => {
    const emails = (filteredUsers || []).map((u: any) => u.email).filter(Boolean).join(", ")
    navigator.clipboard.writeText(emails)
    setCopiedAllEmails(true)
    setTimeout(() => setCopiedAllEmails(false), 2500)
  }

  // Feature: Live Visitor Filters
  const [visitorCountryFilter, setVisitorCountryFilter] = useState("ALL")
  const [visitorDeviceFilter, setVisitorDeviceFilter] = useState("ALL")

  // Check initial admin authentication status
  const checkAdminAuth = async () => {
    try {
      const [res, profileRes] = await Promise.all([
        adminFetch("/api/admin/auth", { cache: "no-store" }),
        adminFetch("/api/creator/profile", { cache: "no-store" }).catch(() => null),
      ])
      const creatorOk = Boolean(profileRes && profileRes.ok)
      setHasCreatorSession(creatorOk)
      if (!creatorOk) {
        clearSession()
      }
      const data = await res.json()
      setSecurityStatus(data)
      if (data.authenticated) {
        setIsAdminAuthenticated(true)
        fetchAllData()
        fetchCmsData()
        fetchAdminSuggestions()
        fetchAdminFeedback()
      } else {
        setIsAdminAuthenticated(false)
      }
    } catch {
      setIsAdminAuthenticated(false)
    }
  }

  useEffect(() => {
    checkAdminAuth()
  }, [])

  // Handle Admin Passkey / Password Unlock
  const handleUnlockAdmin = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!adminPin.trim()) return
    setAuthenticating(true)
    setAuthError(null)

    try {
      const res = await adminFetch("/api/admin/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pin: adminPin.trim() })
      })
      const data = await res.json()
      if (res.ok && data.success) {
        setIsAdminAuthenticated(true)
        setAdminPin("")
        fetchAllData()
        fetchCmsData()
        fetchAdminSuggestions()
        fetchAdminFeedback()
      } else {
        if (res.status === 401 && String(data.error || "").toLowerCase().includes("authentication required")) {
          setHasCreatorSession(false)
          clearSession()
        }
        setAuthError(data.error || "Incorrect master admin password. Please try again.")
      }
    } catch (err: any) {
      setAuthError(err.message || "Failed to authenticate admin session")
    } finally {
      setAuthenticating(false)
    }
  }

  const handleLogoutAdmin = async () => {
    try {
      await adminFetch("/api/admin/auth", { method: "DELETE" })
    } catch {}
    setIsAdminAuthenticated(false)
    setOverview(null)
  }

  // Fetch all primary telemetry data
  const fetchAllData = async () => {
    setLoading(true)
    try {
      const [resOverview, resHealth, resQuota] = await Promise.all([
        adminFetch("/api/admin/overview", { cache: "no-store" }).catch(() => null),
        adminFetch("/api/admin/health", { cache: "no-store" }).catch(() => null),
        adminFetch("/api/admin/quota", { cache: "no-store" }).catch(() => null)
      ])

      if (resOverview && resOverview.ok) {
        setOverview(await resOverview.json())
      }
      if (resHealth && resHealth.ok) {
        setHealth(await resHealth.json())
      }
      if (resQuota && resQuota.ok) {
        setQuotaData(await resQuota.json())
      }
      setLastRefreshed(new Date())
    } catch (err) {
      console.error("[Admin] Failed to load telemetry:", err)
    } finally {
      setLoading(false)
    }
  }

  // Fetch all CMS data
  const fetchCmsData = async () => {
    setLoadingCms(true)
    try {
      const res = await adminFetch("/api/admin/cms", { cache: "no-store" })
      const json = await res.json()
      if (res.ok && json.data) {
        setCmsData(json.data)
        if (json.data.announcement) {
          setAnnouncementForm(json.data.announcement)
        }
        if (json.data.siteConfig) {
          const sc = json.data.siteConfig
          setSiteConfigForm({
            ...sc,
            topicQuickTopicsText: Array.isArray(sc.topicQuickTopics) ? sc.topicQuickTopics.join(", ") : "",
            hooksQuickTopicsText: Array.isArray(sc.hooksQuickTopics) ? sc.hooksQuickTopics.join(", ") : "",
          })
        }
        if (Array.isArray(json.data.pricing)) {
          setPricingForm(json.data.pricing)
        }
      }
    } catch (err) {
      console.warn("[Admin CMS] Failed to fetch CMS data:", err)
    } finally {
      setLoadingCms(false)
    }
  }

  // Fetch Suggestions for Admin
  const fetchAdminSuggestions = async () => {
    setLoadingSuggestions(true)
    try {
      const res = await adminFetch("/api/admin/suggestions", { cache: "no-store" })
      const json = await res.json()
      if (res.ok && json.suggestions) {
        setAdminSuggestions(json.suggestions)
      }
    } catch (err) {
      console.warn("[Admin Suggestions] Failed to fetch suggestions:", err)
    } finally {
      setLoadingSuggestions(false)
    }
  }

  const handleUpdateSuggestionStatus = async (id: string, newStatus: string, adminNotes?: string) => {
    setUpdatingSuggestionId(id)
    try {
      const res = await adminFetch("/api/admin/suggestions", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status: newStatus, admin_notes: adminNotes })
      })
      if (res.ok) {
        setAdminSuggestions(prev => prev.map(s => s.id === id ? { ...s, status: newStatus, admin_notes: adminNotes !== undefined ? adminNotes : s.admin_notes } : s))
      }
    } catch (err) {
      console.warn("[Admin Suggestions] Update error:", err)
    } finally {
      setUpdatingSuggestionId(null)
    }
  }

  const handleDeleteSuggestion = async (id: string) => {
    if (!confirm("Are you sure you want to delete this community suggestion?")) return
    try {
      const res = await adminFetch(`/api/admin/suggestions?id=${encodeURIComponent(id)}`, {
        method: "DELETE"
      })
      if (res.ok) {
        setAdminSuggestions(prev => prev.filter(s => s.id !== id))
      }
    } catch (err) {
      console.warn("[Admin Suggestions] Delete error:", err)
    }
  }

  const handleAdminVote = async (id: string, type: "up" | "down") => {
    try {
      const res = await fetch("/api/suggestions/vote", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, type })
      })
      const json = await res.json()
      if (json.success && json.suggestion) {
        setAdminSuggestions(prev => prev.map(s => s.id === id ? json.suggestion : s))
      }
    } catch (err) {
      console.warn("[Admin Suggestions] Vote error:", err)
    }
  }

  const handleClearAllSuggestions = async () => {
    if (!confirm("Are you sure you want to remove all suggestions? The list will be wiped completely clean.")) return
    try {
      const res = await adminFetch("/api/admin/suggestions?clear_all=true", { method: "DELETE" })
      if (res.ok) {
        setAdminSuggestions([])
      }
    } catch (err) {
      console.warn("[Admin Suggestions] Clear error:", err)
    }
  }

  // Fetch Dashboard Creator Feedback for Admin
  const fetchAdminFeedback = async () => {
    setLoadingFeedback(true)
    try {
      const res = await adminFetch("/api/admin/feedback", { cache: "no-store" })
      const json = await res.json()
      if (res.ok && json.feedback) {
        setAdminFeedback(json.feedback)
        if (json.stats) setFeedbackStats(json.stats)
      }
    } catch (err) {
      console.warn("[Admin Feedback] Failed to fetch feedback:", err)
    } finally {
      setLoadingFeedback(false)
    }
  }

  const handleUpdateFeedbackStatus = async (id: string, newStatus: string, adminNotes?: string) => {
    setUpdatingFeedbackId(id)
    try {
      const res = await adminFetch("/api/admin/feedback", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status: newStatus, admin_notes: adminNotes }),
      })
      if (res.ok) {
        setAdminFeedback((prev) =>
          prev.map((item) =>
            item.id === id
              ? {
                  ...item,
                  status: newStatus,
                  admin_notes: adminNotes !== undefined ? adminNotes : item.admin_notes,
                }
              : item
          )
        )
      }
    } catch (err) {
      console.warn("[Admin Feedback] Update error:", err)
    } finally {
      setUpdatingFeedbackId(null)
    }
  }

  const handleDeleteFeedback = async (id: string) => {
    if (!confirm("Delete this feedback entry?")) return
    try {
      const res = await adminFetch(`/api/admin/feedback?id=${encodeURIComponent(id)}`, {
        method: "DELETE",
      })
      if (res.ok) {
        setAdminFeedback((prev) => prev.filter((item) => item.id !== id))
      }
    } catch (err) {
      console.warn("[Admin Feedback] Delete error:", err)
    }
  }

  // Auto-refresh polling every 15 seconds when unlocked
  useEffect(() => {
    if (!autoRefresh || !isAdminAuthenticated) return
    const interval = setInterval(() => {
      fetchAllData()
    }, 15000)
    return () => clearInterval(interval)
  }, [autoRefresh, isAdminAuthenticated])

  // CMS Actions: Save Article
  const handleSaveArticle = async (e: React.FormEvent) => {
    e.preventDefault()
    setCmsMessage(null)
    try {
      const res = await adminFetch("/api/admin/cms", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "save_article",
          payload: articleForm
        })
      })
      const data = await res.json()
      if (res.ok) {
        setCmsMessage("Article saved successfully!")
        setIsEditingArticle(false)
        fetchCmsData()
      } else {
        setCmsMessage(data.error || "Failed to save article")
      }
    } catch (err: any) {
      setCmsMessage(err.message || "Network error saving article")
    }
  }

  // CMS Actions: Toggle Article Publish
  const handleTogglePublish = async (slug: string) => {
    try {
      const res = await adminFetch("/api/admin/cms", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "toggle_publish",
          payload: { slug }
        })
      })
      if (res.ok) {
        fetchCmsData()
      }
    } catch {}
  }

  // CMS Actions: Delete Article
  const handleDeleteArticle = async (slug: string) => {
    if (!confirm(`Are you sure you want to delete article "${slug}"?`)) return
    try {
      const res = await adminFetch(`/api/admin/cms?type=article&id=${encodeURIComponent(slug)}`, {
        method: "DELETE"
      })
      if (res.ok) {
        fetchCmsData()
      }
    } catch {}
  }

  // CMS Actions: Save Announcement Banner
  const handleSaveAnnouncement = async (e: React.FormEvent) => {
    e.preventDefault()
    setSavingAnnouncement(true)
    setCmsMessage(null)
    try {
      const res = await adminFetch("/api/admin/cms", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "save_announcement",
          payload: announcementForm
        })
      })
      const data = await res.json()
      if (res.ok) {
        setCmsMessage("Site announcement banner updated successfully!")
        fetchCmsData()
      } else {
        setCmsMessage(data.error || "Failed to save announcement")
      }
    } catch (err: any) {
      setCmsMessage(err.message || "Failed to save announcement")
    } finally {
      setSavingAnnouncement(false)
    }
  }

  // CMS Actions: Save Testimonial
  const handleSaveTestimonial = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      const res = await adminFetch("/api/admin/cms", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "save_testimonial",
          payload: testimonialForm
        })
      })
      if (res.ok) {
        setIsAddingTestimonial(false)
        setTestimonialForm({
          creatorName: "",
          channelHandle: "@",
          avatarUrl: "https://i.pravatar.cc/150?u=" + Date.now(),
          subscriberCount: "100K",
          beforeCtr: "3.5%",
          afterCtr: "8.2%",
          quote: "",
          isFeatured: true
        })
        fetchCmsData()
      }
    } catch {}
  }

  // CMS Actions: Delete Testimonial
  const handleDeleteTestimonial = async (id: string) => {
    if (!confirm("Are you sure you want to delete this testimonial?")) return
    try {
      const res = await adminFetch(`/api/admin/cms?type=testimonial&id=${encodeURIComponent(id)}`, {
        method: "DELETE"
      })
      if (res.ok) fetchCmsData()
    } catch {}
  }

  // CMS Actions: Save Site Config
  const handleSaveSiteConfig = async (e: React.FormEvent) => {
    e.preventDefault()
    setSavingSiteConfig(true)
    setCmsMessage(null)
    try {
      const payload = {
        ...siteConfigForm,
        topicQuickTopics: String(siteConfigForm.topicQuickTopicsText || "")
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
        hooksQuickTopics: String(siteConfigForm.hooksQuickTopicsText || "")
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
      }
      delete payload.topicQuickTopicsText
      delete payload.hooksQuickTopicsText

      const res = await adminFetch("/api/admin/cms", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "save_site_config", payload })
      })
      const json = await res.json()
      if (res.ok) {
        setCmsMessage("Homepage & workspace config saved live!")
        fetchCmsData()
      } else {
        setCmsMessage(json.error || "Failed to save site settings")
      }
    } catch (err: any) {
      setCmsMessage(err?.message || "Failed to save site settings")
    } finally {
      setSavingSiteConfig(false)
    }
  }

  // CMS Actions: Save Pricing Tiers
  const handleSavePricing = async (e: React.FormEvent) => {
    e.preventDefault()
    setSavingPricing(true)
    setCmsMessage(null)
    try {
      const res = await adminFetch("/api/admin/cms", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "save_pricing",
          payload: { pricing: pricingForm }
        })
      })
      const json = await res.json()
      if (res.ok) {
        setCmsMessage("Pricing tiers updated live on homepage!")
        fetchCmsData()
      } else {
        setCmsMessage(json.error || "Failed to update pricing")
      }
    } catch (err: any) {
      setCmsMessage(err?.message || "Failed to update pricing")
    } finally {
      setSavingPricing(false)
    }
  }

  // CMS Actions: Save / Delete Playbook
  const handleSavePlaybook = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      const payload = {
        id: playbookForm.id || undefined,
        niche: playbookForm.niche,
        formulaName: playbookForm.formulaName,
        multiplier: playbookForm.multiplier,
        exampleTitle: playbookForm.exampleTitle,
        powerWords: String(playbookForm.powerWordsText || "")
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
        visualRules: String(playbookForm.visualRulesText || "")
          .split("\n")
          .map((s) => s.trim())
          .filter(Boolean),
      }
      const res = await adminFetch("/api/admin/cms", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "save_playbook", payload })
      })
      if (res.ok) {
        setIsEditingPlaybook(false)
        setCmsMessage("Packaging playbook saved!")
        fetchCmsData()
      }
    } catch {}
  }

  const handleDeletePlaybook = async (id: string) => {
    if (!confirm("Delete this packaging playbook?")) return
    try {
      const res = await adminFetch(`/api/admin/cms?type=playbook&id=${encodeURIComponent(id)}`, {
        method: "DELETE"
      })
      if (res.ok) {
        setCmsMessage("Playbook deleted")
        fetchCmsData()
      }
    } catch {}
  }

  // User Actions: Update Plan/Verify & Delete User
  const handleUpdateUser = async (
    emailOrId: string,
    patch: { plan_tier?: string; is_verified?: boolean }
  ) => {
    setUpdatingUserId(emailOrId)
    try {
      const res = await adminFetch("/api/admin/users", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: emailOrId, ...patch })
      })
      if (res.ok) {
        fetchAllData()
      }
    } catch {}
    finally {
      setUpdatingUserId(null)
    }
  }

  const handleDeleteUser = async (email: string) => {
    if (!confirm(`Remove user ${email} from PreYT registry?`)) return
    setUpdatingUserId(email)
    try {
      const res = await adminFetch(`/api/admin/users?email=${encodeURIComponent(email)}`, {
        method: "DELETE"
      })
      if (res.ok) {
        fetchAllData()
      }
    } catch {}
    finally {
      setUpdatingUserId(null)
    }
  }

  // Channel Inspector Lookup
  const handleLookupChannel = async (queryToSearch?: string) => {
    const q = (queryToSearch || inspectQuery).trim()
    if (!q) return
    setInspectQuery(q)
    setInspecting(true)
    setInspectError(null)
    setInspectResult(null)

    try {
      const res = await fetch("/api/youtube/connect", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ handle: q })
      })
      const data = await res.json()
      if (data.success && data.channel) {
        setInspectResult(data)
      } else {
        setInspectError(data.error || "Channel not found. Please verify the handle or URL.")
      }
    } catch (e: any) {
      setInspectError(e.message || "Failed to inspect channel")
    } finally {
      setInspecting(false)
    }
  }

  // Fetch Niche Outliers
  const fetchNicheOutliers = async (nicheName: string) => {
    setOutlierNiche(nicheName)
    setLoadingOutliers(true)
    try {
      const res = await fetch(`/api/creator/outlier?niche=${encodeURIComponent(nicheName)}&limit=8`)
      const json = await res.json()
      if (json.data) {
        setOutliers(json.data.outliers || [])
        setNichePatterns(json.data.niche_patterns || null)
      }
    } catch (e) {
      console.warn("Could not fetch outliers:", e)
    } finally {
      setLoadingOutliers(false)
    }
  }

  // Export Users to CSV
  const handleExportUsersCSV = () => {
    const usersList = overview?.users?.list || []
    if (usersList.length === 0) return

    const headers = ["ID", "Email", "Full Name", "Verified", "Created At", "Channel Name", "Channel Handle", "Subscribers", "Total Views", "Video Count"]
    const rows = usersList.map((u: any) => [
      u.id,
      `"${u.email}"`,
      `"${u.full_name || ''}"`,
      u.is_verified ? "Yes" : "No",
      u.created_at || "",
      `"${u.connected_channel?.name || ''}"`,
      `"${u.connected_channel?.handle || ''}"`,
      u.connected_channel?.subscribers || 0,
      u.connected_channel?.views || 0,
      u.connected_channel?.videos || 0
    ])

    const csvContent = [headers.join(","), ...rows.map((r: any) => r.join(","))].join("\n")
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" })
    const url = URL.createObjectURL(blob)
    const link = document.createElement("a")
    link.href = url
    link.setAttribute("download", `preyt_creators_${new Date().toISOString().split("T")[0]}.csv`)
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  // Export Users to JSON
  const handleExportUsersJSON = () => {
    const usersList = overview?.users?.list || []
    if (usersList.length === 0) return

    const jsonContent = JSON.stringify(usersList, null, 2)
    const blob = new Blob([jsonContent], { type: "application/json" })
    const url = URL.createObjectURL(blob)
    const link = document.createElement("a")
    link.href = url
    link.setAttribute("download", `preyt_creators_${new Date().toISOString().split("T")[0]}.json`)
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  // Markdown Helper: Insert syntax into content textarea
  const insertMarkdownSyntax = (prefix: string, suffix: string = "") => {
    const textarea = document.getElementById("article-markdown-editor") as HTMLTextAreaElement
    if (!textarea) return
    const start = textarea.selectionStart
    const end = textarea.selectionEnd
    const selected = textarea.value.substring(start, end)
    const replacement = `${prefix}${selected || "text"}${suffix}`
    const updated = textarea.value.substring(0, start) + replacement + textarea.value.substring(end)
    setArticleForm({ ...articleForm, content: updated })
  }

  // Simple Markdown to HTML preview renderer
  const renderMarkdownPreview = (md: string) => {
    if (!md) return <p className="text-neutral-400 italic">No content to preview...</p>
    const lines = md.split("\n")
    return (
      <div className="space-y-3 text-neutral-800 leading-relaxed font-sans text-sm">
        {lines.map((l, i) => {
          if (l.startsWith("## ")) return <h2 key={i} className="text-lg font-bold text-neutral-950 pt-2 border-b border-neutral-100 pb-1">{l.replace("## ", "")}</h2>
          if (l.startsWith("### ")) return <h3 key={i} className="text-base font-bold text-neutral-900 pt-1">{l.replace("### ", "")}</h3>
          if (l.startsWith("> ")) return <blockquote key={i} className="p-3 rounded-lg bg-neutral-50 border-l-4 border-red-500 text-xs italic text-neutral-700">{l.replace("> ", "")}</blockquote>
          if (l.startsWith("- ")) return <li key={i} className="ml-4 list-disc text-xs text-neutral-700">{l.replace("- ", "")}</li>
          if (l.trim() === "") return <div key={i} className="h-1" />
          return <p key={i} className="text-xs text-neutral-700">{l}</p>
        })}
      </div>
    )
  }

  // ─────────────────────────────────────────────────────────────
  // RENDER: Admin Security Lock Screen (Restricted Gate)
  // ─────────────────────────────────────────────────────────────
  if (isAdminAuthenticated === false) {
    return (
      <div className="min-h-screen bg-[#FAF9F6] flex flex-col items-center justify-center p-4">
        <div className="w-full max-w-md bg-white border border-neutral-200/90 shadow-md rounded-2xl p-6 sm:p-8 space-y-6 animate-in fade-in">
          <div className="text-center space-y-2">
            <div className="w-12 h-12 rounded-2xl bg-red-50 text-red-600 flex items-center justify-center mx-auto shadow-2xs">
              <Lock className="w-6 h-6" />
            </div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-50 text-red-600 text-xs font-bold font-mono uppercase">
              <ShieldAlert className="w-3.5 h-3.5" />
              <span>Master Security Gate</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-extrabold text-neutral-950 tracking-tight">
              PreYT Command &amp; CMS Center
            </h1>
            <p className="text-xs text-neutral-500 leading-relaxed">
              Restricted area for project owners and authorized staff. Enter your master password to unlock all management and CMS tools.
            </p>
          </div>

          <form onSubmit={handleUnlockAdmin} className="space-y-4">
            {hasCreatorSession === false && (
              <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-950 text-xs space-y-2">
                <p className="font-semibold">Step 1: Sign in to your PreYT account first</p>
                <p className="text-amber-800 leading-relaxed">
                  Admin unlock requires an active signed-in session before verifying your master password.
                </p>
                <a
                  href="/login?force=1&redirect=/dashboard/admin"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-900 text-white font-semibold hover:bg-amber-950 transition-colors"
                >
                  Sign in and return here →
                </a>
              </div>
            )}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-bold uppercase tracking-wider text-neutral-700 flex items-center gap-1.5">
                  <KeyRound className="w-3.5 h-3.5 text-red-600" />
                  <span>Master Admin Password</span>
                </label>
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="text-[11px] text-neutral-500 hover:text-neutral-900 cursor-pointer"
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  value={adminPin}
                  onChange={(e) => setAdminPin(e.target.value)}
                  disabled={hasCreatorSession === false}
                  placeholder={hasCreatorSession === false ? "Complete Step 1 sign-in above first" : "Enter master admin password"}
                  className="w-full px-4 py-2.5 rounded-xl border border-neutral-300 text-sm focus:outline-none focus:ring-2 focus:ring-red-500 bg-white pr-10 disabled:bg-neutral-100 disabled:text-neutral-400"
                  autoFocus={hasCreatorSession !== false}
                />
              </div>
            </div>

            {authError && (
              <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2 animate-in fade-in">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{authError}</span>
              </div>
            )}

            {securityStatus?.isLocked && (
              <div className="p-3 rounded-xl bg-amber-50 border border-amber-300 text-amber-900 text-xs flex items-center gap-2">
                <Clock className="w-4 h-4 shrink-0 text-amber-600" />
                <span>Rate limited: {securityStatus.remainingLockoutSec}s remaining before unlocking.</span>
              </div>
            )}

            <button
              type="submit"
              disabled={authenticating || !adminPin.trim() || hasCreatorSession === false}
              className="w-full py-3 px-4 rounded-xl text-sm font-bold text-white bg-red-600 hover:bg-red-700 active:bg-red-800 disabled:opacity-50 transition-all flex items-center justify-center gap-2 cursor-pointer shadow-xs"
            >
              {authenticating ? (
                <RefreshCw className="w-4 h-4 animate-spin" />
              ) : (
                <>
                  <Unlock className="w-4 h-4" />
                  <span>Unlock Control Center</span>
                </>
              )}
            </button>
          </form>

          <div className="pt-2 border-t border-neutral-100 flex items-center justify-between text-[11px] text-neutral-400 font-mono">
            <span>PreYT Security Gateway</span>
            <span>Zero-Trust Admin Vault</span>
          </div>
        </div>
      </div>
    )
  }

  // Loading Gate
  if (isAdminAuthenticated === null) {
    return (
      <div className="min-h-screen bg-[#FAF9F6] flex items-center justify-center">
        <RefreshCw className="w-8 h-8 animate-spin text-red-600" />
      </div>
    )
  }

  // ─────────────────────────────────────────────────────────────
  // RENDER: Unlocked Master Admin & Dynamic CMS Panel
  // ─────────────────────────────────────────────────────────────
  const telemetry = overview?.telemetry || {
    total_visits: 0,
    unique_visitors: 0,
    top_pages: [],
    top_countries: [],
    recent_visits: []
  }

  const users = overview?.users || {
    total_registered: 0,
    total_connected_channels: 0,
    list: []
  }

  const filteredVisits = telemetry.recent_visits?.filter((v: any) => {
    if (visitorCountryFilter !== "ALL" && v.country !== visitorCountryFilter) return false
    if (visitorDeviceFilter !== "ALL" && v.device_type?.toLowerCase() !== visitorDeviceFilter.toLowerCase()) return false
    return true
  }) || []

  const userList = (users.list || users.registered_users || [])
  const filteredUsers = userList.filter((u: any) => {
    if (!userSearch.trim()) return true
    const q = userSearch.toLowerCase()
    return (
      u.email?.toLowerCase().includes(q) ||
      u.full_name?.toLowerCase().includes(q) ||
      u.connected_channel?.name?.toLowerCase().includes(q) ||
      u.connected_channel?.handle?.toLowerCase().includes(q)
    )
  }) || []

  const filteredArticles = cmsData.articles?.filter((a: any) => {
    if (articleCategoryFilter !== "ALL" && a.categorySlug !== articleCategoryFilter) return false
    if (articleStatusFilter === "PUBLISHED" && !a.isPublished) return false
    if (articleStatusFilter === "DRAFT" && a.isPublished) return false
    if (!articleSearch.trim()) return true
    const q = articleSearch.toLowerCase()
    return a.title?.toLowerCase().includes(q) || a.slug?.toLowerCase().includes(q) || a.description?.toLowerCase().includes(q)
  }) || []

  return (
    <div className="space-y-6 pb-20">
      {/* Top Admin Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-neutral-200">
        <div>
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-red-600 text-white font-mono text-[10px] font-bold tracking-wider uppercase">
              <Zap className="w-3 h-3 fill-white" />
              MASTER COMMAND &amp; CMS
            </span>
            <span className="text-xs font-mono text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5" />
              Master Session Active
            </span>
          </div>
          <h1 className="text-2xl font-black tracking-tight text-neutral-950 mt-1">
            PreYT Command Center
          </h1>
          <p className="text-xs text-neutral-500 font-mono flex items-center gap-2 mt-0.5">
            <span>Live Registry &amp; CMS Store (backend/storage)</span>
            <span>•</span>
            <span>Refreshed: {lastRefreshed.toLocaleTimeString()}</span>
          </p>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          <button
            onClick={() => setAutoRefresh(!autoRefresh)}
            className={`text-xs font-mono px-3 py-1.5 rounded-lg border transition-colors flex items-center gap-1.5 cursor-pointer ${
              autoRefresh
                ? "bg-emerald-50 border-emerald-300 text-emerald-800"
                : "bg-neutral-100 border-neutral-300 text-neutral-600"
            }`}
          >
            <Radio className="w-3 h-3 text-emerald-600 animate-pulse" />
            {autoRefresh ? "Auto (15s)" : "Paused"}
          </button>

          <Button
            variant="outline"
            size="sm"
            onClick={() => { fetchAllData(); fetchCmsData() }}
            disabled={loading || loadingCms}
            className="text-xs font-medium gap-1.5 border-neutral-300 hover:bg-neutral-100 bg-white cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${(loading || loadingCms) ? "animate-spin text-red-600" : ""}`} />
            Refresh
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={handleLogoutAdmin}
            className="text-xs font-medium gap-1.5 border-neutral-300 hover:bg-red-50 hover:text-red-600 bg-white cursor-pointer"
          >
            <Lock className="w-3.5 h-3.5" />
            Lock Panel
          </Button>
        </div>
      </div>

      {/* Top 4 KPI Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="p-4 bg-white border-neutral-200 shadow-2xs space-y-1.5">
          <div className="flex items-center justify-between text-neutral-500">
            <span className="text-xs font-mono font-semibold uppercase tracking-wider">Page Views</span>
            <Eye className="w-4 h-4 text-red-600" />
          </div>
          <div className="text-2xl sm:text-3xl font-black font-mono text-neutral-950">
            {telemetry.total_visits}
          </div>
          <div className="text-[11px] text-neutral-500 font-mono">
            Live Visitor Telemetry Store
          </div>
        </Card>

        <Card className="p-4 bg-white border-neutral-200 shadow-2xs space-y-1.5">
          <div className="flex items-center justify-between text-neutral-500">
            <span className="text-xs font-mono font-semibold uppercase tracking-wider">Unique Visitors</span>
            <Globe className="w-4 h-4 text-blue-600" />
          </div>
          <div className="text-2xl sm:text-3xl font-black font-mono text-neutral-950">
            {telemetry.unique_visitors}
          </div>
          <div className="text-[11px] text-neutral-500 font-mono">
            Distinct visitor IPs
          </div>
        </Card>

        <Card className="p-4 bg-white border-neutral-200 shadow-2xs space-y-1.5">
          <div className="flex items-center justify-between text-neutral-500">
            <span className="text-xs font-mono font-semibold uppercase tracking-wider">Registered Creators</span>
            <Users className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-2xl sm:text-3xl font-black font-mono text-neutral-950">
            {users.total_registered || userList.length || 0}
          </div>
          <div className="text-[11px] text-neutral-500 font-mono">
            {users.total_connected_channels ?? userList.filter((u: any) => u.connected_channel).length} connected channels
          </div>
        </Card>

        <Card className="p-4 bg-white border-neutral-200 shadow-2xs space-y-1.5">
          <div className="flex items-center justify-between text-neutral-500">
            <span className="text-xs font-mono font-semibold uppercase tracking-wider">CMS Articles</span>
            <FileText className="w-4 h-4 text-purple-600" />
          </div>
          <div className="text-2xl sm:text-3xl font-black font-mono text-neutral-950">
            {cmsData.articles?.length || 0}
          </div>
          <div className="text-[11px] text-neutral-500 font-mono">
            {cmsData.articles?.filter((a: any) => a.isPublished).length || 0} published live
          </div>
        </Card>
      </div>

      {/* Main Navigation Tabs */}
      <div className="flex items-center gap-1 border-b border-neutral-200 overflow-x-auto pb-px">
        <button
          onClick={() => setActiveTab("cms")}
          className={`pb-3 px-3.5 text-xs sm:text-sm font-semibold border-b-2 transition-colors flex items-center gap-2 whitespace-nowrap cursor-pointer ${
            activeTab === "cms"
              ? "border-red-600 text-red-600 font-bold"
              : "border-transparent text-neutral-500 hover:text-neutral-900"
          }`}
        >
          <FileText className="w-4 h-4" />
          <span>Dynamic CMS Studio</span>
          <span className="text-[10px] bg-red-100 text-red-700 px-1.5 py-0.5 rounded font-mono font-bold">
            PRO
          </span>
        </button>

        <button
          onClick={() => { setActiveTab("suggestions"); fetchAdminSuggestions() }}
          className={`pb-3 px-3.5 text-xs sm:text-sm font-semibold border-b-2 transition-colors flex items-center gap-2 whitespace-nowrap cursor-pointer ${
            activeTab === "suggestions"
              ? "border-red-600 text-red-600 font-bold"
              : "border-transparent text-neutral-500 hover:text-neutral-900"
          }`}
        >
          <ThumbsUp className="w-4 h-4" />
          <span>Feature Suggestions &amp; Votes</span>
          <span className="text-[10px] bg-emerald-100 text-emerald-800 px-1.5 py-0.5 rounded font-mono font-bold">
            {adminSuggestions.length || "0"}
          </span>
        </button>

        <button
          onClick={() => { setActiveTab("feedback"); fetchAdminFeedback() }}
          className={`pb-3 px-3.5 text-xs sm:text-sm font-semibold border-b-2 transition-colors flex items-center gap-2 whitespace-nowrap cursor-pointer ${
            activeTab === "feedback"
              ? "border-red-600 text-red-600 font-bold"
              : "border-transparent text-neutral-500 hover:text-neutral-900"
          }`}
        >
          <MessageSquarePlus className="w-4 h-4" />
          <span>Creator Feedback</span>
          <span className="text-[10px] bg-red-100 text-red-700 px-1.5 py-0.5 rounded font-mono font-bold">
            {feedbackStats.new_count || adminFeedback.length || 0}
          </span>
        </button>

        <button
          onClick={() => setActiveTab("visitors")}
          className={`pb-3 px-3.5 text-xs sm:text-sm font-semibold border-b-2 transition-colors flex items-center gap-2 whitespace-nowrap cursor-pointer ${
            activeTab === "visitors"
              ? "border-red-600 text-red-600 font-bold"
              : "border-transparent text-neutral-500 hover:text-neutral-900"
          }`}
        >
          <Eye className="w-4 h-4" />
          <span>Live Visitors ({telemetry.total_visits})</span>
        </button>

        <button
          onClick={() => setActiveTab("users")}
          className={`pb-3 px-3.5 text-xs sm:text-sm font-semibold border-b-2 transition-colors flex items-center gap-2 whitespace-nowrap cursor-pointer ${
            activeTab === "users"
              ? "border-red-600 text-red-600 font-bold"
              : "border-transparent text-neutral-500 hover:text-neutral-900"
          }`}
        >
          <Users className="w-4 h-4" />
          <span>Registered Creators ({users.total_registered || userList.length || 0})</span>
        </button>

        <button
          onClick={() => setActiveTab("creator_intel")}
          className={`pb-3 px-3.5 text-xs sm:text-sm font-semibold border-b-2 transition-colors flex items-center gap-2 whitespace-nowrap cursor-pointer ${
            activeTab === "creator_intel"
              ? "border-red-600 text-red-600 font-bold"
              : "border-transparent text-neutral-500 hover:text-neutral-900"
          }`}
        >
          <Sparkles className="w-4 h-4" />
          <span>Creator Intel &amp; Outreach</span>
          <span className="text-[10px] bg-amber-100 text-amber-800 px-1.5 py-0.5 rounded font-mono font-bold">
            ADMIN
          </span>
        </button>

        <button
          onClick={() => setActiveTab("inspector")}
          className={`pb-3 px-3.5 text-xs sm:text-sm font-semibold border-b-2 transition-colors flex items-center gap-2 whitespace-nowrap cursor-pointer ${
            activeTab === "inspector"
              ? "border-red-600 text-red-600 font-bold"
              : "border-transparent text-neutral-500 hover:text-neutral-900"
          }`}
        >
          <Search className="w-4 h-4" />
          <span>Channel Inspector</span>
        </button>

        <button
          onClick={() => { setActiveTab("outliers"); if (outliers.length === 0) fetchNicheOutliers("tech") }}
          className={`pb-3 px-3.5 text-xs sm:text-sm font-semibold border-b-2 transition-colors flex items-center gap-2 whitespace-nowrap cursor-pointer ${
            activeTab === "outliers"
              ? "border-red-600 text-red-600 font-bold"
              : "border-transparent text-neutral-500 hover:text-neutral-900"
          }`}
        >
          <Flame className="w-4 h-4" />
          <span>Niche Outliers</span>
        </button>

        <button
          onClick={() => setActiveTab("health")}
          className={`pb-3 px-3.5 text-xs sm:text-sm font-semibold border-b-2 transition-colors flex items-center gap-2 whitespace-nowrap cursor-pointer ${
            activeTab === "health"
              ? "border-red-600 text-red-600 font-bold"
              : "border-transparent text-neutral-500 hover:text-neutral-900"
          }`}
        >
          <Server className="w-4 h-4" />
          <span>System &amp; DB Diagnostics</span>
        </button>
      </div>

      {/* ─────────────────────────────────────────────────────────────
          TAB 1: DYNAMIC CMS STUDIO
          ───────────────────────────────────────────────────────────── */}
      {activeTab === "cms" && (
        <div className="space-y-6">
          {/* CMS Sub-Tabs */}
          <div className="flex items-center justify-between border-b border-neutral-200 pb-3 flex-wrap gap-3">
            <div className="flex items-center gap-2">
              <button
                onClick={() => setCmsSubTab("articles")}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer flex items-center gap-1.5 ${
                  cmsSubTab === "articles"
                    ? "bg-neutral-950 text-white"
                    : "bg-white border border-neutral-200 text-neutral-700 hover:bg-neutral-50"
                }`}
              >
                <BookOpen className="w-3.5 h-3.5" />
                <span>Articles &amp; Blog Editor ({cmsData.articles?.length || 0})</span>
              </button>

              <button
                onClick={() => setCmsSubTab("announcement")}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer flex items-center gap-1.5 ${
                  cmsSubTab === "announcement"
                    ? "bg-neutral-950 text-white"
                    : "bg-white border border-neutral-200 text-neutral-700 hover:bg-neutral-50"
                }`}
              >
                <Megaphone className="w-3.5 h-3.5" />
                <span>Site Announcement Banner</span>
                {cmsData.announcement?.isActive && (
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                )}
              </button>

              <button
                onClick={() => setCmsSubTab("testimonials")}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer flex items-center gap-1.5 ${
                  cmsSubTab === "testimonials"
                    ? "bg-neutral-950 text-white"
                    : "bg-white border border-neutral-200 text-neutral-700 hover:bg-neutral-50"
                }`}
              >
                <Star className="w-3.5 h-3.5" />
                <span>Creator Proof &amp; Testimonials ({cmsData.testimonials?.length || 0})</span>
              </button>

              <button
                onClick={() => setCmsSubTab("playbooks")}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer flex items-center gap-1.5 ${
                  cmsSubTab === "playbooks"
                    ? "bg-neutral-950 text-white"
                    : "bg-white border border-neutral-200 text-neutral-700 hover:bg-neutral-50"
                }`}
              >
                <Sliders className="w-3.5 h-3.5" />
                <span>Packaging Formulas ({cmsData.playbooks?.length || 0})</span>
              </button>

              <button
                onClick={() => setCmsSubTab("site")}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer flex items-center gap-1.5 ${
                  cmsSubTab === "site"
                    ? "bg-red-600 text-white"
                    : "bg-white border border-neutral-200 text-neutral-700 hover:bg-neutral-50"
                }`}
              >
                <Globe className="w-3.5 h-3.5" />
                <span>Site Copy &amp; Pricing</span>
              </button>
            </div>

            {cmsMessage && (
              <div className="text-xs font-semibold px-3 py-1 rounded-lg bg-emerald-50 text-emerald-800 border border-emerald-200 animate-in fade-in flex items-center gap-1.5">
                <Check className="w-3.5 h-3.5" />
                <span>{cmsMessage}</span>
              </div>
            )}
          </div>

          {/* SUB-TAB: ARTICLES & BLOG EDITOR */}
          {cmsSubTab === "articles" && (
            <div className="space-y-4">
              {!isEditingArticle ? (
                <>
                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-white p-3.5 rounded-xl border border-neutral-200">
                    <div className="flex-1 relative">
                      <Search className="w-4 h-4 absolute left-3 top-2.5 text-neutral-400" />
                      <input
                        type="text"
                        value={articleSearch}
                        onChange={(e) => setArticleSearch(e.target.value)}
                        placeholder="Search articles by title, slug or summary..."
                        className="w-full pl-9 pr-4 py-2 text-xs rounded-lg border border-neutral-200 bg-white focus:outline-none focus:ring-2 focus:ring-red-500"
                      />
                    </div>

                    <div className="flex items-center gap-2 flex-wrap">
                      <select
                        value={articleCategoryFilter}
                        onChange={(e) => setArticleCategoryFilter(e.target.value)}
                        className="text-xs px-2.5 py-2 rounded-lg border border-neutral-200 bg-white text-neutral-700"
                      >
                        <option value="ALL">All Categories</option>
                        <option value="youtube-seo">YouTube SEO</option>
                        <option value="titles-thumbnails">Titles &amp; Thumbnails</option>
                        <option value="competitor-research">Competitor Research</option>
                        <option value="video-strategy">Video Strategy</option>
                      </select>

                      <select
                        value={articleStatusFilter}
                        onChange={(e) => setArticleStatusFilter(e.target.value)}
                        className="text-xs px-2.5 py-2 rounded-lg border border-neutral-200 bg-white text-neutral-700"
                      >
                        <option value="ALL">All Status</option>
                        <option value="PUBLISHED">Published</option>
                        <option value="DRAFT">Drafts</option>
                      </select>

                      <Button
                        size="sm"
                        onClick={() => {
                          setArticleForm({
                            slug: `article-${Date.now()}`,
                            title: "",
                            description: "",
                            category: "YouTube SEO",
                            categorySlug: "youtube-seo",
                            readTime: "5 min read",
                            author: { name: "Aryan Tiwari", role: "Founder & Lead Researcher" },
                            featuredImage: { url: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=1200&q=80", alt: "Cover" },
                            tags: ["YouTube", "CTR", "Packaging"],
                            content: "## The Core Problem\n\nExplain the psychological barrier creators face.\n\n## The Data-Backed Fix\n\n- Step 1: Contrast check\n- Step 2: 48-char mobile hook\n\n> Always test before you film.",
                            isPublished: true
                          })
                          setIsEditingArticle(true)
                        }}
                        className="text-xs font-bold bg-red-600 hover:bg-red-700 text-white gap-1.5 cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Create New Article</span>
                      </Button>
                    </div>
                  </div>

                  {/* Articles Grid / List */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {filteredArticles.map((article: any) => (
                      <Card key={article.slug} className="p-4 bg-white border-neutral-200 shadow-2xs hover:border-neutral-300 transition-all flex flex-col justify-between space-y-3">
                        <div className="space-y-2">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[10px] font-mono font-bold bg-neutral-100 text-neutral-700 px-2 py-0.5 rounded uppercase">
                              {article.category}
                            </span>
                            <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded ${
                              article.isPublished ? "bg-emerald-50 text-emerald-700 border border-emerald-200" : "bg-neutral-100 text-neutral-500"
                            }`}>
                              {article.isPublished ? "PUBLISHED" : "DRAFT"}
                            </span>
                          </div>

                          <h3 className="text-sm font-bold text-neutral-950 line-clamp-2 leading-snug">
                            {article.title}
                          </h3>

                          <p className="text-xs text-neutral-500 line-clamp-2">
                            {article.description}
                          </p>

                          <div className="text-[11px] font-mono text-neutral-400 flex items-center gap-2 pt-1">
                            <span>Slug: /{article.slug}</span>
                            <span>•</span>
                            <span>{article.readTime}</span>
                          </div>
                        </div>

                        <div className="pt-3 border-t border-neutral-100 flex items-center justify-between gap-2">
                          <div className="flex items-center gap-1.5">
                            <button
                              onClick={() => {
                                setArticleForm(article)
                                setIsEditingArticle(true)
                              }}
                              className="px-2.5 py-1 rounded-md bg-neutral-100 hover:bg-neutral-200 text-neutral-800 text-xs font-semibold flex items-center gap-1 transition-colors cursor-pointer"
                            >
                              <Edit3 className="w-3 h-3" />
                              <span>Edit</span>
                            </button>

                            <button
                              onClick={() => handleTogglePublish(article.slug)}
                              className="px-2.5 py-1 rounded-md bg-neutral-100 hover:bg-neutral-200 text-neutral-700 text-xs font-medium transition-colors cursor-pointer"
                            >
                              {article.isPublished ? "Unpublish" : "Publish"}
                            </button>

                            <button
                              onClick={() => handleDeleteArticle(article.slug)}
                              className="p-1 rounded-md text-neutral-400 hover:text-red-600 transition-colors cursor-pointer"
                              title="Delete Article"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>

                          <a
                            href={`/blog/${article.slug}`}
                            target="_blank"
                            rel="noreferrer"
                            className="text-xs font-semibold text-red-600 hover:underline flex items-center gap-1"
                          >
                            <span>Live Page</span>
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        </div>
                      </Card>
                    ))}
                  </div>
                </>
              ) : (
                /* Interactive Article Editor */
                <Card className="p-6 bg-white border-neutral-200 shadow-sm space-y-6 animate-in fade-in">
                  <div className="flex items-center justify-between pb-4 border-b border-neutral-200">
                    <div className="flex items-center gap-2">
                      <FileText className="w-5 h-5 text-red-600" />
                      <h2 className="text-base font-bold text-neutral-950">
                        {articleForm.title ? `Editing: ${articleForm.title}` : "New Article Draft"}
                      </h2>
                    </div>

                    <div className="flex items-center gap-2">
                      <div className="bg-neutral-100 p-0.5 rounded-lg flex items-center text-xs">
                        <button
                          type="button"
                          onClick={() => setEditorMode("write")}
                          className={`px-3 py-1 rounded-md font-semibold transition-all cursor-pointer ${
                            editorMode === "write" ? "bg-white text-neutral-950 shadow-2xs" : "text-neutral-500"
                          }`}
                        >
                          Write Markdown
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditorMode("preview")}
                          className={`px-3 py-1 rounded-md font-semibold transition-all cursor-pointer ${
                            editorMode === "preview" ? "bg-white text-neutral-950 shadow-2xs" : "text-neutral-500"
                          }`}
                        >
                          Live Preview
                        </button>
                      </div>

                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => setIsEditingArticle(false)}
                        className="text-xs cursor-pointer"
                      >
                        Cancel
                      </Button>
                    </div>
                  </div>

                  <form onSubmit={handleSaveArticle} className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-neutral-700 mb-1">
                          Article Title
                        </label>
                        <input
                          type="text"
                          required
                          value={articleForm.title}
                          onChange={(e) => {
                            const title = e.target.value
                            const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")
                            setArticleForm({ ...articleForm, title, slug: articleForm.slug || slug })
                          }}
                          placeholder="e.g. YouTube Thumbnail Size & Mobile Safe Zones"
                          className="w-full px-3 py-2 rounded-xl border border-neutral-300 text-xs focus:outline-none focus:ring-2 focus:ring-red-500"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-neutral-700 mb-1">
                          URL Slug (/blog/[slug])
                        </label>
                        <input
                          type="text"
                          required
                          value={articleForm.slug}
                          onChange={(e) => setArticleForm({ ...articleForm, slug: e.target.value })}
                          placeholder="youtube-thumbnail-size-and-safe-zones"
                          className="w-full px-3 py-2 rounded-xl border border-neutral-300 text-xs font-mono focus:outline-none focus:ring-2 focus:ring-red-500"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-neutral-700 mb-1">
                          Category
                        </label>
                        <select
                          value={articleForm.categorySlug}
                          onChange={(e) => {
                            const catMap: any = {
                              "youtube-seo": "YouTube SEO",
                              "titles-thumbnails": "Titles & Thumbnails",
                              "competitor-research": "Competitor Research",
                              "video-strategy": "Video Strategy"
                            }
                            setArticleForm({
                              ...articleForm,
                              categorySlug: e.target.value,
                              category: catMap[e.target.value] || "YouTube SEO"
                            })
                          }}
                          className="w-full px-3 py-2 rounded-xl border border-neutral-300 text-xs bg-white focus:outline-none focus:ring-2 focus:ring-red-500"
                        >
                          <option value="youtube-seo">YouTube SEO</option>
                          <option value="titles-thumbnails">Titles &amp; Thumbnails</option>
                          <option value="competitor-research">Competitor Research</option>
                          <option value="video-strategy">Video Strategy</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-neutral-700 mb-1">
                          Read Time
                        </label>
                        <input
                          type="text"
                          value={articleForm.readTime}
                          onChange={(e) => setArticleForm({ ...articleForm, readTime: e.target.value })}
                          placeholder="e.g. 6 min read"
                          className="w-full px-3 py-2 rounded-xl border border-neutral-300 text-xs focus:outline-none focus:ring-2 focus:ring-red-500"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-neutral-700 mb-1">
                          Featured Image URL
                        </label>
                        <input
                          type="text"
                          value={articleForm.featuredImage?.url || ""}
                          onChange={(e) => setArticleForm({
                            ...articleForm,
                            featuredImage: { ...articleForm.featuredImage, url: e.target.value }
                          })}
                          placeholder="https://images.unsplash.com/..."
                          className="w-full px-3 py-2 rounded-xl border border-neutral-300 text-xs focus:outline-none focus:ring-2 focus:ring-red-500"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-neutral-700 mb-1">
                        Summary / Meta Description
                      </label>
                      <textarea
                        rows={2}
                        value={articleForm.description}
                        onChange={(e) => setArticleForm({ ...articleForm, description: e.target.value })}
                        placeholder="Concise 150-character summary for Google search results and post card..."
                        className="w-full px-3 py-2 rounded-xl border border-neutral-300 text-xs focus:outline-none focus:ring-2 focus:ring-red-500"
                      />
                    </div>

                    {/* Markdown Editor / Preview Tabs */}
                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <label className="text-xs font-bold uppercase tracking-wider text-neutral-700 flex items-center gap-1.5">
                          <span>Article Content (Markdown)</span>
                        </label>

                        {editorMode === "write" && (
                          <div className="flex items-center gap-1 bg-neutral-100 p-1 rounded-lg">
                            <button
                              type="button"
                              onClick={() => insertMarkdownSyntax("## ")}
                              className="px-2 py-0.5 rounded text-[11px] font-bold text-neutral-700 hover:bg-white"
                              title="H2 Heading"
                            >
                              H2
                            </button>
                            <button
                              type="button"
                              onClick={() => insertMarkdownSyntax("### ")}
                              className="px-2 py-0.5 rounded text-[11px] font-bold text-neutral-700 hover:bg-white"
                              title="H3 Heading"
                            >
                              H3
                            </button>
                            <button
                              type="button"
                              onClick={() => insertMarkdownSyntax("**", "**")}
                              className="px-2 py-0.5 rounded text-[11px] font-bold text-neutral-700 hover:bg-white"
                              title="Bold"
                            >
                              B
                            </button>
                            <button
                              type="button"
                              onClick={() => insertMarkdownSyntax("*", "*")}
                              className="px-2 py-0.5 rounded text-[11px] font-italic text-neutral-700 hover:bg-white"
                              title="Italic"
                            >
                              I
                            </button>
                            <button
                              type="button"
                              onClick={() => insertMarkdownSyntax("> ")}
                              className="px-2 py-0.5 rounded text-[11px] text-neutral-700 hover:bg-white"
                              title="Quote"
                            >
                              &quot;
                            </button>
                            <button
                              type="button"
                              onClick={() => insertMarkdownSyntax("- ")}
                              className="px-2 py-0.5 rounded text-[11px] text-neutral-700 hover:bg-white"
                              title="Bullet"
                            >
                              •
                            </button>
                          </div>
                        )}
                      </div>

                      {editorMode === "write" ? (
                        <textarea
                          id="article-markdown-editor"
                          rows={14}
                          value={articleForm.content}
                          onChange={(e) => setArticleForm({ ...articleForm, content: e.target.value })}
                          placeholder="Write article in Markdown..."
                          className="w-full p-4 rounded-xl border border-neutral-300 text-xs font-mono focus:outline-none focus:ring-2 focus:ring-red-500 bg-neutral-50/50 leading-relaxed"
                        />
                      ) : (
                        <div className="p-5 rounded-xl border border-neutral-200 bg-white min-h-[350px]">
                          {renderMarkdownPreview(articleForm.content)}
                        </div>
                      )}
                    </div>

                    <div className="flex items-center justify-between pt-4 border-t border-neutral-100">
                      <label className="flex items-center gap-2 cursor-pointer text-xs font-bold text-neutral-800">
                        <input
                          type="checkbox"
                          checked={articleForm.isPublished}
                          onChange={(e) => setArticleForm({ ...articleForm, isPublished: e.target.checked })}
                          className="rounded text-red-600 focus:ring-red-500 w-4 h-4 cursor-pointer"
                        />
                        <span>Publish live immediately on /blog</span>
                      </label>

                      <div className="flex items-center gap-2">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => setIsEditingArticle(false)}
                          className="text-xs cursor-pointer"
                        >
                          Cancel
                        </Button>
                        <Button
                          type="submit"
                          size="sm"
                          className="text-xs font-bold bg-red-600 hover:bg-red-700 text-white gap-1.5 cursor-pointer"
                        >
                          <Check className="w-3.5 h-3.5" />
                          <span>Save Article to CMS</span>
                        </Button>
                      </div>
                    </div>
                  </form>
                </Card>
              )}
            </div>
          )}

          {/* SUB-TAB: ANNOUNCEMENT BANNER */}
          {cmsSubTab === "announcement" && (
            <div className="max-w-2xl space-y-6">
              {/* Live Preview Card */}
              <div className="space-y-2">
                <span className="text-xs font-mono font-bold uppercase tracking-wider text-neutral-500">
                  Live Banner Preview (Top of site)
                </span>
                <div className={`p-3.5 rounded-xl text-white flex items-center justify-between gap-3 shadow-xs ${
                  announcementForm.variant === "gradient-red" ? "bg-gradient-to-r from-red-600 to-rose-600" :
                  announcementForm.variant === "dark-slate" ? "bg-neutral-900" :
                  announcementForm.variant === "emerald-success" ? "bg-emerald-600" : "bg-amber-600"
                }`}>
                  <div className="flex items-center gap-2 text-xs font-medium">
                    <span className="px-2 py-0.5 rounded font-mono font-black text-[10px] bg-white text-neutral-900">
                      {announcementForm.badge || "NEW"}
                    </span>
                    <span>{announcementForm.message || "Announcement preview message..."}</span>
                  </div>
                  <span className="text-xs font-bold underline shrink-0 flex items-center gap-1 cursor-pointer">
                    <span>Explore</span>
                    <ArrowRight className="w-3 h-3" />
                  </span>
                </div>
              </div>

              {/* Form Controls */}
              <Card className="p-5 bg-white border-neutral-200 shadow-2xs space-y-4">
                <form onSubmit={handleSaveAnnouncement} className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-neutral-900">Banner Visibility</span>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={announcementForm.isActive}
                        onChange={(e) => setAnnouncementForm({ ...announcementForm, isActive: e.target.checked })}
                        className="sr-only peer"
                      />
                      <div className="w-9 h-5 bg-neutral-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-neutral-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-emerald-600"></div>
                      <span className="ml-2 text-xs font-semibold text-neutral-700">
                        {announcementForm.isActive ? "Active (Shown to Visitors)" : "Disabled (Hidden)"}
                      </span>
                    </label>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-neutral-700 mb-1">
                        Badge Text
                      </label>
                      <input
                        type="text"
                        value={announcementForm.badge}
                        onChange={(e) => setAnnouncementForm({ ...announcementForm, badge: e.target.value })}
                        placeholder="NEW, LIVE, UPDATE"
                        className="w-full px-3 py-2 rounded-xl border border-neutral-300 text-xs font-mono focus:outline-none focus:ring-2 focus:ring-red-500"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-neutral-700 mb-1">
                        Color Theme
                      </label>
                      <select
                        value={announcementForm.variant}
                        onChange={(e) => setAnnouncementForm({ ...announcementForm, variant: e.target.value })}
                        className="w-full px-3 py-2 rounded-xl border border-neutral-300 text-xs bg-white focus:outline-none focus:ring-2 focus:ring-red-500"
                      >
                        <option value="gradient-red">Gradient Crimson (High Urgency)</option>
                        <option value="dark-slate">Deep Slate (Minimalist)</option>
                        <option value="emerald-success">Emerald Green (Success / Milestone)</option>
                        <option value="amber-warning">Amber Warning</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-neutral-700 mb-1">
                      Banner Message
                    </label>
                    <input
                      type="text"
                      required
                      value={announcementForm.message}
                      onChange={(e) => setAnnouncementForm({ ...announcementForm, message: e.target.value })}
                      placeholder="e.g. 1-Click Mobile Feed Safe Zone Simulator is live!"
                      className="w-full px-3 py-2 rounded-xl border border-neutral-300 text-xs focus:outline-none focus:ring-2 focus:ring-red-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-neutral-700 mb-1">
                      Action Destination URL
                    </label>
                    <input
                      type="text"
                      required
                      value={announcementForm.linkUrl}
                      onChange={(e) => setAnnouncementForm({ ...announcementForm, linkUrl: e.target.value })}
                      placeholder="/tools/youtube-feed-preview"
                      className="w-full px-3 py-2 rounded-xl border border-neutral-300 text-xs font-mono focus:outline-none focus:ring-2 focus:ring-red-500"
                    />
                  </div>

                  <div className="pt-2">
                    <Button
                      type="submit"
                      disabled={savingAnnouncement}
                      className="w-full py-2.5 text-xs font-bold bg-neutral-900 hover:bg-neutral-800 text-white cursor-pointer"
                    >
                      {savingAnnouncement ? <RefreshCw className="w-4 h-4 animate-spin" /> : "Save & Update Live Banner"}
                    </Button>
                  </div>
                </form>
              </Card>
            </div>
          )}

          {/* SUB-TAB: CREATOR TESTIMONIALS */}
          {cmsSubTab === "testimonials" && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold text-neutral-950">Creator Social Proof &amp; Testimonials</h3>
                  <p className="text-xs text-neutral-500">Displayed on homepage and pricing to establish trust</p>
                </div>
                <Button
                  size="sm"
                  onClick={() => setIsAddingTestimonial(!isAddingTestimonial)}
                  className="text-xs font-bold bg-red-600 hover:bg-red-700 text-white gap-1.5 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Testimonial</span>
                </Button>
              </div>

              {isAddingTestimonial && (
                <Card className="p-5 bg-white border-neutral-200 shadow-sm space-y-4 animate-in fade-in">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-neutral-900">New Creator Testimonial</h4>
                  <form onSubmit={handleSaveTestimonial} className="space-y-3">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div>
                        <label className="block text-[11px] font-bold text-neutral-700 mb-1">Creator Name</label>
                        <input
                          type="text"
                          required
                          value={testimonialForm.creatorName}
                          onChange={(e) => setTestimonialForm({ ...testimonialForm, creatorName: e.target.value })}
                          placeholder="e.g. Ali Abdaal"
                          className="w-full px-3 py-2 rounded-xl border border-neutral-300 text-xs"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-neutral-700 mb-1">YouTube Handle</label>
                        <input
                          type="text"
                          required
                          value={testimonialForm.channelHandle}
                          onChange={(e) => setTestimonialForm({ ...testimonialForm, channelHandle: e.target.value })}
                          placeholder="@handle"
                          className="w-full px-3 py-2 rounded-xl border border-neutral-300 text-xs font-mono"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-neutral-700 mb-1">Subscriber Count</label>
                        <input
                          type="text"
                          value={testimonialForm.subscriberCount}
                          onChange={(e) => setTestimonialForm({ ...testimonialForm, subscriberCount: e.target.value })}
                          placeholder="450K"
                          className="w-full px-3 py-2 rounded-xl border border-neutral-300 text-xs font-mono"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[11px] font-bold text-neutral-700 mb-1">CTR Lift (Before → After)</label>
                        <div className="flex items-center gap-2">
                          <input
                            type="text"
                            value={testimonialForm.beforeCtr}
                            onChange={(e) => setTestimonialForm({ ...testimonialForm, beforeCtr: e.target.value })}
                            placeholder="3.2%"
                            className="w-1/2 px-3 py-2 rounded-xl border border-neutral-300 text-xs font-mono"
                          />
                          <span className="text-neutral-400">→</span>
                          <input
                            type="text"
                            value={testimonialForm.afterCtr}
                            onChange={(e) => setTestimonialForm({ ...testimonialForm, afterCtr: e.target.value })}
                            placeholder="8.1%"
                            className="w-1/2 px-3 py-2 rounded-xl border border-neutral-300 text-xs font-mono"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-[11px] font-bold text-neutral-700 mb-1">Avatar Image URL</label>
                        <input
                          type="text"
                          value={testimonialForm.avatarUrl}
                          onChange={(e) => setTestimonialForm({ ...testimonialForm, avatarUrl: e.target.value })}
                          placeholder="https://i.pravatar.cc/150?u=..."
                          className="w-full px-3 py-2 rounded-xl border border-neutral-300 text-xs"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-neutral-700 mb-1">Creator Review / Quote</label>
                      <textarea
                        rows={3}
                        required
                        value={testimonialForm.quote}
                        onChange={(e) => setTestimonialForm({ ...testimonialForm, quote: e.target.value })}
                        placeholder="Write the creator review quote..."
                        className="w-full px-3 py-2 rounded-xl border border-neutral-300 text-xs"
                      />
                    </div>

                    <div className="flex items-center justify-end gap-2 pt-2">
                      <Button type="button" variant="outline" size="sm" onClick={() => setIsAddingTestimonial(false)}>
                        Cancel
                      </Button>
                      <Button type="submit" size="sm" className="bg-red-600 hover:bg-red-700 text-white font-bold text-xs">
                        Save Testimonial
                      </Button>
                    </div>
                  </form>
                </Card>
              )}

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {cmsData.testimonials?.map((t: any) => (
                  <Card key={t.id} className="p-4 bg-white border-neutral-200 shadow-2xs space-y-3 flex flex-col justify-between">
                    <div className="space-y-2">
                      <div className="flex items-center gap-3">
                        {t.avatarUrl ? (
                          <img src={t.avatarUrl} alt={t.creatorName || "Creator avatar"} className="w-10 h-10 rounded-full object-cover border border-neutral-200" />
                        ) : (
                          <div className="w-10 h-10 rounded-full bg-neutral-900 text-white flex items-center justify-center font-bold text-xs">
                            {(t.creatorName || "C").slice(0, 2).toUpperCase()}
                          </div>
                        )}
                        <div>
                          <h4 className="text-xs font-bold text-neutral-900">{t.creatorName}</h4>
                          <p className="text-[11px] font-mono text-neutral-400">{t.channelHandle} • {t.subscriberCount}</p>
                        </div>
                      </div>
                      <p className="text-xs text-neutral-600 italic">
                        &quot;{t.quote}&quot;
                      </p>
                    </div>

                    <div className="pt-2 border-t border-neutral-100 flex items-center justify-between">
                      <span className="text-[11px] font-mono font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded">
                        CTR: {t.beforeCtr} → {t.afterCtr}
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setTestimonialForm({ ...t })
                            setIsAddingTestimonial(true)
                          }}
                          className="text-neutral-400 hover:text-neutral-900 cursor-pointer"
                          title="Edit testimonial"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteTestimonial(t.id)}
                          className="text-neutral-400 hover:text-red-600 cursor-pointer"
                          title="Delete testimonial"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            </div>
          )}

          {/* SUB-TAB: PACKAGING FORMULAS */}
          {cmsSubTab === "playbooks" && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold text-neutral-950">Niche Packaging Playbooks</h3>
                  <p className="text-xs text-neutral-500">Core intelligence engine rulebook and viral multiplier benchmarks</p>
                </div>
                <Button
                  size="sm"
                  onClick={() => {
                    setPlaybookForm({
                      id: "",
                      niche: "tech",
                      formulaName: "",
                      multiplier: "5.0x",
                      exampleTitle: "",
                      powerWordsText: "",
                      visualRulesText: ""
                    })
                    setIsEditingPlaybook(!isEditingPlaybook)
                  }}
                  className="text-xs font-bold bg-red-600 hover:bg-red-700 text-white gap-1.5 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>{isEditingPlaybook ? "Close Editor" : "Add Playbook"}</span>
                </Button>
              </div>

              {isEditingPlaybook && (
                <Card className="p-5 bg-white border-neutral-200 shadow-sm space-y-4">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-neutral-900">
                    {playbookForm.id ? "Edit Packaging Playbook" : "New Packaging Playbook"}
                  </h4>
                  <form onSubmit={handleSavePlaybook} className="space-y-3">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div>
                        <label className="block text-[11px] font-bold text-neutral-700 mb-1">Niche</label>
                        <input
                          type="text"
                          required
                          value={playbookForm.niche}
                          onChange={(e) => setPlaybookForm({ ...playbookForm, niche: e.target.value })}
                          placeholder="tech / finance / documentary"
                          className="w-full px-3 py-2 rounded-xl border border-neutral-300 text-xs"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-neutral-700 mb-1">Formula Name</label>
                        <input
                          type="text"
                          required
                          value={playbookForm.formulaName}
                          onChange={(e) => setPlaybookForm({ ...playbookForm, formulaName: e.target.value })}
                          placeholder="e.g. Extreme Comparison (A vs B)"
                          className="w-full px-3 py-2 rounded-xl border border-neutral-300 text-xs"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-neutral-700 mb-1">Multiplier</label>
                        <input
                          type="text"
                          required
                          value={playbookForm.multiplier}
                          onChange={(e) => setPlaybookForm({ ...playbookForm, multiplier: e.target.value })}
                          placeholder="7.8x"
                          className="w-full px-3 py-2 rounded-xl border border-neutral-300 text-xs font-mono"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-neutral-700 mb-1">Example Title</label>
                      <input
                        type="text"
                        required
                        value={playbookForm.exampleTitle}
                        onChange={(e) => setPlaybookForm({ ...playbookForm, exampleTitle: e.target.value })}
                        className="w-full px-3 py-2 rounded-xl border border-neutral-300 text-xs"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[11px] font-bold text-neutral-700 mb-1">Power Words (comma-separated)</label>
                        <input
                          type="text"
                          value={playbookForm.powerWordsText}
                          onChange={(e) => setPlaybookForm({ ...playbookForm, powerWordsText: e.target.value })}
                          placeholder="Tested, Real Truth, 30 Days"
                          className="w-full px-3 py-2 rounded-xl border border-neutral-300 text-xs"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-neutral-700 mb-1">Visual Rules (one per line)</label>
                        <textarea
                          rows={2}
                          value={playbookForm.visualRulesText}
                          onChange={(e) => setPlaybookForm({ ...playbookForm, visualRulesText: e.target.value })}
                          placeholder="Split-screen duality..."
                          className="w-full px-3 py-2 rounded-xl border border-neutral-300 text-xs"
                        />
                      </div>
                    </div>

                    <div className="flex justify-end gap-2">
                      <Button type="button" variant="outline" size="sm" onClick={() => setIsEditingPlaybook(false)}>
                        Cancel
                      </Button>
                      <Button type="submit" size="sm" className="bg-neutral-950 text-white text-xs font-bold">
                        Save Playbook
                      </Button>
                    </div>
                  </form>
                </Card>
              )}

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {cmsData.playbooks?.map((pb: any) => (
                  <Card key={pb.id} className="p-4 bg-white border-neutral-200 shadow-2xs space-y-3 flex flex-col justify-between">
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-mono font-bold bg-neutral-100 text-neutral-800 px-2 py-0.5 rounded uppercase">
                          {pb.niche}
                        </span>
                        <span className="text-[10px] font-mono font-bold text-red-600 bg-red-50 border border-red-200 px-2 py-0.5 rounded">
                          {pb.multiplier} Multiplier
                        </span>
                      </div>

                      <div>
                        <h4 className="text-xs font-bold text-neutral-950">{pb.formulaName}</h4>
                        <p className="text-[11px] font-mono text-neutral-500 italic mt-0.5">
                          &quot;{pb.exampleTitle}&quot;
                        </p>
                      </div>

                      <div className="space-y-1 pt-1">
                        <span className="text-[10px] font-bold uppercase text-neutral-400">Power Words</span>
                        <div className="flex items-center gap-1 flex-wrap">
                          {pb.powerWords?.map((pw: string, i: number) => (
                            <span key={i} className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-neutral-50 border border-neutral-200 text-neutral-700">
                              {pw}
                            </span>
                          ))}
                        </div>
                      </div>

                      <div className="space-y-1 pt-1">
                        <span className="text-[10px] font-bold uppercase text-neutral-400">Visual Clash Rules</span>
                        <ul className="text-[11px] text-neutral-600 space-y-0.5">
                          {pb.visualRules?.map((vr: string, i: number) => (
                            <li key={i} className="flex items-start gap-1">
                              <span className="text-red-500">•</span>
                              <span>{vr}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>

                    <div className="pt-2 border-t border-neutral-100 flex items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setPlaybookForm({
                            id: pb.id,
                            niche: pb.niche || "tech",
                            formulaName: pb.formulaName || "",
                            multiplier: pb.multiplier || "5.0x",
                            exampleTitle: pb.exampleTitle || "",
                            powerWordsText: Array.isArray(pb.powerWords) ? pb.powerWords.join(", ") : "",
                            visualRulesText: Array.isArray(pb.visualRules) ? pb.visualRules.join("\n") : "",
                          })
                          setIsEditingPlaybook(true)
                        }}
                        className="text-neutral-400 hover:text-neutral-900 cursor-pointer"
                        title="Edit playbook"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeletePlaybook(pb.id)}
                        className="text-neutral-400 hover:text-red-600 cursor-pointer"
                        title="Delete playbook"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </Card>
                ))}
              </div>
            </div>
          )}

          {/* SUB-TAB: SITE COPY, DEFAULTS & PRICING */}
          {cmsSubTab === "site" && (
            <div className="space-y-6">
              <Card className="p-5 bg-white border-neutral-200 shadow-2xs space-y-4">
                <div>
                  <h3 className="text-sm font-bold text-neutral-950">Homepage Hero &amp; Workspace Defaults</h3>
                  <p className="text-xs text-neutral-500">Every field here controls live public homepage copy and dashboard example pills immediately.</p>
                </div>
                <form onSubmit={handleSaveSiteConfig} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-[11px] font-bold text-neutral-700 mb-1">Hero Badge</label>
                      <input
                        type="text"
                        value={siteConfigForm.heroBadge || ""}
                        onChange={(e) => setSiteConfigForm({ ...siteConfigForm, heroBadge: e.target.value })}
                        className="w-full px-3 py-2 rounded-xl border border-neutral-300 text-xs font-bold"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-[11px] font-bold text-neutral-700 mb-1">Hero Eyebrow Line</label>
                      <input
                        type="text"
                        value={siteConfigForm.heroEyebrow || ""}
                        onChange={(e) => setSiteConfigForm({ ...siteConfigForm, heroEyebrow: e.target.value })}
                        className="w-full px-3 py-2 rounded-xl border border-neutral-300 text-xs"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="sm:col-span-2">
                      <label className="block text-[11px] font-bold text-neutral-700 mb-1">Hero H1 Headline</label>
                      <input
                        type="text"
                        value={siteConfigForm.heroHeadline || ""}
                        onChange={(e) => setSiteConfigForm({ ...siteConfigForm, heroHeadline: e.target.value })}
                        className="w-full px-3 py-2 rounded-xl border border-neutral-300 text-xs font-semibold"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-neutral-700 mb-1">Primary CTA Label</label>
                      <input
                        type="text"
                        value={siteConfigForm.heroPrimaryCta || ""}
                        onChange={(e) => setSiteConfigForm({ ...siteConfigForm, heroPrimaryCta: e.target.value })}
                        className="w-full px-3 py-2 rounded-xl border border-neutral-300 text-xs"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-bold text-neutral-700 mb-1">Homepage Live Outliers Default Niche</label>
                      <input
                        type="text"
                        value={siteConfigForm.defaultOutlierNiche || "tech"}
                        onChange={(e) => setSiteConfigForm({ ...siteConfigForm, defaultOutlierNiche: e.target.value })}
                        className="w-full px-3 py-2 rounded-xl border border-neutral-300 text-xs font-mono"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-neutral-700 mb-1">Reviews Section Rating (e.g. 4.9)</label>
                      <input
                        type="text"
                        value={siteConfigForm.reviewsRating || "4.9"}
                        onChange={(e) => setSiteConfigForm({ ...siteConfigForm, reviewsRating: e.target.value })}
                        className="w-full px-3 py-2 rounded-xl border border-neutral-300 text-xs font-mono"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-neutral-700 mb-1">Topic Volume Explorer Example Pills (comma-separated)</label>
                    <input
                      type="text"
                      value={siteConfigForm.topicQuickTopicsText || ""}
                      onChange={(e) => setSiteConfigForm({ ...siteConfigForm, topicQuickTopicsText: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-neutral-300 text-xs"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-neutral-700 mb-1">AI Hooks Generator Example Pills (comma-separated)</label>
                    <input
                      type="text"
                      value={siteConfigForm.hooksQuickTopicsText || ""}
                      onChange={(e) => setSiteConfigForm({ ...siteConfigForm, hooksQuickTopicsText: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-neutral-300 text-xs"
                    />
                  </div>

                  <div className="flex justify-end">
                    <Button type="submit" disabled={savingSiteConfig} className="bg-neutral-950 hover:bg-neutral-800 text-white text-xs font-bold cursor-pointer">
                      {savingSiteConfig ? "Saving..." : "Save Homepage & Workspace Settings"}
                    </Button>
                  </div>
                </form>
              </Card>

              <Card className="p-5 bg-white border-neutral-200 shadow-2xs space-y-4">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <div>
                    <h3 className="text-sm font-bold text-neutral-950">Live Pricing Plans Editor</h3>
                    <p className="text-xs text-neutral-500">Edit plan titles, monthly/yearly pricing, CTAs, and features rendered on the homepage.</p>
                  </div>
                </div>

                <form onSubmit={handleSavePricing} className="space-y-4">
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                    {pricingForm.map((tier: any, idx: number) => (
                      <div key={tier.id || idx} className="p-4 rounded-xl border border-neutral-200 bg-neutral-50/50 space-y-3">
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] font-mono font-bold uppercase text-neutral-500">Tier {idx + 1}</span>
                          <label className="flex items-center gap-1.5 text-[11px] font-semibold text-neutral-700 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={Boolean(tier.popular)}
                              onChange={(e) => {
                                const next = [...pricingForm]
                                next[idx] = { ...tier, popular: e.target.checked }
                                setPricingForm(next)
                              }}
                            />
                            <span>Recommended Badge</span>
                          </label>
                        </div>

                        <input
                          type="text"
                          value={tier.name || ""}
                          onChange={(e) => {
                            const next = [...pricingForm]
                            next[idx] = { ...tier, name: e.target.value }
                            setPricingForm(next)
                          }}
                          placeholder="Plan Name"
                          className="w-full px-3 py-1.5 rounded-lg border border-neutral-300 bg-white text-xs font-bold"
                        />

                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <label className="block text-[10px] font-bold text-neutral-500 mb-0.5">Monthly Price</label>
                            <input
                              type="text"
                              value={tier.monthlyPrice || ""}
                              onChange={(e) => {
                                const next = [...pricingForm]
                                next[idx] = { ...tier, monthlyPrice: e.target.value }
                                setPricingForm(next)
                              }}
                              className="w-full px-2.5 py-1.5 rounded-lg border border-neutral-300 bg-white text-xs font-mono"
                            />
                          </div>
                          <div>
                            <label className="block text-[10px] font-bold text-neutral-500 mb-0.5">Yearly Price</label>
                            <input
                              type="text"
                              value={tier.yearlyPrice || ""}
                              onChange={(e) => {
                                const next = [...pricingForm]
                                next[idx] = { ...tier, yearlyPrice: e.target.value }
                                setPricingForm(next)
                              }}
                              className="w-full px-2.5 py-1.5 rounded-lg border border-neutral-300 bg-white text-xs font-mono"
                            />
                          </div>
                        </div>

                        <div>
                          <label className="block text-[10px] font-bold text-neutral-500 mb-0.5">Description</label>
                          <textarea
                            rows={2}
                            value={tier.desc || ""}
                            onChange={(e) => {
                              const next = [...pricingForm]
                              next[idx] = { ...tier, desc: e.target.value }
                              setPricingForm(next)
                            }}
                            className="w-full px-2.5 py-1.5 rounded-lg border border-neutral-300 bg-white text-xs"
                          />
                        </div>

                        <div>
                          <label className="block text-[10px] font-bold text-neutral-500 mb-0.5">Button Label</label>
                          <input
                            type="text"
                            value={tier.cta || ""}
                            onChange={(e) => {
                              const next = [...pricingForm]
                              next[idx] = { ...tier, cta: e.target.value }
                              setPricingForm(next)
                            }}
                            className="w-full px-2.5 py-1.5 rounded-lg border border-neutral-300 bg-white text-xs"
                          />
                        </div>

                        <div>
                          <label className="block text-[10px] font-bold text-neutral-500 mb-0.5">Features (one per line)</label>
                          <textarea
                            rows={4}
                            value={Array.isArray(tier.features) ? tier.features.join("\n") : ""}
                            onChange={(e) => {
                              const next = [...pricingForm]
                              next[idx] = {
                                ...tier,
                                features: e.target.value.split("\n").map((s) => s.trim()).filter(Boolean),
                              }
                              setPricingForm(next)
                            }}
                            className="w-full px-2.5 py-1.5 rounded-lg border border-neutral-300 bg-white text-[11px]"
                          />
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="flex justify-end">
                    <Button type="submit" disabled={savingPricing} className="bg-red-600 hover:bg-red-700 text-white text-xs font-bold cursor-pointer">
                      {savingPricing ? "Publishing..." : "Publish Live Pricing"}
                    </Button>
                  </div>
                </form>
              </Card>
            </div>
          )}
        </div>
      )}

      {/* ─────────────────────────────────────────────────────────────
          TAB: COMMUNITY FEATURE SUGGESTIONS & ROADMAP VOTING
          ───────────────────────────────────────────────────────────── */}
      {activeTab === "suggestions" && (
        <div className="space-y-6">
          {/* Header & Public Roadmap Handoff */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-neutral-200 shadow-2xs">
            <div>
              <h2 className="text-lg font-bold text-neutral-950 flex items-center gap-2">
                <ThumbsUp className="w-5 h-5 text-red-600" />
                <span>Community Feature Suggestions &amp; Roadmap Control</span>
              </h2>
              <p className="text-xs text-neutral-500 mt-1">
                Prioritize product development based on real creator upvotes and feedback.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={fetchAdminSuggestions}
                disabled={loadingSuggestions}
                className="px-3 py-1.5 rounded-xl border border-neutral-200 text-xs font-semibold text-neutral-700 hover:bg-neutral-50 flex items-center gap-1.5 cursor-pointer"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${loadingSuggestions ? "animate-spin" : ""}`} />
                <span>Refresh</span>
              </button>
              <a
                href="/roadmap"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold shadow-xs cursor-pointer"
              >
                <span>View Public Voting Board</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>

          {/* Stats Bar */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <Card className="p-4 border-neutral-200 bg-white shadow-2xs">
              <span className="text-xs text-neutral-500 font-medium">Total Suggestions</span>
              <p className="text-2xl font-black text-neutral-950 mt-1">{adminSuggestions.length}</p>
            </Card>
            <Card className="p-4 border-neutral-200 bg-white shadow-2xs">
              <span className="text-xs text-neutral-500 font-medium">Total Net Upvotes</span>
              <p className="text-2xl font-black text-red-600 mt-1">
                +{adminSuggestions.reduce((acc, s) => acc + (s.score || 0), 0)}
              </p>
            </Card>
            <Card className="p-4 border-neutral-200 bg-white shadow-2xs">
              <span className="text-xs text-neutral-500 font-medium">Planned / In Progress</span>
              <p className="text-2xl font-black text-amber-600 mt-1">
                {adminSuggestions.filter(s => ["planned", "in_progress"].includes(s.status)).length}
              </p>
            </Card>
            <Card className="p-4 border-neutral-200 bg-white shadow-2xs">
              <span className="text-xs text-neutral-500 font-medium">Completed &amp; Live</span>
              <p className="text-2xl font-black text-emerald-600 mt-1">
                {adminSuggestions.filter(s => s.status === "completed").length}
              </p>
            </Card>
          </div>

          {/* Filter Bar */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs">
            <span className="font-bold text-neutral-500 font-mono text-[11px] uppercase mr-1">Status:</span>
            {[
              { id: "all", label: "All Items" },
              { id: "under_review", label: "Under Review" },
              { id: "planned", label: "Planned" },
              { id: "in_progress", label: "In Progress" },
              { id: "completed", label: "Completed" },
              { id: "rejected", label: "Rejected" },
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setSuggestionStatusFilter(tab.id)}
                className={`px-3 py-1 rounded-lg border text-xs font-medium cursor-pointer transition-colors ${
                  suggestionStatusFilter === tab.id
                    ? "bg-neutral-900 text-white border-neutral-900 font-bold"
                    : "bg-white text-neutral-600 border-neutral-200 hover:border-neutral-300"
                }`}
              >
                {tab.label}
              </button>
            ))}
            {adminSuggestions.length > 0 && (
              <button
                type="button"
                onClick={handleClearAllSuggestions}
                className="ml-auto px-3 py-1 rounded-lg border border-red-200 bg-red-50 hover:bg-red-100 text-red-700 text-xs font-bold transition-colors cursor-pointer shrink-0"
              >
                Clear All Suggestions
              </button>
            )}
          </div>

          {/* Suggestions List Table */}
          <div className="space-y-3">
            {adminSuggestions
              .filter(s => suggestionStatusFilter === "all" || s.status === suggestionStatusFilter)
              .sort((a, b) => (b.score || 0) - (a.score || 0))
              .map((item) => (
                <Card key={item.id} className="p-5 border-neutral-200 bg-white shadow-2xs space-y-3">
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                    <div className="flex items-start gap-3.5">
                      <div className="flex flex-col items-center justify-center p-1.5 rounded-xl bg-neutral-50 border border-neutral-200 shrink-0 min-w-[56px]">
                        <button
                          type="button"
                          onClick={() => handleAdminVote(item.id, "up")}
                          className="p-1 rounded hover:bg-neutral-200 text-neutral-500 hover:text-red-600 transition-colors cursor-pointer"
                          title="Upvote (+1)"
                        >
                          <ChevronUp className="w-4 h-4" />
                        </button>
                        <span className="text-sm font-black font-mono text-neutral-950 my-0.5">
                          {item.score > 0 ? `+${item.score}` : item.score}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleAdminVote(item.id, "down")}
                          className="p-1 rounded hover:bg-neutral-200 text-neutral-400 hover:text-neutral-700 transition-colors cursor-pointer"
                          title="Downvote (-1)"
                        >
                          <ChevronDown className="w-4 h-4" />
                        </button>
                        <span className="text-[9px] text-neutral-400 font-mono mt-0.5">
                          {item.upvotes || 0}↑ {item.downvotes || 0}↓
                        </span>
                      </div>

                      <div className="space-y-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-[10px] font-mono font-bold bg-neutral-100 text-neutral-700 px-2 py-0.5 rounded border border-neutral-200">
                            {item.category}
                          </span>
                          <span className="text-xs text-neutral-400 font-mono">
                            By {item.author_name} {item.author_channel && `(${item.author_channel})`}
                          </span>
                          <span className="text-xs text-neutral-300">•</span>
                          <span className="text-xs text-neutral-400 font-mono">
                            {new Date(item.created_at).toLocaleDateString()}
                          </span>
                        </div>
                        <h3 className="text-base font-bold text-neutral-950">{item.title}</h3>
                        <p className="text-xs text-neutral-600 leading-relaxed max-w-3xl">{item.description}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0 self-end sm:self-start">
                      <select
                        value={item.status}
                        onChange={(e) => handleUpdateSuggestionStatus(item.id, e.target.value)}
                        disabled={updatingSuggestionId === item.id}
                        className="px-3 py-1.5 rounded-xl border border-neutral-300 text-xs font-bold bg-neutral-50 text-neutral-800 cursor-pointer focus:outline-none"
                      >
                        <option value="under_review">🟣 Under Review</option>
                        <option value="planned">🔵 Planned</option>
                        <option value="in_progress">🟡 In Progress</option>
                        <option value="completed">🟢 Completed</option>
                        <option value="rejected">⚪ Rejected</option>
                      </select>

                      <button
                        type="button"
                        onClick={() => handleDeleteSuggestion(item.id)}
                        className="p-1.5 rounded-lg border border-neutral-200 text-neutral-400 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                        title="Delete suggestion"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {item.admin_notes && (
                    <div className="p-2.5 rounded-lg bg-neutral-50 border border-neutral-200 text-xs text-neutral-700 flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Sparkles className="w-3.5 h-3.5 text-red-600" />
                        <span><strong>Dev Note:</strong> {item.admin_notes}</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          const note = prompt("Edit PreYT dev note:", item.admin_notes || "")
                          if (note !== null) handleUpdateSuggestionStatus(item.id, item.status, note)
                        }}
                        className="text-[11px] font-bold text-red-600 hover:underline cursor-pointer"
                      >
                        Edit Note
                      </button>
                    </div>
                  )}
                  {!item.admin_notes && (
                    <button
                      type="button"
                      onClick={() => {
                        const note = prompt("Add PreYT dev note (e.g. 'Scheduled for release in v2.4'):")
                        if (note) handleUpdateSuggestionStatus(item.id, item.status, note)
                      }}
                      className="text-[11px] font-semibold text-neutral-500 hover:text-neutral-900 flex items-center gap-1 cursor-pointer"
                    >
                      <Plus className="w-3 h-3" />
                      <span>Add dev note / release target</span>
                    </button>
                  )}
                </Card>
              ))}
            {adminSuggestions.filter(s => suggestionStatusFilter === "all" || s.status === suggestionStatusFilter).length === 0 && (
              <Card className="p-12 text-center bg-white border-neutral-200 shadow-2xs space-y-3 rounded-2xl">
                <div className="w-12 h-12 rounded-xl bg-neutral-100 flex items-center justify-center mx-auto text-neutral-400">
                  <Megaphone className="w-6 h-6" />
                </div>
                <h3 className="text-base font-bold text-neutral-900">No suggestions in this category</h3>
                <p className="text-xs text-neutral-500 max-w-sm mx-auto">
                  All mock suggestions have been cleared. When creators submit feature requests via the Roadmap page, they will appear here with live upvotes and downvotes.
                </p>
              </Card>
            )}
          </div>
        </div>
      )}

      {/* ─────────────────────────────────────────────────────────────
          TAB: CREATOR DASHBOARD FEEDBACK & OPTIONAL CONTACT INBOX
          ───────────────────────────────────────────────────────────── */}
      {activeTab === "feedback" && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-neutral-200 shadow-2xs">
            <div>
              <h2 className="text-lg font-bold text-neutral-950 flex items-center gap-2">
                <MessageSquarePlus className="w-5 h-5 text-red-600" />
                <span>In-Dashboard Creator Feedback Inbox</span>
              </h2>
              <p className="text-xs text-neutral-500 mt-1">
                Every quick reaction, selected reason, freeform note, and optional follow-up contact from the creator dashboard — synced with SMTP email alerts.
              </p>
            </div>
            <button
              type="button"
              onClick={fetchAdminFeedback}
              disabled={loadingFeedback}
              className="px-3 py-1.5 rounded-xl border border-neutral-200 text-xs font-semibold text-neutral-700 hover:bg-neutral-50 flex items-center gap-1.5 cursor-pointer self-start sm:self-auto"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loadingFeedback ? "animate-spin" : ""}`} />
              <span>Refresh Feedback</span>
            </button>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <Card className="p-4 border-neutral-200 bg-white shadow-2xs">
              <span className="text-xs text-neutral-500 font-medium">Total Feedback</span>
              <p className="text-2xl font-black text-neutral-950 mt-1">{adminFeedback.length}</p>
            </Card>
            <Card className="p-4 border-neutral-200 bg-white shadow-2xs">
              <span className="text-xs text-neutral-500 font-medium">Unread / New</span>
              <p className="text-2xl font-black text-red-600 mt-1">
                {adminFeedback.filter((f) => f.status === "new").length}
              </p>
            </Card>
            <Card className="p-4 border-neutral-200 bg-white shadow-2xs">
              <span className="text-xs text-neutral-500 font-medium">Helpful / Spot On</span>
              <p className="text-2xl font-black text-emerald-600 mt-1">
                {adminFeedback.filter((f) => f.sentiment === "helpful").length}
              </p>
            </Card>
            <Card className="p-4 border-neutral-200 bg-white shadow-2xs">
              <span className="text-xs text-neutral-500 font-medium">Okay to Contact</span>
              <p className="text-2xl font-black text-amber-600 mt-1">
                {adminFeedback.filter((f) => f.contact_opt_in && (f.contact_email || f.channel_handle)).length}
              </p>
            </Card>
          </div>

          {Array.isArray(feedbackStats.top_reasons) && feedbackStats.top_reasons.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 bg-white p-4 rounded-2xl border border-neutral-200">
              <span className="text-[11px] font-bold uppercase tracking-wider text-neutral-500 mr-1">
                Top Chosen Reasons:
              </span>
              {feedbackStats.top_reasons.map((item: any) => (
                <span
                  key={item.label}
                  className="px-2.5 py-1 rounded-full bg-neutral-100 border border-neutral-200 text-xs font-medium text-neutral-800"
                >
                  {item.label} <strong className="text-red-600 ml-1">×{item.count}</strong>
                </span>
              ))}
            </div>
          )}

          <div className="flex flex-wrap items-center gap-2 text-xs">
            <select
              value={feedbackPlacementFilter}
              onChange={(e) => setFeedbackPlacementFilter(e.target.value)}
              className="px-3 py-1.5 rounded-xl border border-neutral-200 bg-white text-xs font-semibold text-neutral-700"
            >
              <option value="all">All Dashboard Locations</option>
              <option value="analysis_verdict">Analysis Verdict</option>
              <option value="overview_pulse">Overview Pulse</option>
              <option value="discover_hub">Discover Hub</option>
              <option value="channel_calibration">My Channel Benchmarks</option>
              <option value="topbar_quick">Header / Sidebar Quick Modal</option>
            </select>

            <select
              value={feedbackStatusFilter}
              onChange={(e) => setFeedbackStatusFilter(e.target.value)}
              className="px-3 py-1.5 rounded-xl border border-neutral-200 bg-white text-xs font-semibold text-neutral-700"
            >
              <option value="all">All Statuses</option>
              <option value="new">New</option>
              <option value="reviewed">Reviewed</option>
              <option value="resolved">Resolved</option>
            </select>
          </div>

          <div className="space-y-3">
            {adminFeedback
              .filter((item) => feedbackPlacementFilter === "all" || item.placement === feedbackPlacementFilter)
              .filter((item) => feedbackStatusFilter === "all" || item.status === feedbackStatusFilter)
              .map((item) => (
                <Card key={item.id} className="p-5 border-neutral-200 bg-white shadow-2xs space-y-3">
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                    <div className="space-y-2 flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full border ${
                            item.sentiment === "helpful"
                              ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                              : item.sentiment === "mixed"
                                ? "bg-amber-50 text-amber-800 border-amber-200"
                                : item.sentiment === "needs_work"
                                  ? "bg-red-50 text-red-700 border-red-200"
                                  : "bg-neutral-900 text-white border-neutral-900"
                          }`}
                        >
                          {item.sentiment}
                        </span>
                        <span className="text-[10px] font-mono font-bold bg-neutral-100 text-neutral-700 px-2 py-0.5 rounded border border-neutral-200">
                          {item.placement}
                        </span>
                        {item.context_label && (
                          <span className="text-[11px] font-mono text-neutral-500">
                            {item.context_label}
                          </span>
                        )}
                        <span
                          className={`text-[10px] font-mono px-2 py-0.5 rounded border ${
                            item.email_delivered
                              ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                              : "bg-neutral-50 text-neutral-500 border-neutral-200"
                          }`}
                        >
                          {item.email_delivered
                            ? `Email sent (${item.email_provider || "smtp"})`
                            : "Stored in Admin"}
                        </span>
                        <span className="text-xs text-neutral-400 font-mono">
                          {new Date(item.created_at).toLocaleString()}
                        </span>
                      </div>

                      {Array.isArray(item.reasons) && item.reasons.length > 0 && (
                        <div className="flex flex-wrap gap-1.5">
                          {item.reasons.map((r: string) => (
                            <span
                              key={r}
                              className="px-2 py-0.5 rounded-md bg-red-50/70 border border-red-100 text-[11px] font-medium text-red-800"
                            >
                              {r}
                            </span>
                          ))}
                        </div>
                      )}

                      {item.message ? (
                        <p className="text-sm text-neutral-800 leading-relaxed whitespace-pre-wrap">
                          {item.message}
                        </p>
                      ) : (
                        <p className="text-xs text-neutral-400 italic">
                          Quick one-tap reaction (no extra written note).
                        </p>
                      )}

                      <div className="flex flex-wrap items-center gap-3 text-xs text-neutral-500 pt-1">
                        <span>
                          From: <strong className="text-neutral-800">{item.author_name || "Creator"}</strong>
                        </span>
                        {item.channel_handle && (
                          <span className="font-mono text-neutral-700">{item.channel_handle}</span>
                        )}
                        {item.contact_email && (
                          <a
                            href={`mailto:${item.contact_email}?subject=${encodeURIComponent("Re: Your PreYT Feedback")}`}
                            className="inline-flex items-center gap-1 font-semibold text-red-600 hover:underline"
                          >
                            <Mail className="w-3.5 h-3.5" />
                            <span>Reply to {item.contact_email}</span>
                          </a>
                        )}
                        {item.contact_opt_in && (
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200">
                            Follow-up OK
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <select
                        value={item.status}
                        onChange={(e) => handleUpdateFeedbackStatus(item.id, e.target.value)}
                        disabled={updatingFeedbackId === item.id}
                        className="px-3 py-1.5 rounded-xl border border-neutral-300 text-xs font-bold bg-neutral-50 text-neutral-800 cursor-pointer"
                      >
                        <option value="new">🔴 New</option>
                        <option value="reviewed">🟡 Reviewed</option>
                        <option value="resolved">🟢 Resolved</option>
                      </select>

                      <button
                        type="button"
                        onClick={() => handleDeleteFeedback(item.id)}
                        className="p-1.5 rounded-lg border border-neutral-200 text-neutral-400 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                        title="Delete feedback"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </Card>
              ))}

            {adminFeedback
              .filter((item) => feedbackPlacementFilter === "all" || item.placement === feedbackPlacementFilter)
              .filter((item) => feedbackStatusFilter === "all" || item.status === feedbackStatusFilter).length === 0 && (
              <Card className="p-12 text-center bg-white border-neutral-200 shadow-2xs space-y-2 rounded-2xl">
                <MessageSquarePlus className="w-7 h-7 text-neutral-400 mx-auto" />
                <h3 className="text-base font-bold text-neutral-900">No creator feedback yet</h3>
                <p className="text-xs text-neutral-500 max-w-md mx-auto">
                  When creators tap any feedback prompt across Overview, Analysis Verdict, Discover, Channel, or the Header button, it appears here immediately and emails your inbox.
                </p>
              </Card>
            )}
          </div>
        </div>
      )}

            {/* ─────────────────────────────────────────────────────────────
          TAB 2: LIVE VISITORS (TELEMETRY)
          ───────────────────────────────────────────────────────────── */}
      {activeTab === "visitors" && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-white p-3.5 rounded-xl border border-neutral-200">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-neutral-700 uppercase">Filters:</span>
              <select
                value={visitorCountryFilter}
                onChange={(e) => setVisitorCountryFilter(e.target.value)}
                className="text-xs px-2.5 py-1.5 rounded-lg border border-neutral-200 bg-white"
              >
                <option value="ALL">All Countries</option>
                <option value="IN">India (IN)</option>
                <option value="US">United States (US)</option>
                <option value="GB">United Kingdom (GB)</option>
                <option value="CA">Canada (CA)</option>
                <option value="DE">Germany (DE)</option>
              </select>

              <select
                value={visitorDeviceFilter}
                onChange={(e) => setVisitorDeviceFilter(e.target.value)}
                className="text-xs px-2.5 py-1.5 rounded-lg border border-neutral-200 bg-white"
              >
                <option value="ALL">All Devices</option>
                <option value="desktop">Desktop</option>
                <option value="mobile">Mobile</option>
              </select>
            </div>

            <div className="text-xs font-mono text-neutral-500">
              Showing {filteredVisits.length} of {telemetry.total_visits} recorded sessions
            </div>
          </div>

          <Card className="bg-white border-neutral-200 shadow-2xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-neutral-200 bg-neutral-50/70 text-neutral-500 font-mono text-[11px] uppercase tracking-wider">
                    <th className="py-3 px-4">Visitor / IP</th>
                    <th className="py-3 px-4">Location</th>
                    <th className="py-3 px-4">Path Landed</th>
                    <th className="py-3 px-4">Referrer Source</th>
                    <th className="py-3 px-4">Device / OS</th>
                    <th className="py-3 px-4 text-right">Timestamp</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100">
                  {filteredVisits.length > 0 ? (
                    filteredVisits.map((v: any, i: number) => (
                      <tr key={v.id || i} className="hover:bg-neutral-50/80 transition-colors">
                        <td className="py-3 px-4 font-mono font-medium text-neutral-900">
                          {v.ip_address || "Anonymous"}
                          {v.user_email && (
                            <span className="block text-[11px] text-red-600 font-sans">{v.user_email}</span>
                          )}
                        </td>
                        <td className="py-3 px-4">
                          <span className="font-semibold text-neutral-900">{v.country}</span>
                          {v.city && <span className="text-neutral-500 text-[11px] block">{v.city}</span>}
                        </td>
                        <td className="py-3 px-4 font-mono text-neutral-700">
                          {v.path}
                        </td>
                        <td className="py-3 px-4">
                          <span className={`px-2 py-0.5 rounded font-mono text-[10px] font-bold ${
                            v.referrer?.includes("reddit") ? "bg-orange-50 text-orange-700 border border-orange-200" :
                            v.referrer?.includes("youtube") ? "bg-red-50 text-red-700 border border-red-200" :
                            v.referrer === "Direct" ? "bg-neutral-100 text-neutral-600" : "bg-blue-50 text-blue-700"
                          }`}>
                            {v.referrer}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-neutral-600 flex items-center gap-1.5">
                          {v.device_type === "mobile" ? <Smartphone className="w-3.5 h-3.5" /> : <Laptop className="w-3.5 h-3.5" />}
                          <span>{v.browser} on {v.os}</span>
                        </td>
                        <td className="py-3 px-4 text-right font-mono text-neutral-400 text-[11px]">
                          {v.created_at ? new Date(v.created_at).toLocaleTimeString() : "Just now"}
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={6} className="py-8 text-center text-neutral-400 font-mono text-xs">
                        No visits matching current filters.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </Card>

          <Card className="p-5 bg-white border-neutral-200 shadow-2xs space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Youtube className="w-4 h-4 text-red-600 fill-red-600" />
                <h3 className="text-sm font-bold text-neutral-950">YouTube API Quota Guard</h3>
              </div>
              <span className={`px-2 py-0.5 rounded font-mono text-[10px] font-bold ${
                (quotaData?.quota?.units_used_today || 0) > 8000
                  ? "bg-amber-100 text-amber-800"
                  : "bg-emerald-50 text-emerald-700 border border-emerald-200"
              }`}>
                {(quotaData?.quota?.units_used_today || 0) > 8000 ? "Quota Warning" : "Healthy"}
              </span>
            </div>
            <div className="space-y-2 text-xs font-mono">
              <div className="flex justify-between py-1 border-b border-neutral-100">
                <span className="text-neutral-500">Daily Quota Budget</span>
                <span className="font-bold text-neutral-900">10,000 units</span>
              </div>
              <div className="flex justify-between py-1 border-b border-neutral-100">
                <span className="text-neutral-500">Units Consumed Today</span>
                <span className="font-bold text-neutral-900">{quotaData?.quota?.units_used_today || 0} units</span>
              </div>
              <div className="flex justify-between py-1 border-b border-neutral-100">
                <span className="text-neutral-500">Quota Remaining</span>
                <span className="font-bold text-emerald-600">{10000 - (quotaData?.quota?.units_used_today || 0)} units</span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-neutral-500">Proxy Cache TTL</span>
                <span className="font-bold text-neutral-900">15m – 60m (Zero-Loss)</span>
              </div>
            </div>
            <div className="pt-2 border-t border-neutral-100 flex items-center justify-between">
              <span className="text-[10px] text-neutral-400 font-mono">Google Quota Policy</span>
              <a
                href={quotaData?.thresholds?.quota_extension_url || "https://support.google.com/youtube/contact/yt_api_form"}
                target="_blank"
                rel="noreferrer"
                className="text-[11px] font-bold text-red-600 hover:underline inline-flex items-center gap-1 cursor-pointer"
              >
                <span>Apply for Extension</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </Card>
        </div>
      )}

      {/* ─────────────────────────────────────────────────────────────
          TAB 3: REGISTERED CREATORS & LEADS
          ───────────────────────────────────────────────────────────── */}
      {activeTab === "users" && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-white p-3.5 rounded-xl border border-neutral-200">
            <div className="flex-1 relative">
              <Search className="w-4 h-4 absolute left-3 top-2.5 text-neutral-400" />
              <input
                type="text"
                value={userSearch}
                onChange={(e) => setUserSearch(e.target.value)}
                placeholder="Search creators by email, name or channel handle..."
                className="w-full pl-9 pr-4 py-2 text-xs rounded-lg border border-neutral-200 bg-white focus:outline-none focus:ring-2 focus:ring-red-500"
              />
            </div>

            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={handleExportUsersCSV}
                className="text-xs font-semibold gap-1.5 border-neutral-300 hover:bg-neutral-100 cursor-pointer"
              >
                <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-600" />
                <span>Export CSV</span>
              </Button>

              <Button
                variant="outline"
                size="sm"
                onClick={handleExportUsersJSON}
                className="text-xs font-semibold gap-1.5 border-neutral-300 hover:bg-neutral-100 cursor-pointer"
              >
                <FileJson className="w-3.5 h-3.5 text-blue-600" />
                <span>Export JSON</span>
              </Button>

              <Button
                variant="outline"
                size="sm"
                onClick={handleCopyAllUserEmails}
                className="text-xs font-semibold gap-1.5 border-neutral-300 hover:bg-neutral-100 cursor-pointer"
              >
                <Copy className="w-3.5 h-3.5 text-orange-600" />
                <span>{copiedAllEmails ? "Copied All!" : "Copy All Emails"}</span>
              </Button>
            </div>
          </div>

          <Card className="bg-white border-neutral-200 shadow-2xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-neutral-200 bg-neutral-50/70 text-neutral-500 font-mono text-[11px] uppercase tracking-wider">
                    <th className="py-3 px-4">Creator / Email</th>
                    <th className="py-3 px-4">Connected Channel</th>
                    <th className="py-3 px-4">Audience Size</th>
                    <th className="py-3 px-4">Plan &amp; Status</th>
                    <th className="py-3 px-4">Joined Date</th>
                    <th className="py-3 px-4 text-right">Actions &amp; Outreach</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100">
                  {filteredUsers.length > 0 ? (
                    filteredUsers.map((u: any) => (
                      <tr key={u.id} className="hover:bg-neutral-50/80 transition-colors">
                        <td className="py-3 px-4">
                          <span className="font-bold text-neutral-900 block">{u.full_name || "YouTube Creator"}</span>
                          <div className="flex items-center gap-1.5 mt-0.5">
                            <span className="text-neutral-500 font-mono text-[11px]">{u.email}</span>
                            {u.country && (
                              <span className="px-1.5 py-0.2 rounded font-mono text-[9px] font-bold bg-neutral-100 text-neutral-600 border border-neutral-200">
                                {u.country}
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          {u.connected_channel ? (
                            <div className="flex items-center gap-2.5">
                              {u.connected_channel.avatar ? (
                                <img src={u.connected_channel.avatar} alt={u.connected_channel.name || "Connected channel avatar"} className="w-7 h-7 rounded-full object-cover border" />
                              ) : (
                                <div className="w-7 h-7 rounded-full bg-red-100 text-red-600 flex items-center justify-center font-bold text-[10px]">YT</div>
                              )}
                              <div>
                                <span className="font-bold text-neutral-900 text-xs block">{u.connected_channel.name}</span>
                                <span className="text-[11px] font-mono text-neutral-500">{u.connected_channel.handle}</span>
                              </div>
                            </div>
                          ) : (
                            <span className="text-neutral-400 font-mono text-[11px]">No channel connected</span>
                          )}
                        </td>
                        <td className="py-3 px-4 font-mono">
                          {u.connected_channel?.subscribers ? (
                            <div>
                              <span className="font-bold text-neutral-900">{Number(u.connected_channel.subscribers).toLocaleString()} subs</span>
                              <span className="text-neutral-400 text-[10px] block">{Number(u.connected_channel.views || 0).toLocaleString()} views</span>
                            </div>
                          ) : (
                            <span className="text-neutral-400 text-[11px]">—</span>
                          )}
                        </td>
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <select
                              value={u.plan_tier || "free"}
                              disabled={updatingUserId === u.email}
                              onChange={(e) => handleUpdateUser(u.email, { plan_tier: e.target.value })}
                              className="px-2 py-0.5 rounded border border-neutral-200 bg-white font-mono text-[10px] font-bold text-neutral-800 uppercase cursor-pointer"
                            >
                              <option value="free">FREE</option>
                              <option value="pro">PRO</option>
                              <option value="agency">AGENCY</option>
                            </select>
                            <button
                              type="button"
                              disabled={updatingUserId === u.email}
                              onClick={() => handleUpdateUser(u.email, { is_verified: !u.is_verified })}
                              className={`px-2 py-0.5 rounded font-mono text-[10px] font-bold border cursor-pointer ${
                                u.is_verified !== false
                                  ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                                  : "bg-amber-50 text-amber-700 border-amber-200"
                              }`}
                              title="Toggle creator verification status"
                            >
                              {u.is_verified !== false ? "Verified" : "Unverified"}
                            </button>
                          </div>
                        </td>
                        <td className="py-3 px-4 font-mono text-neutral-400 text-[11px]">
                          {u.created_at ? new Date(u.created_at).toLocaleDateString() : "Recent"}
                        </td>
                        <td className="py-3 px-4 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              type="button"
                              onClick={() => handleCopyUserEmail(u.email)}
                              className="p-1.5 rounded-lg border border-neutral-200 hover:bg-neutral-100 text-neutral-600 transition-colors cursor-pointer"
                              title="Copy Email Address"
                            >
                              {copiedUserEmail === u.email ? (
                                <Check className="w-3.5 h-3.5 text-emerald-600" />
                              ) : (
                                <Copy className="w-3.5 h-3.5 text-neutral-500" />
                              )}
                            </button>
                            <a
                              href={`mailto:${u.email}?subject=${encodeURIComponent("PreYT Creator Support - Quick question about your channel")}&body=${encodeURIComponent(`Hi ${u.full_name || "Creator"},

I noticed you signed up for PreYT for your channel ${u.connected_channel?.name || ""}.

We recently rolled out our new Packaging Performance Predictor, Live Feed Simulator, and Niche Outliers.

I'd love to hear: how was your experience, and is there anything specific we can build to help your channel grow faster?

Best regards,
Aryan
Founder, PreYT
https://preyt.integralgroups.in`)}`}
                              className="px-2.5 py-1 rounded-lg bg-red-600 hover:bg-red-700 text-white text-[11px] font-bold inline-flex items-center gap-1 transition-colors shadow-2xs cursor-pointer"
                            >
                              <Mail className="w-3 h-3" />
                              <span>Email</span>
                            </a>
                            <button
                              type="button"
                              disabled={updatingUserId === u.email}
                              onClick={() => handleDeleteUser(u.email)}
                              className="p-1.5 rounded-lg border border-neutral-200 hover:bg-red-50 hover:border-red-200 text-neutral-400 hover:text-red-600 transition-colors cursor-pointer"
                              title="Remove user from registry"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={6} className="py-8 text-center text-neutral-400 font-mono text-xs">
                        No registered users found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </Card>

          <Card className="p-5 bg-white border-neutral-200 shadow-2xs space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Youtube className="w-4 h-4 text-red-600 fill-red-600" />
                <h3 className="text-sm font-bold text-neutral-950">YouTube API Quota Guard</h3>
              </div>
              <span className={`px-2 py-0.5 rounded font-mono text-[10px] font-bold ${
                (quotaData?.quota?.units_used_today || 0) > 8000
                  ? "bg-amber-100 text-amber-800"
                  : "bg-emerald-50 text-emerald-700 border border-emerald-200"
              }`}>
                {(quotaData?.quota?.units_used_today || 0) > 8000 ? "Quota Warning" : "Healthy"}
              </span>
            </div>
            <div className="space-y-2 text-xs font-mono">
              <div className="flex justify-between py-1 border-b border-neutral-100">
                <span className="text-neutral-500">Daily Quota Budget</span>
                <span className="font-bold text-neutral-900">10,000 units</span>
              </div>
              <div className="flex justify-between py-1 border-b border-neutral-100">
                <span className="text-neutral-500">Units Consumed Today</span>
                <span className="font-bold text-neutral-900">{quotaData?.quota?.units_used_today || 0} units</span>
              </div>
              <div className="flex justify-between py-1 border-b border-neutral-100">
                <span className="text-neutral-500">Quota Remaining</span>
                <span className="font-bold text-emerald-600">{10000 - (quotaData?.quota?.units_used_today || 0)} units</span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-neutral-500">Proxy Cache TTL</span>
                <span className="font-bold text-neutral-900">15m – 60m (Zero-Loss)</span>
              </div>
            </div>
            <div className="pt-2 border-t border-neutral-100 flex items-center justify-between">
              <span className="text-[10px] text-neutral-400 font-mono">Google Quota Policy</span>
              <a
                href={quotaData?.thresholds?.quota_extension_url || "https://support.google.com/youtube/contact/yt_api_form"}
                target="_blank"
                rel="noreferrer"
                className="text-[11px] font-bold text-red-600 hover:underline inline-flex items-center gap-1 cursor-pointer"
              >
                <span>Apply for Extension</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </Card>
        </div>
      )}

      {/* ─────────────────────────────────────────────────────────────
          TAB: CREATOR INTELLIGENCE & OUTREACH STUDIO (OWNER ONLY)
          ───────────────────────────────────────────────────────────── */}
      {activeTab === "creator_intel" && <AdminCreatorIntelligencePanel />}

      {/* ─────────────────────────────────────────────────────────────
          TAB 4: CHANNEL INSPECTOR
          ───────────────────────────────────────────────────────────── */}
      {activeTab === "inspector" && (
        <div className="space-y-4 max-w-3xl">
          <Card className="p-5 bg-white border-neutral-200 shadow-2xs space-y-4">
            <div>
              <h3 className="text-sm font-bold text-neutral-950">Live YouTube Channel Inspector</h3>
              <p className="text-xs text-neutral-500">Query any channel in real-time via YouTube Data API v3</p>
            </div>

            <div className="flex gap-2">
              <input
                type="text"
                value={inspectQuery}
                onChange={(e) => setInspectQuery(e.target.value)}
                placeholder="Enter YouTube handle or URL (e.g. @MrBeast, @Veritasium)"
                className="flex-1 px-4 py-2.5 rounded-xl border border-neutral-300 text-xs focus:outline-none focus:ring-2 focus:ring-red-500"
                onKeyDown={(e) => e.key === "Enter" && handleLookupChannel()}
              />
              <Button
                onClick={() => handleLookupChannel()}
                disabled={inspecting || !inspectQuery.trim()}
                className="bg-neutral-900 hover:bg-neutral-800 text-white font-bold text-xs cursor-pointer"
              >
                {inspecting ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : "Inspect Live"}
              </Button>
            </div>

            {inspectError && (
              <div className="p-3 rounded-lg bg-red-50 text-red-700 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{inspectError}</span>
              </div>
            )}
          </Card>

          {inspectResult && inspectResult.channel && (
            <Card className="p-6 bg-white border-neutral-200 shadow-2xs space-y-5 animate-in fade-in">
              <div className="flex items-center gap-4">
                <img
                  src={inspectResult.channel.avatarUrl}
                  alt={inspectResult.channel.title || "Inspected channel avatar"}
                  className="w-16 h-16 rounded-full object-cover border-2 border-red-500 shadow-xs"
                />
                <div>
                  <h4 className="text-base font-extrabold text-neutral-950">{inspectResult.channel.title}</h4>
                  <p className="text-xs font-mono text-neutral-500">{inspectResult.channel.handle}</p>
                  <p className="text-xs font-mono font-bold text-red-600 mt-1">
                    {Number(inspectResult.channel.subscriberCount || 0).toLocaleString()} Subscribers • {Number(inspectResult.channel.videoCount || 0).toLocaleString()} Videos
                  </p>
                </div>
              </div>

              {inspectResult.channel.recentVideos && inspectResult.channel.recentVideos.length > 0 && (
                <div className="space-y-2 pt-3 border-t border-neutral-100">
                  <h5 className="text-xs font-bold uppercase tracking-wider text-neutral-700">Recent Uploads Packaging</h5>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {inspectResult.channel.recentVideos.slice(0, 4).map((v: any, i: number) => (
                      <div key={i} className="p-2.5 rounded-lg border border-neutral-200 bg-neutral-50 flex gap-2.5">
                        <img src={v.thumbnailUrl} alt={v.title || "Video thumbnail"} className="w-24 aspect-video object-cover rounded shrink-0" />
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-neutral-900 line-clamp-2">{v.title}</p>
                          <p className="text-[10px] font-mono text-neutral-400 mt-1">{v.publishedAt?.split("T")[0]}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </Card>
          )}
        </div>
      )}

      {/* ─────────────────────────────────────────────────────────────
          TAB 5: NICHE OUTLIERS
          ───────────────────────────────────────────────────────────── */}
      {activeTab === "outliers" && (
        <div className="space-y-4">
          <div className="flex items-center gap-2 overflow-x-auto pb-2">
            {[
              { id: "tech", label: "Tech" },
              { id: "gaming", label: "Gaming" },
              { id: "documentary", label: "Video Essays" },
              { id: "finance", label: "Finance" },
              { id: "cooking", label: "Cooking" },
              { id: "fitness", label: "Fitness" },
              { id: "entertainment", label: "Entertainment" },
              { id: "education", label: "Education" }
            ].map((n) => (
              <button
                key={n.id}
                onClick={() => fetchNicheOutliers(n.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                  outlierNiche === n.id
                    ? "bg-red-600 text-white shadow-2xs"
                    : "bg-white border border-neutral-200 text-neutral-700 hover:bg-neutral-50"
                }`}
              >
                {n.label}
              </button>
            ))}
          </div>

          {loadingOutliers ? (
            <div className="p-12 text-center">
              <RefreshCw className="w-6 h-6 animate-spin text-red-600 mx-auto" />
              <p className="text-xs text-neutral-400 mt-2 font-mono">Querying live outlier viral signals...</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {outliers.map((o: any) => (
                <Card key={o.video_id} className="bg-white border-neutral-200 overflow-hidden shadow-2xs flex flex-col justify-between">
                  <div>
                    <div className="aspect-video relative bg-neutral-100">
                      <img src={o.thumbnail_url} alt={o.title || "Outlier video thumbnail"} className="w-full h-full object-cover" />
                      <div className="absolute top-2 right-2 px-2 py-0.5 rounded bg-red-600 text-white font-mono text-[10px] font-bold">
                        {Number(o.outlier_ratio).toFixed(1)}x Viral
                      </div>
                    </div>
                    <div className="p-3 space-y-1">
                      <h4 className="text-xs font-bold text-neutral-900 line-clamp-2">{o.title}</h4>
                      <p className="text-[11px] font-mono text-neutral-500">
                        {o.channel_name} · {Number(o.video_views).toLocaleString()} views
                      </p>
                    </div>
                  </div>
                  <div className="p-3 pt-0">
                    <a
                      href={`https://youtube.com/watch?v=${o.video_id}`}
                      target="_blank"
                      rel="noreferrer"
                      className="w-full py-1.5 rounded-lg bg-neutral-50 hover:bg-neutral-100 text-neutral-700 text-[11px] font-semibold flex items-center justify-center gap-1"
                    >
                      <span>Inspect Packaging</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ─────────────────────────────────────────────────────────────
          TAB 6: SYSTEM & DATABASE HEALTH
          ───────────────────────────────────────────────────────────── */}
      {activeTab === "health" && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 max-w-6xl">
          <Card className="p-5 bg-white border-neutral-200 shadow-2xs space-y-3">
            <div className="flex items-center gap-2">
              <Server className="w-4 h-4 text-emerald-600" />
              <h3 className="text-sm font-bold text-neutral-950">Live Persistent Storage</h3>
            </div>
            <div className="space-y-2 text-xs font-mono">
              <div className="flex justify-between py-1 border-b border-neutral-100">
                <span className="text-neutral-500">CMS Store Status</span>
                <span className="font-bold text-neutral-900">
                  {health?.storage?.cms?.exists ? `Active (${health.storage.cms.sizeBytes}B)` : "Initialized"}
                </span>
              </div>
              <div className="flex justify-between py-1 border-b border-neutral-100">
                <span className="text-neutral-500">Registered Users Store</span>
                <span className="font-bold text-neutral-900">{health?.storage?.users?.count ?? (users.total_registered || userList.length || 0)} accounts</span>
              </div>
              <div className="flex justify-between py-1 border-b border-neutral-100">
                <span className="text-neutral-500">Visitor Telemetry Log</span>
                <span className="font-bold text-neutral-900">{health?.storage?.visitors?.count ?? telemetry.total_visits ?? 0} events</span>
              </div>
              <div className="flex justify-between py-1 border-b border-neutral-100">
                <span className="text-neutral-500">Creator Feedback &amp; Ideas</span>
                <span className="font-bold text-neutral-900">
                  {health?.storage?.feedback?.count ?? 0} feedback · {health?.storage?.suggestions?.count ?? 0} roadmap
                </span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-neutral-500">Connected Channels</span>
                <span className="font-bold text-neutral-900">{users.total_connected_channels || 0}</span>
              </div>
            </div>
          </Card>

          <Card className="p-5 bg-white border-neutral-200 shadow-2xs space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Radio className="w-4 h-4 text-blue-600" />
                <h3 className="text-sm font-bold text-neutral-950">Live API &amp; Service Integrations</h3>
              </div>
              <span className={`px-2 py-0.5 rounded font-mono text-[10px] font-bold ${
                health?.runtime?.backendReachable
                  ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                  : "bg-blue-50 text-blue-700 border border-blue-200"
              }`}>
                {health?.runtime?.backendReachable ? "Full Stack Online" : "Next.js Engine Active"}
              </span>
            </div>
            <div className="space-y-2 text-xs font-mono">
              <div className="flex justify-between py-1 border-b border-neutral-100">
                <span className="text-neutral-500">Python Backend Target</span>
                <span className="font-bold text-neutral-900 truncate max-w-[200px]" title={health?.runtime?.backendUrl || ""}>
                  {health?.runtime?.backendUrl || "Not configured"}
                </span>
              </div>
              <div className="flex justify-between py-1 border-b border-neutral-100">
                <span className="text-neutral-500">Backend Probe</span>
                <span className={`font-bold ${health?.runtime?.backendReachable ? "text-emerald-600" : "text-amber-600"}`}>
                  {health?.runtime?.backendReachable
                    ? `Online (${health.runtime.backendLatencyMs}ms)`
                    : `${health?.runtime?.backendError || "Offline"} · Resilient Mode`}
                </span>
              </div>
              <div className="flex justify-between py-1 border-b border-neutral-100">
                <span className="text-neutral-500">YouTube Data API v3 Key</span>
                <span className={`font-bold ${health?.integrations?.youtubeApiKeyConfigured ? "text-emerald-600" : "text-amber-600"}`}>
                  {health?.integrations?.youtubeApiKeyConfigured ? "Configured" : "Missing"}
                </span>
              </div>
              <div className="flex justify-between py-1 border-b border-neutral-100">
                <span className="text-neutral-500">Google OAuth &amp; Gemini AI</span>
                <span className="font-bold text-neutral-900">
                  OAuth: {health?.integrations?.googleOAuthConfigured ? "ON" : "OFF"} · AI: {health?.integrations?.geminiApiKeyConfigured ? "ON" : "OFF"}
                </span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-neutral-500">Process Uptime ({health?.integrations?.nodeEnv || "prod"})</span>
                <span className="font-bold text-neutral-900">{health?.integrations?.uptimeSeconds ?? 0}s</span>
              </div>
            </div>
          </Card>

          <Card className="p-5 bg-white border-neutral-200 shadow-2xs space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Youtube className="w-4 h-4 text-red-600 fill-red-600" />
                <h3 className="text-sm font-bold text-neutral-950">YouTube API Quota Guard</h3>
              </div>
              <span className={`px-2 py-0.5 rounded font-mono text-[10px] font-bold ${
                (quotaData?.quota?.units_used_today || 0) > 8000
                  ? "bg-amber-100 text-amber-800"
                  : "bg-emerald-50 text-emerald-700 border border-emerald-200"
              }`}>
                {(quotaData?.quota?.units_used_today || 0) > 8000 ? "Quota Warning" : "Healthy"}
              </span>
            </div>
            <div className="space-y-2 text-xs font-mono">
              <div className="flex justify-between py-1 border-b border-neutral-100">
                <span className="text-neutral-500">Daily Quota Budget</span>
                <span className="font-bold text-neutral-900">10,000 units</span>
              </div>
              <div className="flex justify-between py-1 border-b border-neutral-100">
                <span className="text-neutral-500">Units Consumed Today</span>
                <span className="font-bold text-neutral-900">{quotaData?.quota?.units_used_today || 0} units</span>
              </div>
              <div className="flex justify-between py-1 border-b border-neutral-100">
                <span className="text-neutral-500">Quota Remaining</span>
                <span className="font-bold text-emerald-600">{10000 - (quotaData?.quota?.units_used_today || 0)} units</span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-neutral-500">Proxy Cache TTL</span>
                <span className="font-bold text-neutral-900">15m – 60m (Zero-Loss)</span>
              </div>
            </div>
            <div className="pt-2 border-t border-neutral-100 flex items-center justify-between">
              <span className="text-[10px] text-neutral-400 font-mono">Google Quota Policy</span>
              <a
                href={quotaData?.thresholds?.quota_extension_url || "https://support.google.com/youtube/contact/yt_api_form"}
                target="_blank"
                rel="noreferrer"
                className="text-[11px] font-bold text-red-600 hover:underline inline-flex items-center gap-1 cursor-pointer"
              >
                <span>Apply for Extension</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </Card>
        </div>
      )}
    </div>
  )
}
