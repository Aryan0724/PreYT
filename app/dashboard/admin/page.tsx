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
  ExternalLink
} from "lucide-react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"

export default function AdminTelemetryPage() {
  const [overview, setOverview] = useState<any>(null)
  const [health, setHealth] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [lastRefreshed, setLastRefreshed] = useState<Date>(new Date())
  const [autoRefresh, setAutoRefresh] = useState(true)
  const [activeTab, setActiveTab] = useState<"visitors" | "users" | "health">("visitors")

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

  useEffect(() => {
    fetchAllData()
  }, [])

  // Auto-refresh polling every 12 seconds
  useEffect(() => {
    if (!autoRefresh) return
    const interval = setInterval(() => {
      fetchAllData()
    }, 12000)
    return () => clearInterval(interval)
  }, [autoRefresh])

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

  const audits = overview?.audits || {
    total_analyses: 0,
    total_waitlist: 0
  }

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-neutral-900 p-4 sm:p-8 space-y-8">
      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-neutral-200">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-xs font-mono font-bold tracking-wider uppercase text-neutral-500">
              PREYT LOCAL PC OBSERVABILITY
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-neutral-950 tracking-tight">
            Admin Telemetry &amp; User Center
          </h1>
          <p className="text-xs sm:text-sm text-neutral-600 mt-0.5">
            All visitor traffic and creator sign-ins are stored directly on your local PC in{" "}
            <code className="text-xs font-mono font-semibold bg-neutral-200/80 px-1.5 py-0.5 rounded text-neutral-800">
              storage/preyt.db
            </code>
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setAutoRefresh(!autoRefresh)}
            className={`text-xs font-mono px-3 py-1.5 rounded-lg border transition-colors flex items-center gap-1.5 ${
              autoRefresh
                ? "bg-emerald-50 border-emerald-300 text-emerald-800"
                : "bg-neutral-100 border-neutral-300 text-neutral-600"
            }`}
          >
            <Radio className="w-3 h-3 text-emerald-600 animate-pulse" />
            {autoRefresh ? "Auto-Refresh ON (12s)" : "Auto-Refresh Paused"}
          </button>

          <Button
            variant="outline"
            size="sm"
            onClick={fetchAllData}
            disabled={loading}
            className="text-xs font-medium gap-1.5 border-neutral-300 hover:bg-neutral-100 bg-white"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin text-red-600" : ""}`} />
            Refresh
          </Button>
        </div>
      </div>

      {/* Top 4 KPI Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Page Views */}
        <Card className="p-5 bg-white border-neutral-200 shadow-xs space-y-2">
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

        {/* Unique Visitors */}
        <Card className="p-5 bg-white border-neutral-200 shadow-xs space-y-2">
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

        {/* Registered Users */}
        <Card className="p-5 bg-white border-neutral-200 shadow-xs space-y-2">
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

        {/* Connected YouTube Channels */}
        <Card className="p-5 bg-white border-neutral-200 shadow-xs space-y-2">
          <div className="flex items-center justify-between text-neutral-500">
            <span className="text-xs font-mono font-semibold uppercase tracking-wider">YouTube Channels</span>
            <Youtube className="w-4 h-4 text-[#EE1122]" />
          </div>
          <div className="text-3xl font-black font-mono text-neutral-950">
            {users.total_connected_channels}
          </div>
          <div className="text-[11px] text-neutral-500 font-mono">
            Authenticated via OAuth
          </div>
        </Card>
      </div>

      {/* Navigation Tabs */}
      <div className="flex items-center gap-2 border-b border-neutral-200">
        <button
          onClick={() => setActiveTab("visitors")}
          className={`pb-3 px-3 text-xs sm:text-sm font-semibold border-b-2 transition-colors flex items-center gap-2 ${
            activeTab === "visitors"
              ? "border-[#EE1122] text-[#EE1122]"
              : "border-transparent text-neutral-500 hover:text-neutral-900"
          }`}
        >
          <Eye className="w-4 h-4" />
          Live Visitors Stream ({telemetry.total_visits})
        </button>

        <button
          onClick={() => setActiveTab("users")}
          className={`pb-3 px-3 text-xs sm:text-sm font-semibold border-b-2 transition-colors flex items-center gap-2 ${
            activeTab === "users"
              ? "border-[#EE1122] text-[#EE1122]"
              : "border-transparent text-neutral-500 hover:text-neutral-900"
          }`}
        >
          <Users className="w-4 h-4" />
          Registered Users &amp; Channels ({users.total_registered})
        </button>

        <button
          onClick={() => setActiveTab("health")}
          className={`pb-3 px-3 text-xs sm:text-sm font-semibold border-b-2 transition-colors flex items-center gap-2 ${
            activeTab === "health"
              ? "border-[#EE1122] text-[#EE1122]"
              : "border-transparent text-neutral-500 hover:text-neutral-900"
          }`}
        >
          <Server className="w-4 h-4" />
          PC Engine &amp; Tunnel Diagnostics
        </button>
      </div>

      {/* Tab 1: Live Visitors Stream */}
      {activeTab === "visitors" && (
        <div className="space-y-6">
          {/* Quick Breakdown Rows: Top Pages & Top Countries */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Top Pages */}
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

            {/* Top Countries */}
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
                <thead className="bg-neutral-50 border-b border-neutral-200 text-neutral-500 font-mono uppercase tracking-wider text-[11px]">
                  <tr>
                    <th className="py-3 px-4">Time</th>
                    <th className="py-3 px-4">Visitor IP &amp; Location</th>
                    <th className="py-3 px-4">Page Visited</th>
                    <th className="py-3 px-4">Device &amp; OS</th>
                    <th className="py-3 px-4">Referrer</th>
                    <th className="py-3 px-4">Creator Identity</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100 font-normal">
                  {telemetry.recent_visits?.length > 0 ? (
                    telemetry.recent_visits.map((v: any, idx: number) => (
                      <tr key={idx} className="hover:bg-neutral-50/70 transition-colors">
                        <td className="py-3 px-4 font-mono text-neutral-500 whitespace-nowrap">
                          {v.created_at ? new Date(v.created_at).toLocaleTimeString() : "Just now"}
                        </td>
                        <td className="py-3 px-4 whitespace-nowrap">
                          <div className="font-mono font-medium text-neutral-900">{v.ip_address}</div>
                          <div className="text-[11px] text-neutral-500">
                            {v.country} {v.city ? `· ${v.city}` : ""}
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          <span className="font-mono text-red-600 bg-red-50 px-2 py-0.5 rounded border border-red-100 font-semibold">
                            {v.path}
                          </span>
                        </td>
                        <td className="py-3 px-4 font-mono text-neutral-600 whitespace-nowrap">
                          <div className="flex items-center gap-1.5">
                            {v.device_type === "mobile" ? (
                              <Smartphone className="w-3.5 h-3.5 text-neutral-400" />
                            ) : (
                              <Laptop className="w-3.5 h-3.5 text-neutral-400" />
                            )}
                            <span>{v.browser} on {v.os}</span>
                          </div>
                        </td>
                        <td className="py-3 px-4 font-mono text-neutral-500 max-w-[140px] truncate">
                          {v.referrer || "Direct"}
                        </td>
                        <td className="py-3 px-4 whitespace-nowrap">
                          {v.user_email ? (
                            <span className="inline-flex items-center gap-1 font-mono text-emerald-800 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded font-semibold text-[11px]">
                              <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                              {v.user_email}
                            </span>
                          ) : (
                            <span className="text-neutral-400 font-mono text-[11px]">
                              Anonymous Visitor
                            </span>
                          )}
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={6} className="py-8 text-center text-neutral-400 font-mono text-xs">
                        No visitors recorded yet. Open https://preyt.integralgroups.in in a browser to see your visit logged here live!
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      )}

      {/* Tab 2: Registered Users & Channels */}
      {activeTab === "users" && (
        <Card className="bg-white border-neutral-200 overflow-hidden">
          <div className="p-4 sm:p-5 border-b border-neutral-200">
            <h3 className="text-sm font-bold text-neutral-950">
              Registered Creators &amp; YouTube Channels
            </h3>
            <p className="text-xs text-neutral-500 mt-0.5">
              Creator accounts authenticated and stored locally in SQLite (storage/preyt.db)
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-neutral-50 border-b border-neutral-200 text-neutral-500 font-mono uppercase tracking-wider text-[11px]">
                <tr>
                  <th className="py-3 px-4">Creator</th>
                  <th className="py-3 px-4">Email</th>
                  <th className="py-3 px-4">Connected YouTube Channel</th>
                  <th className="py-3 px-4">Subscribers / Views</th>
                  <th className="py-3 px-4">Created Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100 font-normal">
                {users.list?.length > 0 ? (
                  users.list.map((u: any, idx: number) => (
                    <tr key={idx} className="hover:bg-neutral-50/70 transition-colors">
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <div className="font-semibold text-neutral-900">{u.full_name || "Creator"}</div>
                        <div className="text-[11px] font-mono text-neutral-400">{u.id}</div>
                      </td>
                      <td className="py-3.5 px-4 font-mono text-neutral-800">
                        {u.email}
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        {u.connected_channel ? (
                          <div className="flex items-center gap-2">
                            {u.connected_channel.avatar && (
                              <img
                                src={u.connected_channel.avatar}
                                alt="channel"
                                className="w-6 h-6 rounded-full object-cover border border-neutral-200"
                              />
                            )}
                            <div>
                              <div className="font-semibold text-neutral-900">{u.connected_channel.name}</div>
                              <div className="text-[11px] font-mono text-red-600">{u.connected_channel.handle}</div>
                            </div>
                          </div>
                        ) : (
                          <span className="text-neutral-400 font-mono text-[11px]">
                            No channel connected yet
                          </span>
                        )}
                      </td>
                      <td className="py-3.5 px-4 font-mono text-neutral-600 whitespace-nowrap">
                        {u.connected_channel ? (
                          <div>
                            <span className="font-bold text-neutral-900">
                              {Number(u.connected_channel.subscribers || 0).toLocaleString()}
                            </span>{" "}
                            subs
                            <div className="text-[11px] text-neutral-400">
                              {Number(u.connected_channel.views || 0).toLocaleString()} total views
                            </div>
                          </div>
                        ) : (
                          "—"
                        )}
                      </td>
                      <td className="py-3.5 px-4 font-mono text-neutral-500 whitespace-nowrap">
                        {u.created_at ? new Date(u.created_at).toLocaleDateString() : "—"}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={5} className="py-8 text-center text-neutral-400 font-mono text-xs">
                      No registered users found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* Tab 3: Local Engine & Hardware Diagnostics */}
      {activeTab === "health" && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card className="p-6 bg-white border-neutral-200 space-y-4">
            <h3 className="text-sm font-bold text-neutral-950 flex items-center gap-2">
              <Server className="w-4 h-4 text-[#EE1122]" />
              Local PC Hardware &amp; Storage Engine
            </h3>
            <div className="space-y-3 text-xs font-mono">
              <div className="flex justify-between py-1.5 border-b border-neutral-100">
                <span className="text-neutral-500">Database Storage:</span>
                <span className="font-bold text-neutral-900">SQLite (storage/preyt.db)</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-neutral-100">
                <span className="text-neutral-500">Local Backend Port:</span>
                <span className="font-bold text-neutral-900">127.0.0.1:8000</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-neutral-100">
                <span className="text-neutral-500">Public Localtunnel:</span>
                <span className="font-bold text-emerald-600">https://preyt-ml-engine.loca.lt</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-neutral-100">
                <span className="text-neutral-500">OpenCV Vision Subsystem:</span>
                <span className="font-bold text-neutral-900">Haar Cascade Singleton</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-neutral-100">
                <span className="text-neutral-500">ML Scoring Ensemble:</span>
                <span className="font-bold text-neutral-900">CatBoost &amp; XGBoost Online</span>
              </div>
            </div>
          </Card>

          <Card className="p-6 bg-white border-neutral-200 space-y-4">
            <h3 className="text-sm font-bold text-neutral-950 flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              Privacy &amp; Data Control
            </h3>
            <p className="text-xs text-neutral-600 leading-relaxed font-normal">
              PreYT does not upload your telemetry to generic third-party clouds. All visitor events, IP hashes, session tokens, and channel analytics live in your local PC database under your direct ownership.
            </p>
            <div className="pt-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 font-mono text-xs font-bold">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                100% Sovereign Creator Storage
              </span>
            </div>
          </Card>
        </div>
      )}
    </div>
  )
}
