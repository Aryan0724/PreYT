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
  Activity
} from "lucide-react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"

export default function AdminTelemetryPage() {
  // Admin Security State
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState<boolean | null>(null)
  const [adminPin, setAdminPin] = useState("")
  const [authenticating, setAuthenticating] = useState(false)
  const [authError, setAuthError] = useState<string | null>(null)

  // Telemetry & Data State
  const [overview, setOverview] = useState<any>(null)
  const [health, setHealth] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [lastRefreshed, setLastRefreshed] = useState<Date>(new Date())
  const [autoRefresh, setAutoRefresh] = useState(true)
  const [activeTab, setActiveTab] = useState<"visitors" | "users" | "inspector" | "outliers" | "health">("visitors")

  // Feature 1: Channel Inspector State
  const [inspectQuery, setInspectQuery] = useState("")
  const [inspecting, setInspecting] = useState(false)
  const [inspectResult, setInspectResult] = useState<any>(null)
  const [inspectError, setInspectError] = useState<string | null>(null)

  // Feature 2: Niche Outlier Explorer State
  const [outlierNiche, setOutlierNiche] = useState("tech")
  const [outliers, setOutliers] = useState<any[]>([])
  const [nichePatterns, setNichePatterns] = useState<any>(null)
  const [loadingOutliers, setLoadingOutliers] = useState(false)

  // Feature 3: Registered Users Filters & Search
  const [userSearch, setUserSearch] = useState("")

  // Feature 4: Live Visitor Filters
  const [visitorCountryFilter, setVisitorCountryFilter] = useState("ALL")
  const [visitorDeviceFilter, setVisitorDeviceFilter] = useState("ALL")

  // Check initial admin authentication status
  const checkAdminAuth = async () => {
    try {
      const res = await fetch("/api/admin/auth", { cache: "no-store" })
      const data = await res.json()
      if (data.authenticated) {
        setIsAdminAuthenticated(true)
        fetchAllData()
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

  // Handle Admin Passkey / PIN Unlock
  const handleUnlockAdmin = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!adminPin.trim()) return
    setAuthenticating(true)
    setAuthError(null)

    try {
      const res = await fetch("/api/admin/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pin: adminPin.trim() })
      })
      const data = await res.json()
      if (res.ok && data.success) {
        setIsAdminAuthenticated(true)
        setAdminPin("")
        fetchAllData()
      } else {
        setAuthError(data.error || "Incorrect master admin PIN. Please try again.")
      }
    } catch (err: any) {
      setAuthError(err.message || "Failed to authenticate admin session")
    } finally {
      setAuthenticating(false)
    }
  }

  const handleLogoutAdmin = async () => {
    try {
      await fetch("/api/admin/auth", { method: "DELETE" })
    } catch {}
    setIsAdminAuthenticated(false)
    setOverview(null)
  }

  // Fetch all primary admin data
  const fetchAllData = async () => {
    setLoading(true)
    try {
      const [resOverview, resHealth] = await Promise.all([
        fetch("/api/admin/overview", { cache: "no-store" }).catch(() => null),
        fetch("/api/admin/health", { cache: "no-store" }).catch(() => null)
      ])

      if (resOverview && resOverview.ok) {
        setOverview(await resOverview.json())
      }
      if (resHealth && resHealth.ok) {
        setHealth(await resHealth.json())
      }
      setLastRefreshed(new Date())
    } catch (err) {
      console.error("[Admin] Failed to load telemetry:", err)
    } finally {
      setLoading(false)
    }
  }

  // Auto-refresh polling every 12 seconds when unlocked
  useEffect(() => {
    if (!autoRefresh || !isAdminAuthenticated) return
    const interval = setInterval(() => {
      fetchAllData()
    }, 12000)
    return () => clearInterval(interval)
  }, [autoRefresh, isAdminAuthenticated])

  // Feature 1: Channel Inspector Lookup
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

  // Feature 2: Fetch Niche Outliers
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

  useEffect(() => {
    if (activeTab === "outliers" && outliers.length === 0) {
      fetchNicheOutliers(outlierNiche)
    }
  }, [activeTab, outlierNiche])

  // Feature 3: CSV Export
  const exportUsersCSV = () => {
    const userList = overview?.users?.list || []
    if (userList.length === 0) return

    const headers = ["ID", "Email", "Full Name", "Is Verified", "Created At", "Connected Channel", "Subscribers", "Views"]
    const rows = userList.map((u: any) => [
      `"${u.id}"`,
      `"${u.email}"`,
      `"${u.full_name}"`,
      u.is_verified ? "Yes" : "No",
      `"${u.created_at || ""}"`,
      `"${u.connected_channel?.name || "None"}"`,
      u.connected_channel?.subscribers || 0,
      u.connected_channel?.views || 0
    ])

    const csvContent = "data:text/csv;charset=utf-8," + [headers.join(","), ...rows.map((r: any) => r.join(","))].join("\n")
    const encodedUri = encodeURI(csvContent)
    const link = document.createElement("a")
    link.setAttribute("href", encodedUri)
    link.setAttribute("download", `preyt_creators_${new Date().toISOString().slice(0, 10)}.csv`)
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  // Feature 3: JSON Export
  const exportUsersJSON = () => {
    const userList = overview?.users?.list || []
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(userList, null, 2))
    const downloadAnchor = document.createElement("a")
    downloadAnchor.setAttribute("href", dataStr)
    downloadAnchor.setAttribute("download", `preyt_creators_${new Date().toISOString().slice(0, 10)}.json`)
    document.body.appendChild(downloadAnchor)
    downloadAnchor.click()
    downloadAnchor.remove()
  }

  // ─────────────────────────────────────────────────────────────
  // RENDER: Admin Security Lock Screen (Restricted Gate)
  // ─────────────────────────────────────────────────────────────
  if (isAdminAuthenticated === false) {
    return (
      <div className="min-h-screen bg-[#FAF9F6] flex flex-col items-center justify-center p-4">
        <div className="w-full max-w-md bg-white border border-neutral-200/90 shadow-sm rounded-2xl p-6 sm:p-8 space-y-6 animate-in fade-in">
          <div className="text-center space-y-2">
            <div className="w-12 h-12 rounded-2xl bg-red-50 text-red-600 flex items-center justify-center mx-auto shadow-2xs">
              <Lock className="w-6 h-6" />
            </div>
            <h1 className="text-xl sm:text-2xl font-extrabold text-neutral-950 tracking-tight">
              PreYT Command Center
            </h1>
            <p className="text-xs text-neutral-500 leading-relaxed">
              Restricted area for authorized administrators and project owners. Please provide your master key to unlock.
            </p>
          </div>

          <form onSubmit={handleUnlockAdmin} className="space-y-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-neutral-700 mb-1.5 flex items-center gap-1.5">
                <KeyRound className="w-3.5 h-3.5 text-red-600" />
                <span>Master Admin PIN or Passkey</span>
              </label>
              <input
                type="password"
                value={adminPin}
                onChange={(e) => setAdminPin(e.target.value)}
                placeholder="Enter PIN (e.g. preyt2026)"
                className="w-full px-4 py-2.5 rounded-xl border border-neutral-300 text-sm focus:outline-none focus:ring-2 focus:ring-red-500 bg-white"
                autoFocus
              />
            </div>

            {authError && (
              <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{authError}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={authenticating || !adminPin.trim()}
              className="w-full py-3 px-4 rounded-xl text-sm font-bold text-white bg-red-600 hover:bg-red-700 active:bg-red-800 disabled:opacity-50 transition-all flex items-center justify-center gap-2 cursor-pointer shadow-xs"
            >
              {authenticating ? (
                <RefreshCw className="w-4 h-4 animate-spin" />
              ) : (
                <>
                  <Unlock className="w-4 h-4" />
                  <span>Unlock Admin Panel</span>
                </>
              )}
            </button>
          </form>

          <div className="pt-2 border-t border-neutral-100 text-center">
            <p className="text-[11px] text-neutral-400 font-mono">
              Authorized Owner: aryantiwari0724@gmail.com
            </p>
          </div>
        </div>
      </div>
    )
  }

  // Loading gate
  if (isAdminAuthenticated === null) {
    return (
      <div className="min-h-screen bg-[#FAF9F6] flex items-center justify-center">
        <RefreshCw className="w-8 h-8 animate-spin text-red-600" />
      </div>
    )
  }

  // ─────────────────────────────────────────────────────────────
  // RENDER: Full Unlocked Admin Dashboard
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

  // Filter visitors
  const filteredVisits = telemetry.recent_visits?.filter((v: any) => {
    if (visitorCountryFilter !== "ALL" && v.country !== visitorCountryFilter) return false
    if (visitorDeviceFilter !== "ALL" && v.device_type?.toLowerCase() !== visitorDeviceFilter.toLowerCase()) return false
    return true
  }) || []

  // Filter users
  const filteredUsers = users.list?.filter((u: any) => {
    if (!userSearch.trim()) return true
    const q = userSearch.toLowerCase()
    return (
      u.email?.toLowerCase().includes(q) ||
      u.full_name?.toLowerCase().includes(q) ||
      u.connected_channel?.name?.toLowerCase().includes(q) ||
      u.connected_channel?.handle?.toLowerCase().includes(q)
    )
  }) || []

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-neutral-900 p-4 sm:p-8 space-y-8">
      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-neutral-200">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-xs font-mono font-bold tracking-wider uppercase text-neutral-500">
              PREYT LOCAL PC OBSERVABILITY · SECURE
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-neutral-950 tracking-tight">
            Admin Telemetry &amp; Management Center
          </h1>
          <p className="text-xs sm:text-sm text-neutral-600 mt-0.5">
            Local SQLite Engine:{" "}
            <code className="text-xs font-mono font-semibold bg-neutral-200/80 px-1.5 py-0.5 rounded text-neutral-800">
              storage/preyt.db
            </code>
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={() => setAutoRefresh(!autoRefresh)}
            className={`text-xs font-mono px-3 py-1.5 rounded-lg border transition-colors flex items-center gap-1.5 ${
              autoRefresh
                ? "bg-emerald-50 border-emerald-300 text-emerald-800"
                : "bg-neutral-100 border-neutral-300 text-neutral-600"
            }`}
          >
            <Radio className="w-3 h-3 text-emerald-600 animate-pulse" />
            {autoRefresh ? "Auto (12s)" : "Paused"}
          </button>

          <Button
            variant="outline"
            size="sm"
            onClick={fetchAllData}
            disabled={loading}
            className="text-xs font-medium gap-1.5 border-neutral-300 hover:bg-neutral-100 bg-white cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin text-red-600" : ""}`} />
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
        <Card className="p-5 bg-white border-neutral-200 shadow-2xs space-y-2">
          <div className="flex items-center justify-between text-neutral-500">
            <span className="text-xs font-mono font-semibold uppercase tracking-wider">Total Page Views</span>
            <Eye className="w-4 h-4 text-red-600" />
          </div>
          <div className="text-3xl font-black font-mono text-neutral-950">
            {telemetry.total_visits}
          </div>
          <div className="text-[11px] text-neutral-500 font-mono">
            Recorded in local SQLite
          </div>
        </Card>

        <Card className="p-5 bg-white border-neutral-200 shadow-2xs space-y-2">
          <div className="flex items-center justify-between text-neutral-500">
            <span className="text-xs font-mono font-semibold uppercase tracking-wider">Unique Visitors</span>
            <Globe className="w-4 h-4 text-blue-600" />
          </div>
          <div className="text-3xl font-black font-mono text-neutral-950">
            {telemetry.unique_visitors}
          </div>
          <div className="text-[11px] text-neutral-500 font-mono">
            Distinct visitor IP addresses
          </div>
        </Card>

        <Card className="p-5 bg-white border-neutral-200 shadow-2xs space-y-2">
          <div className="flex items-center justify-between text-neutral-500">
            <span className="text-xs font-mono font-semibold uppercase tracking-wider">Registered Creators</span>
            <Users className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-3xl font-black font-mono text-neutral-950">
            {users.total_registered}
          </div>
          <div className="text-[11px] text-neutral-500 font-mono">
            Synced from Google &amp; Auth
          </div>
        </Card>

        <Card className="p-5 bg-white border-neutral-200 shadow-2xs space-y-2">
          <div className="flex items-center justify-between text-neutral-500">
            <span className="text-xs font-mono font-semibold uppercase tracking-wider">YouTube Channels</span>
            <Youtube className="w-4 h-4 text-red-600" />
          </div>
          <div className="text-3xl font-black font-mono text-neutral-950">
            {users.total_connected_channels}
          </div>
          <div className="text-[11px] text-neutral-500 font-mono">
            Active creator channels
          </div>
        </Card>
      </div>

      {/* Navigation Tabs */}
      <div className="flex items-center gap-1 border-b border-neutral-200 overflow-x-auto pb-px">
        <button
          onClick={() => setActiveTab("visitors")}
          className={`pb-3 px-3.5 text-xs sm:text-sm font-semibold border-b-2 transition-colors flex items-center gap-2 whitespace-nowrap cursor-pointer ${
            activeTab === "visitors"
              ? "border-red-600 text-red-600"
              : "border-transparent text-neutral-500 hover:text-neutral-900"
          }`}
        >
          <Eye className="w-4 h-4" />
          Live Visitors ({telemetry.total_visits})
        </button>

        <button
          onClick={() => setActiveTab("users")}
          className={`pb-3 px-3.5 text-xs sm:text-sm font-semibold border-b-2 transition-colors flex items-center gap-2 whitespace-nowrap cursor-pointer ${
            activeTab === "users"
              ? "border-red-600 text-red-600"
              : "border-transparent text-neutral-500 hover:text-neutral-900"
          }`}
        >
          <Users className="w-4 h-4" />
          Registered Users ({users.total_registered})
        </button>

        <button
          onClick={() => setActiveTab("inspector")}
          className={`pb-3 px-3.5 text-xs sm:text-sm font-semibold border-b-2 transition-colors flex items-center gap-2 whitespace-nowrap cursor-pointer ${
            activeTab === "inspector"
              ? "border-red-600 text-red-600"
              : "border-transparent text-neutral-500 hover:text-neutral-900"
          }`}
        >
          <Search className="w-4 h-4" />
          Channel Inspector
        </button>

        <button
          onClick={() => setActiveTab("outliers")}
          className={`pb-3 px-3.5 text-xs sm:text-sm font-semibold border-b-2 transition-colors flex items-center gap-2 whitespace-nowrap cursor-pointer ${
            activeTab === "outliers"
              ? "border-red-600 text-red-600"
              : "border-transparent text-neutral-500 hover:text-neutral-900"
          }`}
        >
          <Flame className="w-4 h-4" />
          Niche Outliers
        </button>

        <button
          onClick={() => setActiveTab("health")}
          className={`pb-3 px-3.5 text-xs sm:text-sm font-semibold border-b-2 transition-colors flex items-center gap-2 whitespace-nowrap cursor-pointer ${
            activeTab === "health"
              ? "border-red-600 text-red-600"
              : "border-transparent text-neutral-500 hover:text-neutral-900"
          }`}
        >
          <Server className="w-4 h-4" />
          Engine &amp; Tunnel
        </button>
      </div>

      {/* ─────────────────────────────────────────────────────────────
          TAB 1: LIVE VISITORS STREAM & FILTERS
      ───────────────────────────────────────────────────────────── */}
      {activeTab === "visitors" && (
        <div className="space-y-6">
          {/* Quick Breakdown Rows: Top Pages & Top Countries */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card className="p-5 bg-white border-neutral-200 space-y-3">
              <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-neutral-500">
                Top Visited Pages
              </h3>
              {telemetry.top_pages?.length > 0 ? (
                <div className="space-y-2">
                  {telemetry.top_pages.map((p: any, i: number) => (
                    <div key={i} className="flex items-center justify-between text-xs py-1 border-b border-neutral-100 last:border-0">
                      <span className="font-mono text-neutral-800 truncate max-w-xs">{p.path}</span>
                      <span className="font-mono font-bold bg-neutral-100 px-2 py-0.5 rounded text-neutral-700">
                        {p.count} {p.count === 1 ? "view" : "views"}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-xs text-neutral-400 font-mono py-4 text-center">
                  Waiting for visitor traffic...
                </div>
              )}
            </Card>

            <Card className="p-5 bg-white border-neutral-200 space-y-3">
              <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-neutral-500">
                Top Geographies (Countries)
              </h3>
              {telemetry.top_countries?.length > 0 ? (
                <div className="space-y-2">
                  {telemetry.top_countries.map((c: any, i: number) => (
                    <div key={i} className="flex items-center justify-between text-xs py-1 border-b border-neutral-100 last:border-0">
                      <span className="font-mono font-medium text-neutral-800 flex items-center gap-1.5">
                        <Globe className="w-3.5 h-3.5 text-neutral-400" />
                        {c.country || "Unknown"}
                      </span>
                      <span className="font-mono font-bold bg-neutral-100 px-2 py-0.5 rounded text-neutral-700">
                        {c.count} visits
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-xs text-neutral-400 font-mono py-4 text-center">
                  Waiting for geographic data...
                </div>
              )}
            </Card>
          </div>

          {/* Visitor Filter Controls */}
          <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-xl bg-white border border-neutral-200 text-xs">
            <div className="flex items-center gap-2">
              <span className="font-bold text-neutral-700">Filter by Country:</span>
              <select
                value={visitorCountryFilter}
                onChange={(e) => setVisitorCountryFilter(e.target.value)}
                className="px-2.5 py-1.5 rounded-lg border border-neutral-300 bg-white text-xs font-mono"
              >
                <option value="ALL">All Countries</option>
                {telemetry.top_countries?.map((c: any) => (
                  <option key={c.country} value={c.country}>
                    {c.country} ({c.count})
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-2">
              <span className="font-bold text-neutral-700">Device:</span>
              <select
                value={visitorDeviceFilter}
                onChange={(e) => setVisitorDeviceFilter(e.target.value)}
                className="px-2.5 py-1.5 rounded-lg border border-neutral-300 bg-white text-xs font-mono"
              >
                <option value="ALL">All Devices</option>
                <option value="desktop">Desktop</option>
                <option value="mobile">Mobile</option>
              </select>
            </div>

            <span className="text-[11px] font-mono text-neutral-400">
              Showing {filteredVisits.length} of {telemetry.total_visits} visits
            </span>
          </div>

          {/* Real-time Visitor Stream Table */}
          <Card className="bg-white border-neutral-200 overflow-hidden">
            <div className="p-4 sm:p-5 border-b border-neutral-200 flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-neutral-950 flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
                  Live Visitor Stream
                </h3>
                <p className="text-xs text-neutral-500 mt-0.5">
                  Latest 50 visits recorded directly to local PC SQLite (storage/preyt.db)
                </p>
              </div>
              <span className="text-[11px] font-mono text-neutral-400">
                Updated {lastRefreshed.toLocaleTimeString()}
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-neutral-50/80 border-b border-neutral-200 font-mono text-[11px] text-neutral-500 uppercase tracking-wider">
                  <tr>
                    <th className="py-3 px-4">Time</th>
                    <th className="py-3 px-4">Visitor / IP</th>
                    <th className="py-3 px-4">Location</th>
                    <th className="py-3 px-4">Page</th>
                    <th className="py-3 px-4">Referrer</th>
                    <th className="py-3 px-4">Device / OS</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100 font-mono">
                  {filteredVisits.length > 0 ? (
                    filteredVisits.map((v: any) => (
                      <tr key={v.id} className="hover:bg-neutral-50/60 transition-colors">
                        <td className="py-3 px-4 text-neutral-500 whitespace-nowrap">
                          {v.created_at ? new Date(v.created_at).toLocaleTimeString() : "Just now"}
                        </td>
                        <td className="py-3 px-4">
                          <div className="font-semibold text-neutral-900">{v.ip_address}</div>
                          {v.user_email && (
                            <div className="text-[10px] text-emerald-700 font-medium font-sans">
                              {v.user_email}
                            </div>
                          )}
                        </td>
                        <td className="py-3 px-4 text-neutral-700">
                          {v.country || "Unknown"}
                          {v.city ? ` · ${decodeURIComponent(v.city)}` : ""}
                        </td>
                        <td className="py-3 px-4 font-bold text-neutral-900">
                          <span className="px-1.5 py-0.5 bg-neutral-100 rounded">
                            {v.path}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-neutral-500 max-w-xs truncate" title={v.referrer}>
                          {v.referrer || "Direct"}
                        </td>
                        <td className="py-3 px-4 text-neutral-600 whitespace-nowrap">
                          {v.device_type === "mobile" ? (
                            <span className="inline-flex items-center gap-1 text-purple-700 bg-purple-50 px-1.5 py-0.5 rounded">
                              <Smartphone className="w-3 h-3" /> Mobile
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-neutral-700 bg-neutral-100 px-1.5 py-0.5 rounded">
                              <Laptop className="w-3 h-3" /> {v.browser || "Desktop"} / {v.os || ""}
                            </span>
                          )}
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={6} className="py-8 text-center text-neutral-400 font-mono">
                        No visitor records matching filters.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      )}

      {/* ─────────────────────────────────────────────────────────────
          TAB 2: REGISTERED CREATORS & EXPORT
      ───────────────────────────────────────────────────────────── */}
      {activeTab === "users" && (
        <div className="space-y-6">
          {/* Action Bar: Search & Export */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-xl bg-white border border-neutral-200">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" />
              <input
                type="text"
                value={userSearch}
                onChange={(e) => setUserSearch(e.target.value)}
                placeholder="Search creators by email, name, or channel..."
                className="w-full pl-9 pr-4 py-2 rounded-lg border border-neutral-300 text-xs focus:outline-none focus:ring-2 focus:ring-red-500 bg-white"
              />
            </div>

            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={exportUsersCSV}
                disabled={users.list?.length === 0}
                className="text-xs font-semibold gap-1.5 border-neutral-300 hover:bg-neutral-50 cursor-pointer"
              >
                <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-600" />
                <span>Export CSV</span>
              </Button>

              <Button
                variant="outline"
                size="sm"
                onClick={exportUsersJSON}
                disabled={users.list?.length === 0}
                className="text-xs font-semibold gap-1.5 border-neutral-300 hover:bg-neutral-50 cursor-pointer"
              >
                <FileJson className="w-3.5 h-3.5 text-blue-600" />
                <span>Export JSON</span>
              </Button>
            </div>
          </div>

          <Card className="bg-white border-neutral-200 overflow-hidden">
            <div className="p-4 sm:p-5 border-b border-neutral-200 flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-neutral-950">
                  Registered Creators ({filteredUsers.length})
                </h3>
                <p className="text-xs text-neutral-500 mt-0.5">
                  Authenticated users and their connected YouTube channels saved in SQLite
                </p>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-neutral-50/80 border-b border-neutral-200 font-mono text-[11px] text-neutral-500 uppercase tracking-wider">
                  <tr>
                    <th className="py-3 px-4">User</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4">Connected Channel</th>
                    <th className="py-3 px-4">Subscribers</th>
                    <th className="py-3 px-4">Joined Date</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100">
                  {filteredUsers.length > 0 ? (
                    filteredUsers.map((u: any) => (
                      <tr key={u.id} className="hover:bg-neutral-50/60 transition-colors">
                        <td className="py-3 px-4">
                          <div className="font-bold text-neutral-950">{u.full_name || "Creator"}</div>
                          <div className="text-neutral-500 font-mono text-[11px]">{u.email}</div>
                        </td>
                        <td className="py-3 px-4">
                          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
                            <CheckCircle2 className="w-3 h-3 text-emerald-600" /> Active
                          </span>
                        </td>
                        <td className="py-3 px-4">
                          {u.connected_channel ? (
                            <div className="flex items-center gap-2">
                              {u.connected_channel.avatar ? (
                                <img
                                  src={u.connected_channel.avatar}
                                  alt=""
                                  className="w-7 h-7 rounded-full object-cover border border-neutral-200"
                                />
                              ) : (
                                <div className="w-7 h-7 rounded-full bg-red-100 text-red-600 flex items-center justify-center font-bold text-xs">
                                  {u.connected_channel.name?.charAt(0) || "Y"}
                                </div>
                              )}
                              <div>
                                <div className="font-bold text-neutral-900">{u.connected_channel.name}</div>
                                <div className="text-[11px] font-mono text-red-600 font-semibold">{u.connected_channel.handle}</div>
                              </div>
                            </div>
                          ) : (
                            <span className="text-neutral-400 font-mono text-[11px]">No channel linked</span>
                          )}
                        </td>
                        <td className="py-3 px-4 font-mono font-semibold text-neutral-800">
                          {u.connected_channel?.subscribers ? Number(u.connected_channel.subscribers).toLocaleString() : "—"}
                        </td>
                        <td className="py-3 px-4 font-mono text-neutral-500 whitespace-nowrap">
                          {u.created_at ? new Date(u.created_at).toLocaleDateString() : "—"}
                        </td>
                        <td className="py-3 px-4 text-right">
                          {u.connected_channel?.handle && (
                            <button
                              onClick={() => {
                                setActiveTab("inspector")
                                handleLookupChannel(u.connected_channel.handle)
                              }}
                              className="text-xs font-semibold text-red-600 hover:text-red-700 underline cursor-pointer"
                            >
                              Inspect
                            </button>
                          )}
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={6} className="py-8 text-center text-neutral-400 font-mono">
                        No registered users found matching search.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      )}

      {/* ─────────────────────────────────────────────────────────────
          TAB 3: CHANNEL INSPECTOR TOOL
      ───────────────────────────────────────────────────────────── */}
      {activeTab === "inspector" && (
        <div className="space-y-6">
          <Card className="p-6 bg-white border-neutral-200 shadow-2xs space-y-4">
            <div>
              <h3 className="text-base font-bold text-neutral-950 flex items-center gap-2">
                <Search className="w-4 h-4 text-red-600" />
                <span>YouTube Channel Live Inspector</span>
              </h3>
              <p className="text-xs text-neutral-500 mt-0.5">
                Inspect any YouTube channel by handle or URL with live metadata, subscriber counts, and recent upload baseline.
              </p>
            </div>

            <div className="flex gap-2 max-w-xl">
              <input
                type="text"
                value={inspectQuery}
                onChange={(e) => setInspectQuery(e.target.value)}
                placeholder="e.g. @MrBeast, @TechLead, or channel link"
                className="flex-1 px-4 py-2.5 rounded-xl border border-neutral-300 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-red-500 bg-white font-mono"
                onKeyDown={(e) => e.key === "Enter" && handleLookupChannel()}
              />
              <button
                type="button"
                onClick={() => handleLookupChannel()}
                disabled={inspecting || !inspectQuery.trim()}
                className="px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold text-white bg-neutral-900 hover:bg-neutral-800 disabled:opacity-50 transition-all flex items-center gap-1.5 shrink-0 cursor-pointer"
              >
                {inspecting ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
                <span>Inspect Channel</span>
              </button>
            </div>

            {inspectError && (
              <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{inspectError}</span>
              </div>
            )}
          </Card>

          {/* Inspection Result Preview */}
          {inspectResult?.channel && (
            <div className="space-y-6 animate-in fade-in">
              {/* Channel Profile Hero */}
              <Card className="p-6 bg-white border-neutral-200 shadow-2xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  {inspectResult.channel.avatarUrl ? (
                    <img
                      src={inspectResult.channel.avatarUrl}
                      alt=""
                      className="w-16 h-16 rounded-full object-cover border-2 border-neutral-200"
                    />
                  ) : (
                    <div className="w-16 h-16 rounded-full bg-red-100 text-red-600 flex items-center justify-center font-bold text-2xl">
                      {inspectResult.channel.title?.charAt(0)}
                    </div>
                  )}
                  <div>
                    <h2 className="text-xl font-extrabold text-neutral-950 flex items-center gap-2">
                      <span>{inspectResult.channel.title}</span>
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    </h2>
                    <div className="text-xs font-mono text-neutral-500 mt-0.5">
                      <span className="text-red-600 font-semibold">{inspectResult.channel.handle}</span> · ID: {inspectResult.channel.id}
                    </div>
                    {inspectResult.channel.description && (
                      <p className="text-xs text-neutral-600 line-clamp-1 max-w-lg mt-1">
                        {inspectResult.channel.description}
                      </p>
                    )}
                  </div>
                </div>

                <a
                  href={`https://youtube.com/${inspectResult.channel.handle}`}
                  target="_blank"
                  rel="noreferrer"
                  className="px-4 py-2 rounded-xl border border-neutral-200 text-xs font-semibold text-neutral-700 hover:bg-neutral-50 flex items-center gap-1.5 transition-colors"
                >
                  <span>Open on YouTube</span>
                  <ExternalLink className="w-3.5 h-3.5 text-neutral-400" />
                </a>
              </Card>

              {/* Stats Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <Card className="p-4 bg-white border-neutral-200 shadow-2xs space-y-1">
                  <div className="text-xs text-neutral-500 font-mono">Subscribers</div>
                  <div className="text-2xl font-black font-mono text-neutral-950">
                    {Number(inspectResult.channel.subscriberCount || 0).toLocaleString()}
                  </div>
                </Card>
                <Card className="p-4 bg-white border-neutral-200 shadow-2xs space-y-1">
                  <div className="text-xs text-neutral-500 font-mono">Total Views</div>
                  <div className="text-2xl font-black font-mono text-neutral-950">
                    {Number(inspectResult.channel.totalViews || 0).toLocaleString()}
                  </div>
                </Card>
                <Card className="p-4 bg-white border-neutral-200 shadow-2xs space-y-1">
                  <div className="text-xs text-neutral-500 font-mono">Total Videos</div>
                  <div className="text-2xl font-black font-mono text-neutral-950">
                    {Number(inspectResult.channel.videoCount || 0).toLocaleString()}
                  </div>
                </Card>
                <Card className="p-4 bg-white border-neutral-200 shadow-2xs space-y-1">
                  <div className="text-xs text-neutral-500 font-mono">Avg Views / Video</div>
                  <div className="text-2xl font-black font-mono text-neutral-950">
                    {inspectResult.channel.videoCount && inspectResult.channel.totalViews
                      ? Math.round(Number(inspectResult.channel.totalViews) / Number(inspectResult.channel.videoCount)).toLocaleString()
                      : "—"}
                  </div>
                </Card>
              </div>

              {/* Recent Uploads Baseline */}
              {inspectResult.recentVideos?.length > 0 && (
                <div className="space-y-3">
                  <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-neutral-500">
                    Recent Uploads Tracked ({inspectResult.recentVideos.length})
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    {inspectResult.recentVideos.map((v: any) => (
                      <Card key={v.id} className="overflow-hidden bg-white border-neutral-200 shadow-2xs group">
                        <div className="aspect-video relative bg-neutral-100 overflow-hidden">
                          {v.thumbnailUrl ? (
                            <img src={v.thumbnailUrl} alt="" className="w-full h-full object-cover group-hover:scale-105 transition-transform" />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-neutral-400 text-xs">No preview</div>
                          )}
                        </div>
                        <div className="p-3 space-y-1">
                          <h5 className="font-bold text-xs text-neutral-950 line-clamp-2 leading-snug">{v.title}</h5>
                          <div className="text-[11px] font-mono text-neutral-500">
                            {Number(v.views || 0).toLocaleString()} views
                          </div>
                        </div>
                      </Card>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* ─────────────────────────────────────────────────────────────
          TAB 4: NICHE OUTLIERS EXPLORER
      ───────────────────────────────────────────────────────────── */}
      {activeTab === "outliers" && (
        <div className="space-y-6">
          <Card className="p-6 bg-white border-neutral-200 shadow-2xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="text-base font-bold text-neutral-950 flex items-center gap-2">
                  <Flame className="w-4 h-4 text-red-600" />
                  <span>Real-time Niche Outlier Inspector</span>
                </h3>
                <p className="text-xs text-neutral-500 mt-0.5">
                  Live detection of breakout videos outperforming their channel averages by 3x–100x.
                </p>
              </div>

              {/* Niche Category Buttons */}
              <div className="flex flex-wrap gap-1.5">
                {[
                  { id: "tech", label: "Tech & AI" },
                  { id: "gaming", label: "Gaming" },
                  { id: "documentary", label: "Video Essays" },
                  { id: "finance", label: "Finance" },
                  { id: "cooking", label: "Cooking" },
                  { id: "fitness", label: "Fitness" }
                ].map((cat) => (
                  <button
                    key={cat.id}
                    onClick={() => fetchNicheOutliers(cat.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                      outlierNiche === cat.id
                        ? "bg-red-600 text-white shadow-2xs"
                        : "bg-neutral-100 text-neutral-700 hover:bg-neutral-200"
                    }`}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>
            </div>

            {loadingOutliers && (
              <div className="flex items-center justify-center py-8 text-neutral-400 gap-2 text-xs font-mono">
                <RefreshCw className="w-4 h-4 animate-spin text-red-600" />
                <span>Scanning niche outliers from YouTube algorithms...</span>
              </div>
            )}
          </Card>

          {/* Outlier Cards Grid */}
          {!loadingOutliers && outliers.length > 0 && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {outliers.map((o: any) => (
                  <Card key={o.video_id} className="overflow-hidden bg-white border-neutral-200 shadow-2xs flex flex-col justify-between group">
                    <div>
                      <div className="aspect-video relative bg-neutral-100 overflow-hidden">
                        <img src={o.thumbnail_url} alt="" className="w-full h-full object-cover group-hover:scale-105 transition-transform" />
                        <div className="absolute top-2 right-2 px-2 py-0.5 rounded-md bg-red-600 text-white font-mono text-[10px] font-bold shadow-xs">
                          {Number(o.outlier_ratio).toFixed(1)}x Viral Multiplier
                        </div>
                      </div>
                      <div className="p-3.5 space-y-1.5">
                        <h4 className="font-bold text-xs text-neutral-950 line-clamp-2 leading-snug">
                          {o.title}
                        </h4>
                        <div className="text-[11px] font-mono text-neutral-500">
                          {o.channel_name} · {Number(o.video_views).toLocaleString()} views
                        </div>
                      </div>
                    </div>

                    <div className="p-3.5 pt-0">
                      <a
                        href={`https://youtube.com/watch?v=${o.video_id}`}
                        target="_blank"
                        rel="noreferrer"
                        className="w-full py-1.5 px-3 rounded-lg bg-neutral-50 hover:bg-neutral-100 text-[11px] font-semibold text-neutral-700 flex items-center justify-center gap-1 transition-colors"
                      >
                        <span>Watch on YouTube</span>
                        <ExternalLink className="w-3 h-3 text-neutral-400" />
                      </a>
                    </div>
                  </Card>
                ))}
              </div>

              {/* Formula Patterns Detected */}
              {nichePatterns && (
                <Card className="p-5 bg-white border-neutral-200 shadow-2xs space-y-3">
                  <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-neutral-500 flex items-center gap-2">
                    <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                    <span>Algorithmic Patterns in {outlierNiche.toUpperCase()}</span>
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                    <div>
                      <span className="font-bold text-neutral-900 block mb-1">Top Formula Types:</span>
                      <ul className="list-disc list-inside text-neutral-600 space-y-0.5">
                        {nichePatterns.formula_types?.map((f: string, i: number) => (
                          <li key={i}>{f}</li>
                        ))}
                      </ul>
                    </div>
                    <div>
                      <span className="font-bold text-neutral-900 block mb-1">High-Signal Words:</span>
                      <div className="flex flex-wrap gap-1">
                        {nichePatterns.common_power_words?.map((w: string, i: number) => (
                          <span key={i} className="px-2 py-0.5 bg-neutral-100 rounded text-[11px] font-mono text-neutral-800">
                            {w}
                          </span>
                        ))}
                      </div>
                    </div>
                    <div>
                      <span className="font-bold text-neutral-900 block mb-1">Average Title Length:</span>
                      <span className="text-lg font-black font-mono text-neutral-950">
                        {nichePatterns.avg_title_length} characters
                      </span>
                    </div>
                  </div>
                </Card>
              )}
            </div>
          )}
        </div>
      )}

      {/* ─────────────────────────────────────────────────────────────
          TAB 5: ENGINE & TUNNEL DIAGNOSTICS
      ───────────────────────────────────────────────────────────── */}
      {activeTab === "health" && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card className="p-5 bg-white border-neutral-200 space-y-2">
              <span className="text-xs font-mono font-bold uppercase tracking-wider text-neutral-500">
                Local PC Hardware Status
              </span>
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-emerald-500" />
                <span className="text-lg font-bold text-neutral-950 font-mono">
                  {health?.status || "HEALTHY"}
                </span>
              </div>
              <p className="text-xs text-neutral-500 font-mono">
                FastAPI engine on port 8000
              </p>
            </Card>

            <Card className="p-5 bg-white border-neutral-200 space-y-2">
              <span className="text-xs font-mono font-bold uppercase tracking-wider text-neutral-500">
                Zero-Cost Cloud Tunnel
              </span>
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-emerald-500" />
                <span className="text-sm font-bold text-neutral-950 font-mono truncate">
                  preyt-ml-engine.loca.lt
                </span>
              </div>
              <p className="text-xs text-neutral-500 font-mono">
                Bypasses all cloud hosting costs
              </p>
            </Card>

            <Card className="p-5 bg-white border-neutral-200 space-y-2">
              <span className="text-xs font-mono font-bold uppercase tracking-wider text-neutral-500">
                Local SQLite Database
              </span>
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-blue-500" />
                <span className="text-base font-bold text-neutral-950 font-mono">
                  preyt.db (Active)
                </span>
              </div>
              <p className="text-xs text-neutral-500 font-mono">
                {telemetry.total_visits} visits · {users.total_registered} creators
              </p>
            </Card>
          </div>

          <Card className="p-5 bg-white border-neutral-200 space-y-3 font-mono text-xs">
            <h4 className="font-bold text-neutral-900 uppercase">System Diagnostics Payload</h4>
            <pre className="p-4 rounded-xl bg-neutral-900 text-emerald-400 overflow-x-auto text-[11px] leading-relaxed">
              {JSON.stringify(health || { status: "running", port: 8000, database: "SQLite" }, null, 2)}
            </pre>
          </Card>
        </div>
      )}
    </div>
  )
}
