"use client";

import React, { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import CookieBanner from "../components/CookieBanner";
import {
  getCookie,
  setCookie,
  deleteCookie,
  getCookiePreferences,
} from "../lib/cookies";
import {
  Lang,
  getSavedLang,
  saveLang,
  translations,
  DISTRICT_LABELS,
  CATEGORY_LABELS,
} from "../lib/i18n";

interface UserData {
  id: number;
  fullName: string;
  email: string;
  role: string;
}

interface CommentItem {
  id: number;
  author: string;
  text: string;
  createdAt?: string;
}

interface Issue {
  id: number;
  title: string;
  description: string;
  district: string;
  category: string;
  priority: "LOW" | "MEDIUM" | "CRITICAL" | string;
  status: "OPEN" | "IN_PROGRESS" | "RESOLVED" | string;
  upvotes: number;
  createdAt?: string;
  comments?: CommentItem[];
}

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "https://citizen-issue-tracker.onrender.com";

const DISTRICTS = [
  "ყველა უბანი",
  "ვაკე",
  "საბურთალო",
  "დიდი დიღომი",
  "გლდანი",
  "ნაძალადევი",
  "ისანი",
  "სამგორი",
  "მთაწმინდა",
  "კრწანისი",
  "ჩუღურეთი",
  "დიდუბე",
];

const CATEGORIES = [
  "საგზაო ინფრასტრუქტურა",
  "გარე განათება",
  "წყალმომარაგება / სანიაღვრე",
  "დასუფთავება / ნარჩენები",
  "გამწვანება / სკვერები",
  "საზოგადოებრივი ტრანსპორტი",
  "სხვა",
];

export default function HomePage() {
  const router = useRouter();
  const [lang, setLang] = useState<Lang>("ka");
  const [issues, setIssues] = useState<Issue[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedDistrict, setSelectedDistrict] = useState("ყველა უბანი");
  const [selectedStatus, setSelectedStatus] = useState("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [isAdminView, setIsAdminView] = useState(false);

  // Auth states
  const [user, setUser] = useState<UserData | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [authChecked, setAuthChecked] = useState(false);

  // New issue form states
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [district, setDistrict] = useState("საბურთალო");
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [priority, setPriority] = useState("MEDIUM");
  const [submitting, setSubmitting] = useState(false);

  // Comment input states per issue
  const [commentInputs, setCommentInputs] = useState<Record<number, string>>({});
  const [expandedComments, setExpandedComments] = useState<Record<number, boolean>>({});

  const t = translations[lang];

  const toggleLanguage = () => {
    const next: Lang = lang === "ka" ? "en" : "ka";
    setLang(next);
    saveLang(next);
  };

  useEffect(() => {
    setLang(getSavedLang());

    const savedToken = getCookie("auth_token") || localStorage.getItem("token");
    const savedUser = getCookie("auth_user") || localStorage.getItem("user");

    if (!savedToken || !savedUser) {
      router.replace("/auth");
      return;
    }

    try {
      setToken(savedToken);
      setUser(JSON.parse(savedUser));

      const prefs = getCookiePreferences();
      if (prefs?.functional) {
        const savedDistrict = getCookie("preferred_district");
        if (savedDistrict && DISTRICTS.includes(savedDistrict)) {
          setSelectedDistrict(savedDistrict);
        }
      }

      setAuthChecked(true);
    } catch {
      deleteCookie("auth_token");
      deleteCookie("auth_user");
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      router.replace("/auth");
    }
  }, [router]);

  const handleDistrictChange = (newDistrict: string) => {
    setSelectedDistrict(newDistrict);
    const prefs = getCookiePreferences();
    if (prefs?.functional) {
      setCookie("preferred_district", newDistrict, 30);
    }
  };

  const fetchIssues = useCallback(async () => {
    setLoading(true);
    try {
      const query =
        selectedDistrict !== "ყველა უბანი"
          ? `?district=${encodeURIComponent(selectedDistrict)}`
          : "";
      const res = await fetch(`${API_URL}/api/issues${query}`);
      if (res.ok) {
        const data = await res.json();
        setIssues(Array.isArray(data) ? data : []);
      }
    } catch (err) {
      console.error("Failed to fetch issues:", err);
    } finally {
      setLoading(false);
    }
  }, [selectedDistrict]);

  useEffect(() => {
    if (authChecked && user && token) {
      fetchIssues();
    }
  }, [fetchIssues, authChecked, user, token]);

  const handleLogout = () => {
    deleteCookie("auth_token");
    deleteCookie("auth_user");
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setToken(null);
    setUser(null);
    router.push("/auth");
  };

  if (!authChecked || !user || !token) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-950 text-sm font-medium text-slate-300">
        {t.redirecting}
      </div>
    );
  }

  const handleSeedDemo = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/api/issues/seed`, {
        method: "POST",
      });
      if (res.ok) {
        const data = await res.json();
        setIssues(data);
      }
    } catch (err) {
      console.error("Seed error:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateIssue = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch(`${API_URL}/api/issues`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          title,
          description,
          district,
          category,
          priority,
          status: "OPEN",
          upvotes: 1,
        }),
      });

      if (res.status === 401 || res.status === 403) {
        handleLogout();
        return;
      }

      if (res.ok) {
        setTitle("");
        setDescription("");
        setShowCreateModal(false);
        fetchIssues();
      }
    } catch (err) {
      console.error("Create error:", err);
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpvote = async (id: number) => {
    try {
      const res = await fetch(`${API_URL}/api/issues/${id}/upvote`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      if (res.ok) {
        const updated = await res.json();
        setIssues((prev) => prev.map((item) => (item.id === id ? updated : item)));
      }
    } catch (err) {
      console.error("Upvote error:", err);
    }
  };

  const handleStatusChange = async (id: number, newStatus: string) => {
    try {
      const res = await fetch(`${API_URL}/api/issues/${id}/status`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status: newStatus }),
      });
      if (res.ok) {
        const updated = await res.json();
        setIssues((prev) => prev.map((item) => (item.id === id ? updated : item)));
      }
    } catch (err) {
      console.error("Status error:", err);
    }
  };

  const handleDelete = async (id: number) => {
    try {
      const res = await fetch(`${API_URL}/api/issues/${id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      if (res.ok) {
        setIssues((prev) => prev.filter((item) => item.id !== id));
      }
    } catch (err) {
      console.error("Delete error:", err);
    }
  };

  const handleAddComment = async (issueId: number) => {
    const text = (commentInputs[issueId] || "").trim();
    if (!text) return;

    try {
      const res = await fetch(`${API_URL}/api/issues/${issueId}/comments`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          author: user.fullName || t.defaultCitizen,
          text,
        }),
      });
      if (res.ok) {
        const updated = await res.json();
        setIssues((prev) =>
          prev.map((item) => (item.id === issueId ? updated : item))
        );
        setCommentInputs((prev) => ({ ...prev, [issueId]: "" }));
        setExpandedComments((prev) => ({ ...prev, [issueId]: true }));
      }
    } catch (err) {
      console.error("Comment error:", err);
    }
  };

  const filteredIssues = issues.filter((issue) => {
    const matchesStatus =
      selectedStatus === "ALL" || issue.status === selectedStatus;
    const matchesSearch =
      issue.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      issue.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      issue.district.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  const stats = {
    total: issues.length,
    open: issues.filter((i) => i.status === "OPEN").length,
    inProgress: issues.filter((i) => i.status === "IN_PROGRESS").length,
    resolved: issues.filter((i) => i.status === "RESOLVED").length,
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "OPEN":
        return (
          <span className="rounded-full border border-amber-500/30 bg-amber-500/15 px-3 py-1 text-xs font-semibold text-amber-300">
            {t.statusOpenBadge}
          </span>
        );
      case "IN_PROGRESS":
        return (
          <span className="rounded-full border border-blue-500/30 bg-blue-500/15 px-3 py-1 text-xs font-semibold text-blue-300">
            {t.statusProgressBadge}
          </span>
        );
      case "RESOLVED":
        return (
          <span className="rounded-full border border-emerald-500/30 bg-emerald-500/15 px-3 py-1 text-xs font-semibold text-emerald-300">
            {t.statusResolvedBadge}
          </span>
        );
      default:
        return status;
    }
  };

  const getPriorityBadge = (prio: string) => {
    switch (prio) {
      case "CRITICAL":
        return (
          <span className="rounded-md border border-rose-500/30 bg-rose-500/15 px-2.5 py-0.5 text-xs font-bold text-rose-300">
            {t.prioCritical}
          </span>
        );
      case "MEDIUM":
        return (
          <span className="rounded-md border border-orange-500/30 bg-orange-500/15 px-2.5 py-0.5 text-xs font-semibold text-orange-300">
            {t.prioMedium}
          </span>
        );
      default:
        return (
          <span className="rounded-md border border-slate-600/50 bg-slate-800 px-2.5 py-0.5 text-xs font-medium text-slate-300">
            {t.prioLow}
          </span>
        );
    }
  };

  const getDistrictName = (d: string) => DISTRICT_LABELS[d]?.[lang] || d;
  const getCategoryName = (c: string) => CATEGORY_LABELS[c]?.[lang] || c;

  return (
    <div className="relative min-h-screen overflow-x-hidden bg-slate-950 text-slate-100 selection:bg-blue-500 selection:text-white">
      {/* Dark Ambient Glowing Blur Orbs */}
      <div className="pointer-events-none fixed -left-40 -top-40 h-[520px] w-[520px] rounded-full bg-blue-600/20 blur-[140px]" />
      <div className="pointer-events-none fixed right-0 top-1/3 h-[480px] w-[480px] rounded-full bg-indigo-600/20 blur-[140px]" />
      <div className="pointer-events-none fixed -bottom-40 left-1/3 h-[450px] w-[450px] rounded-full bg-cyan-500/15 blur-[140px]" />

      {/* Subtle Dark Grid */}
      <div
        className="pointer-events-none fixed inset-0 opacity-[0.03]"
        style={{
          backgroundImage:
            "linear-gradient(to right, #ffffff 1px, transparent 1px), linear-gradient(to bottom, #ffffff 1px, transparent 1px)",
          backgroundSize: "48px 48px",
        }}
      />

      {/* Minimal Top Glass Header */}
      <header className="sticky top-0 z-30 border-b border-white/10 bg-slate-950/75 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 via-indigo-500 to-cyan-400 text-base font-extrabold text-white shadow-lg shadow-blue-500/25">
              {lang === "ka" ? "თბ" : "TB"}
            </div>
            <div>
              <h1 className="text-base font-bold tracking-tight text-white sm:text-lg">
                {t.portalTitle}
              </h1>
              <p className="hidden text-xs text-slate-400 sm:block">
                {t.portalSubtitle}
              </p>
            </div>
          </div>

          {/* Right Compact Controls */}
          <div className="flex items-center gap-2.5">
            {/* One-Click Language Switcher */}
            <button
              type="button"
              onClick={toggleLanguage}
              title="Switch Language / ენის შეცვლა"
              className="flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs font-bold text-slate-200 backdrop-blur-md transition hover:border-blue-400/40 hover:bg-white/10"
            >
              <span>🌐</span>
              <span className={lang === "ka" ? "text-cyan-300" : "text-slate-400"}>
                ქარ
              </span>
              <span className="text-slate-600">|</span>
              <span className={lang === "en" ? "text-cyan-300" : "text-slate-400"}>
                ENG
              </span>
            </button>

            {/* User Pill */}
            <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 py-1.5 pl-2 pr-3 backdrop-blur-md">
              <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-gradient-to-br from-blue-500 to-indigo-600 text-xs font-bold text-white">
                {user.fullName.charAt(0).toUpperCase()}
              </span>
              <span className="hidden text-xs font-semibold text-slate-200 sm:inline">
                {user.fullName}
              </span>
              {user.role === "ADMIN" && (
                <span className="rounded bg-indigo-500/20 px-1.5 py-0.5 text-[10px] font-bold text-indigo-300">
                  ADMIN
                </span>
              )}
            </div>

            {/* Logout */}
            <button
              onClick={handleLogout}
              className="rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs font-semibold text-slate-300 transition hover:border-rose-500/40 hover:bg-rose-500/15 hover:text-rose-300"
            >
              {t.logoutBtn}
            </button>
          </div>
        </div>
      </header>

      {/* Main Layout: Left Sidebar Navigation + Right Content */}
      <div className="relative z-10 mx-auto grid max-w-7xl gap-6 px-4 py-7 sm:px-6 lg:grid-cols-12">
        {/* Left Sidebar (3 Columns) */}
        <aside className="space-y-5 lg:col-span-3">
          <div className="sticky top-24 space-y-5">
            {/* Primary Action Card */}
            <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-4 backdrop-blur-xl">
              <button
                onClick={() => setShowCreateModal(true)}
                className="w-full rounded-xl bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-700 py-3 text-sm font-bold text-white shadow-lg shadow-blue-600/25 transition hover:brightness-110"
              >
                {t.addIssueBtn}
              </button>

              {user.role === "ADMIN" && (
                <button
                  onClick={() => setIsAdminView(!isAdminView)}
                  className={`mt-2.5 w-full rounded-xl border py-2.5 text-xs font-bold transition ${
                    isAdminView
                      ? "border-indigo-400/50 bg-indigo-500/20 text-indigo-200"
                      : "border-white/10 bg-white/5 text-slate-300 hover:bg-white/10"
                  }`}
                >
                  {isAdminView ? `👤 ${t.citizenView}` : `🛡️ ${t.adminPanel}`}
                </button>
              )}
            </div>

            {/* Status Navigation Menu */}
            <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-3 backdrop-blur-xl">
              <p className="mb-2 px-3 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                {lang === "ka" ? "სტატუსით ფილტრი" : "Filter by Status"}
              </p>
              <nav className="space-y-1">
                {[
                  { id: "ALL", label: t.allStatuses, count: stats.total, dot: "bg-slate-400" },
                  { id: "OPEN", label: t.statusOpenShort, count: stats.open, dot: "bg-amber-400" },
                  { id: "IN_PROGRESS", label: t.statusProgressShort, count: stats.inProgress, dot: "bg-blue-400" },
                  { id: "RESOLVED", label: t.statusResolvedShort, count: stats.resolved, dot: "bg-emerald-400" },
                ].map((item) => (
                  <button
                    key={item.id}
                    onClick={() => setSelectedStatus(item.id)}
                    className={`flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-xs font-semibold transition ${
                      selectedStatus === item.id
                        ? "bg-blue-600/20 text-white ring-1 ring-blue-500/40"
                        : "text-slate-400 hover:bg-white/5 hover:text-slate-200"
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <span className={`h-2 w-2 rounded-full ${item.dot}`} />
                      {item.label}
                    </span>
                    <span className="rounded-md bg-white/10 px-2 py-0.5 text-[11px] font-bold text-slate-300">
                      {item.count}
                    </span>
                  </button>
                ))}
              </nav>
            </div>

            {/* Districts Side Menu */}
            <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-3 backdrop-blur-xl">
              <p className="mb-2 px-3 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                📍 {lang === "ka" ? "თბილისის უბნები" : "Tbilisi Districts"}
              </p>
              <div className="max-h-64 space-y-1 overflow-y-auto pr-1">
                {DISTRICTS.map((d) => (
                  <button
                    key={d}
                    onClick={() => handleDistrictChange(d)}
                    className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-xs font-medium transition ${
                      selectedDistrict === d
                        ? "bg-white/15 font-bold text-cyan-300"
                        : "text-slate-400 hover:bg-white/5 hover:text-slate-200"
                    }`}
                  >
                    <span>{getDistrictName(d)}</span>
                    {selectedDistrict === d && <span>•</span>}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </aside>

        {/* Right Feed & Stats Area (9 Columns) */}
        <main className="space-y-6 lg:col-span-9">
          {/* Top Glass Stats Row */}
          <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-4">
            <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-4 backdrop-blur-xl">
              <p className="text-xs font-medium text-slate-400">{t.statTotal}</p>
              <p className="mt-1.5 text-2xl font-extrabold text-white">{stats.total}</p>
            </div>
            <div className="rounded-2xl border border-amber-500/20 bg-amber-500/[0.06] p-4 backdrop-blur-xl">
              <p className="text-xs font-medium text-amber-300">{t.statOpen}</p>
              <p className="mt-1.5 text-2xl font-extrabold text-amber-400">{stats.open}</p>
            </div>
            <div className="rounded-2xl border border-blue-500/20 bg-blue-500/[0.06] p-4 backdrop-blur-xl">
              <p className="text-xs font-medium text-blue-300">{t.statInProgress}</p>
              <p className="mt-1.5 text-2xl font-extrabold text-blue-400">{stats.inProgress}</p>
            </div>
            <div className="rounded-2xl border border-emerald-500/20 bg-emerald-500/[0.06] p-4 backdrop-blur-xl">
              <p className="text-xs font-medium text-emerald-300">{t.statResolved}</p>
              <p className="mt-1.5 text-2xl font-extrabold text-emerald-400">{stats.resolved}</p>
            </div>
          </div>

          {/* Search Bar */}
          <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-3 backdrop-blur-xl">
            <div className="relative">
              <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-slate-400">
                🔍
              </span>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t.searchPlaceholder}
                className="w-full rounded-xl border border-white/10 bg-slate-900/70 py-2.5 pl-10 pr-4 text-sm text-white placeholder-slate-400 outline-none transition focus:border-blue-500/60 focus:bg-slate-900"
              />
            </div>
          </div>

          {/* Issues Feed */}
          {loading ? (
            <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-12 text-center text-sm text-slate-400 backdrop-blur-xl">
              {t.loadingData}
            </div>
          ) : filteredIssues.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-white/15 bg-white/[0.03] p-12 text-center backdrop-blur-xl">
              <p className="text-base font-bold text-white">{t.noIssuesTitle}</p>
              <p className="mt-1 text-sm text-slate-400">{t.noIssuesSub}</p>
              <button
                onClick={handleSeedDemo}
                className="mt-5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-5 py-2.5 text-sm font-bold text-white shadow-lg shadow-blue-600/25 hover:brightness-110"
              >
                {t.loadDemoBtn}
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredIssues.map((issue) => (
                <div
                  key={issue.id}
                  className="rounded-2xl border border-white/10 bg-white/[0.04] p-6 backdrop-blur-xl transition hover:border-white/20 hover:bg-white/[0.06]"
                >
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="space-y-2.5">
                      <div className="flex flex-wrap items-center gap-2">
                        {getStatusBadge(issue.status)}
                        {getPriorityBadge(issue.priority)}
                        <span className="rounded-md border border-white/10 bg-white/5 px-2.5 py-0.5 text-xs font-medium text-slate-300">
                          📍 {getDistrictName(issue.district)}
                        </span>
                        <span className="rounded-md border border-indigo-400/20 bg-indigo-500/15 px-2.5 py-0.5 text-xs font-medium text-indigo-300">
                          {getCategoryName(issue.category)}
                        </span>
                      </div>

                      <h3 className="text-lg font-bold text-white">{issue.title}</h3>
                      <p className="text-sm leading-relaxed text-slate-300">
                        {issue.description}
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleUpvote(issue.id)}
                        className="flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3.5 py-2 text-sm font-bold text-slate-200 transition hover:border-cyan-400/50 hover:bg-cyan-500/15 hover:text-cyan-300"
                      >
                        ▲ <span>{issue.upvotes || 0}</span>
                      </button>

                      {isAdminView && user.role === "ADMIN" && (
                        <div className="flex items-center gap-2">
                          <select
                            value={issue.status}
                            onChange={(e) => handleStatusChange(issue.id, e.target.value)}
                            className="rounded-xl border border-white/15 bg-slate-900 px-3 py-2 text-xs font-semibold text-white outline-none"
                          >
                            <option value="OPEN">{t.statusOpenShort}</option>
                            <option value="IN_PROGRESS">{t.statusProgressShort}</option>
                            <option value="RESOLVED">{t.statusResolvedShort}</option>
                          </select>
                          <button
                            onClick={() => handleDelete(issue.id)}
                            className="rounded-xl border border-rose-500/30 bg-rose-500/15 px-3 py-2 text-xs font-semibold text-rose-300 hover:bg-rose-500/25"
                          >
                            {t.deleteBtn}
                          </button>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Comments Section */}
                  <div className="mt-4 border-t border-white/10 pt-4">
                    <button
                      onClick={() =>
                        setExpandedComments((prev) => ({
                          ...prev,
                          [issue.id]: !prev[issue.id],
                        }))
                      }
                      className="text-xs font-semibold text-slate-400 transition hover:text-cyan-300"
                    >
                      💬 {t.commentsLabel} ({issue.comments?.length || 0})
                    </button>

                    {expandedComments[issue.id] && (
                      <div className="mt-3 space-y-3">
                        {issue.comments && issue.comments.length > 0 && (
                          <div className="space-y-2">
                            {issue.comments.map((c) => (
                              <div
                                key={c.id}
                                className="rounded-xl border border-white/5 bg-slate-900/70 px-3.5 py-2.5 text-sm"
                              >
                                <span className="font-semibold text-cyan-300">
                                  {c.author}:{" "}
                                </span>
                                <span className="text-slate-300">{c.text}</span>
                              </div>
                            ))}
                          </div>
                        )}

                        <div className="flex gap-2">
                          <input
                            type="text"
                            value={commentInputs[issue.id] || ""}
                            onChange={(e) =>
                              setCommentInputs((prev) => ({
                                ...prev,
                                [issue.id]: e.target.value,
                              }))
                            }
                            placeholder={t.commentPlaceholder}
                            className="flex-1 rounded-xl border border-white/10 bg-slate-900/80 px-3.5 py-2 text-sm text-white placeholder-slate-500 outline-none focus:border-blue-500"
                          />
                          <button
                            onClick={() => handleAddComment(issue.id)}
                            className="rounded-xl bg-blue-600 px-4 py-2 text-xs font-bold text-white transition hover:bg-blue-500"
                          >
                            {t.sendBtn}
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </main>
      </div>

      {/* Dark Glass Create Issue Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-md">
          <div className="w-full max-w-lg rounded-3xl border border-white/15 bg-slate-900/95 p-7 text-white shadow-2xl">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-xl font-bold text-white">{t.modalTitle}</h2>
              <button
                onClick={() => setShowCreateModal(false)}
                className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10 text-slate-300 hover:bg-white/20"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateIssue} className="space-y-4">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-300">
                  {t.issueTitleLabel}
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder={t.issueTitlePlaceholder}
                  className="w-full rounded-xl border border-white/10 bg-slate-950/80 px-4 py-2.5 text-sm text-white placeholder-slate-500 outline-none focus:border-blue-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-300">
                    {t.districtLabel}
                  </label>
                  <select
                    value={district}
                    onChange={(e) => setDistrict(e.target.value)}
                    className="w-full rounded-xl border border-white/10 bg-slate-950/80 px-3 py-2.5 text-sm text-white outline-none focus:border-blue-500"
                  >
                    {DISTRICTS.filter((d) => d !== "ყველა უბანი").map((d) => (
                      <option key={d} value={d}>
                        {getDistrictName(d)}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-300">
                    {t.priorityLabel}
                  </label>
                  <select
                    value={priority}
                    onChange={(e) => setPriority(e.target.value)}
                    className="w-full rounded-xl border border-white/10 bg-slate-950/80 px-3 py-2.5 text-sm text-white outline-none focus:border-blue-500"
                  >
                    <option value="LOW">{t.prioLow}</option>
                    <option value="MEDIUM">{t.prioMedium}</option>
                    <option value="CRITICAL">{t.prioCritical}</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-300">
                  {t.categoryLabel}
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-slate-950/80 px-3 py-2.5 text-sm text-white outline-none focus:border-blue-500"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {getCategoryName(c)}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-300">
                  {t.descLabel}
                </label>
                <textarea
                  required
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder={t.descPlaceholder}
                  className="w-full rounded-xl border border-white/10 bg-slate-950/80 px-4 py-2.5 text-sm text-white placeholder-slate-500 outline-none focus:border-blue-500"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 py-3 text-sm font-bold text-white shadow-lg shadow-blue-600/25 hover:brightness-110 disabled:opacity-60"
              >
                {submitting ? t.submittingBtn : t.publishBtn}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Cookie Consent Banner */}
      <CookieBanner lang={lang} />
    </div>
  );
}