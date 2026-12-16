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

type NavTab = "ALL" | "ACTIVE" | "RATING" | "SAVED" | "STATS" | "MANAGE";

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
  "დასუფთავება / ნარჩენები",
  "გამწვანება / სკვერები",
  "საგზაო ინფრასტრუქტურა",
  "გარე განათება",
  "წყალმომარაგება / სანიაღვრე",
  "საზოგადოებრივი ტრანსპორტი",
  "სხვა",
];

export default function HomePage() {
  const router = useRouter();
  const [lang, setLang] = useState<Lang>("ka");
  const [activeTab, setActiveTab] = useState<NavTab>("ALL");
  const [issues, setIssues] = useState<Issue[]>([]);
  const [savedIds, setSavedIds] = useState<number[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedDistrict, setSelectedDistrict] = useState("ყველა უბანი");
  const [selectedStatus, setSelectedStatus] = useState("ALL");
  const [searchQuery, setSearchQuery] = useState("");

  // Auth states
  const [user, setUser] = useState<UserData | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [authChecked, setAuthChecked] = useState(false);

  // Create modal states
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [district, setDistrict] = useState("საბურთალო");
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [priority, setPriority] = useState("MEDIUM");
  const [submitting, setSubmitting] = useState(false);

  // Comments
  const [commentInputs, setCommentInputs] = useState<Record<number, string>>({});
  const [expandedComments, setExpandedComments] = useState<Record<number, boolean>>({});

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

      const storedSaved = localStorage.getItem("saved_issue_ids");
      if (storedSaved) {
        setSavedIds(JSON.parse(storedSaved));
      }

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

  const toggleSaveIssue = (id: number) => {
    setSavedIds((prev) => {
      const updated = prev.includes(id)
        ? prev.filter((item) => item !== id)
        : [...prev, id];
      localStorage.setItem("saved_issue_ids", JSON.stringify(updated));
      return updated;
    });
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
      <div className="flex min-h-screen w-full items-center justify-center bg-[#060d0a] text-sm text-[#8da397]">
        {lang === "ka" ? "იტვირთება..." : "Loading..."}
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
        headers: { Authorization: `Bearer ${token}` },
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
        headers: { Authorization: `Bearer ${token}` },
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
          author: user.fullName || (lang === "ka" ? "მოქალაქე" : "Citizen"),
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

  const displayedIssues = issues
    .filter((issue) => {
      if (activeTab === "ACTIVE" && issue.status === "RESOLVED") return false;
      if (activeTab === "SAVED" && !savedIds.includes(issue.id)) return false;
      if (selectedStatus !== "ALL" && issue.status !== selectedStatus) return false;

      const q = searchQuery.toLowerCase();
      return (
        issue.title.toLowerCase().includes(q) ||
        issue.description.toLowerCase().includes(q) ||
        issue.district.toLowerCase().includes(q)
      );
    })
    .sort((a, b) => {
      if (activeTab === "RATING") {
        return (b.upvotes || 0) - (a.upvotes || 0);
      }
      return 0;
    });

  const stats = {
    total: issues.length,
    open: issues.filter((i) => i.status === "OPEN").length,
    inProgress: issues.filter((i) => i.status === "IN_PROGRESS").length,
    resolved: issues.filter((i) => i.status === "RESOLVED").length,
  };

  const getStatusLabel = (status: string) => {
    if (status === "OPEN") {
      return (
        <span className="rounded-md border border-amber-400/30 bg-amber-400/10 px-2.5 py-1 text-xs font-medium text-amber-200">
          {lang === "ka" ? "განხილვაში" : "Open"}
        </span>
      );
    }
    if (status === "IN_PROGRESS") {
      return (
        <span className="rounded-md border border-teal-400/30 bg-teal-400/10 px-2.5 py-1 text-xs font-medium text-teal-200">
          {lang === "ka" ? "მუშავდება" : "In Progress"}
        </span>
      );
    }
    return (
      <span className="rounded-md border border-emerald-400/35 bg-emerald-500/15 px-2.5 py-1 text-xs font-medium text-emerald-300">
        {lang === "ka" ? "დასუფთავებული / მოგვარებული" : "Cleaned / Resolved"}
      </span>
    );
  };

  const getPriorityLabel = (prio: string) => {
    if (prio === "CRITICAL") {
      return (
        <span className="rounded-md border border-rose-400/30 bg-rose-500/10 px-2.5 py-1 text-xs font-medium text-rose-200">
          {lang === "ka" ? "სასწრაფო" : "Urgent"}
        </span>
      );
    }
    if (prio === "MEDIUM") {
      return (
        <span className="rounded-md border border-lime-400/25 bg-lime-500/10 px-2.5 py-1 text-xs font-medium text-lime-200">
          {lang === "ka" ? "საშუალო" : "Medium"}
        </span>
      );
    }
    return (
      <span className="rounded-md border border-emerald-900/60 bg-emerald-950/60 px-2.5 py-1 text-xs font-medium text-[#9fb5a8]">
        {lang === "ka" ? "დაბალი" : "Low"}
      </span>
    );
  };

  const getDistrictName = (d: string) => DISTRICT_LABELS[d]?.[lang] || d;
  const getCategoryName = (c: string) => CATEGORY_LABELS[c]?.[lang] || c;

  const navItems: { id: NavTab; ka: string; en: string; adminOnly?: boolean }[] = [
    { id: "ALL", ka: "ყველა", en: "All" },
    { id: "ACTIVE", ka: "აქტუალური", en: "Active" },
    { id: "RATING", ka: "რეიტინგი", en: "Priority" },
    { id: "SAVED", ka: "შენახული", en: "Saved" },
    { id: "STATS", ka: "სტატისტიკა", en: "Statistics" },
    { id: "MANAGE", ka: "მართვა", en: "Manage", adminOnly: true },
  ];

  return (
    <div className="relative min-h-screen w-full bg-[#060d0a] text-[#eef5f0] selection:bg-emerald-500 selection:text-slate-950">
      {/* Nature & Forest Ambient Blur Background */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -left-32 -top-32 h-[560px] w-[560px] rounded-full bg-emerald-700/20 blur-[150px]" />
        <div className="absolute right-0 top-1/4 h-[500px] w-[500px] rounded-full bg-teal-700/15 blur-[150px]" />
        <div className="absolute bottom-0 left-1/3 h-[440px] w-[440px] rounded-full bg-green-900/25 blur-[140px]" />
      </div>

      {/* Full-Width Top Navigation Bar */}
      <header className="sticky top-0 z-30 w-full border-b border-emerald-500/15 bg-[#060d0a]/85 backdrop-blur-2xl">
        <div className="flex w-full items-center justify-between gap-4 px-6 py-4 lg:px-10">
          {/* Brand */}
          <div className="flex items-center gap-3">
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
            <div className="flex items-baseline gap-2.5">
              <span className="text-base font-bold tracking-tight text-[#f3faf5]">
                {lang === "ka" ? "სუფთა თბილისი" : "Clean Tbilisi"}
              </span>
              <span className="text-emerald-800">|</span>
              <span className="text-xs font-medium text-[#8da397]">
                {lang === "ka" ? "ეკო და გარემოს პორტალი" : "Eco & City Portal"}
              </span>
            </div>
          </div>

          {/* Center Navigation */}
          <nav className="hidden items-center gap-1 rounded-xl border border-emerald-500/15 bg-emerald-950/30 p-1 md:flex">
            {navItems
              .filter((item) => !item.adminOnly || user.role === "ADMIN")
              .map((item) => (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`rounded-lg px-4 py-1.5 text-xs font-semibold transition ${
                    activeTab === item.id
                      ? "bg-emerald-500/20 text-emerald-200"
                      : "text-[#8da397] hover:text-[#eef5f0]"
                  }`}
                >
                  {lang === "ka" ? item.ka : item.en}
                </button>
              ))}
          </nav>

          {/* Right Controls */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={toggleLanguage}
              className="rounded-lg border border-emerald-500/20 bg-emerald-950/40 px-3 py-1.5 text-xs font-semibold text-[#b8ccc0] transition hover:border-emerald-400/40 hover:text-white"
            >
              <span className={lang === "ka" ? "text-emerald-300" : "text-[#637a6d]"}>
                ქარ
              </span>
              <span className="mx-1.5 text-emerald-800">/</span>
              <span className={lang === "en" ? "text-emerald-300" : "text-[#637a6d]"}>
                ENG
              </span>
            </button>

            <button
              onClick={() => setShowCreateModal(true)}
              className="rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-emerald-500"
            >
              {lang === "ka" ? "+ შეტყობინება" : "+ New Report"}
            </button>

            <div className="hidden items-center gap-3 border-l border-emerald-500/15 pl-3 sm:flex">
              <span className="text-xs font-medium text-[#c5d6cc]">
                {user.fullName}
              </span>
              <button
                onClick={handleLogout}
                className="rounded-lg border border-emerald-500/15 px-3 py-1.5 text-xs font-medium text-[#8da397] transition hover:border-rose-500/30 hover:text-rose-300"
              >
                {lang === "ka" ? "გამოსვლა" : "Log out"}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Sub-Nav */}
        <div className="flex gap-1 overflow-x-auto border-t border-emerald-500/10 px-6 py-2 md:hidden">
          {navItems
            .filter((item) => !item.adminOnly || user.role === "ADMIN")
            .map((item) => (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`shrink-0 rounded-lg px-3 py-1.5 text-xs font-medium ${
                  activeTab === item.id
                    ? "bg-emerald-500/20 text-emerald-200"
                    : "text-[#8da397]"
                }`}
              >
                {lang === "ka" ? item.ka : item.en}
              </button>
            ))}
        </div>
      </header>

      {/* Full-Width Workspace */}
      <div className="relative z-10 grid w-full grid-cols-1 gap-8 px-6 py-8 lg:grid-cols-12 lg:px-10">
        {/* Left Filter Sidebar */}
        <aside className="space-y-6 lg:col-span-3 xl:col-span-2">
          {/* Status Filter */}
          <div className="rounded-2xl border border-emerald-500/15 bg-emerald-950/20 p-4 backdrop-blur-xl">
            <p className="mb-3 px-2 text-xs font-semibold uppercase tracking-wider text-[#7d9688]">
              {lang === "ka" ? "მდგომარეობა" : "Status"}
            </p>
            <div className="space-y-1">
              {[
                { id: "ALL", ka: "ყველა განცხადება", en: "All Reports", count: stats.total },
                { id: "OPEN", ka: "დასასუფთავებელი / ღია", en: "Needs Attention", count: stats.open },
                { id: "IN_PROGRESS", ka: "მუშავდება", en: "In Progress", count: stats.inProgress },
                { id: "RESOLVED", ka: "მოგვარებული", en: "Resolved", count: stats.resolved },
              ].map((s) => (
                <button
                  key={s.id}
                  onClick={() => setSelectedStatus(s.id)}
                  className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-xs font-medium transition ${
                    selectedStatus === s.id
                      ? "bg-emerald-500/15 text-emerald-200"
                      : "text-[#8da397] hover:bg-emerald-500/10 hover:text-[#eef5f0]"
                  }`}
                >
                  <span>{lang === "ka" ? s.ka : s.en}</span>
                  <span className="text-[#637a6d]">{s.count}</span>
                </button>
              ))}
            </div>
          </div>

          {/* District Filter */}
          <div className="rounded-2xl border border-emerald-500/15 bg-emerald-950/20 p-4 backdrop-blur-xl">
            <p className="mb-3 px-2 text-xs font-semibold uppercase tracking-wider text-[#7d9688]">
              {lang === "ka" ? "თბილისის რაიონები" : "Tbilisi Districts"}
            </p>
            <div className="max-h-[420px] space-y-1 overflow-y-auto pr-1">
              {DISTRICTS.map((d) => (
                <button
                  key={d}
                  onClick={() => handleDistrictChange(d)}
                  className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-xs font-medium transition ${
                    selectedDistrict === d
                      ? "bg-emerald-600/25 text-emerald-200"
                      : "text-[#8da397] hover:bg-emerald-500/10 hover:text-[#eef5f0]"
                  }`}
                >
                  <span>{getDistrictName(d)}</span>
                </button>
              ))}
            </div>
          </div>
        </aside>

        {/* Main Content */}
        <main className="space-y-6 lg:col-span-9 xl:col-span-10">
          {activeTab === "STATS" ? (
            <div className="space-y-6">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <div className="rounded-2xl border border-emerald-500/15 bg-emerald-950/20 p-6 backdrop-blur-xl">
                  <p className="text-xs font-medium text-[#8da397]">
                    {lang === "ka" ? "სულ შეტყობინება" : "Total Reports"}
                  </p>
                  <p className="mt-2 text-3xl font-bold text-[#f3faf5]">{stats.total}</p>
                </div>
                <div className="rounded-2xl border border-amber-400/20 bg-emerald-950/20 p-6 backdrop-blur-xl">
                  <p className="text-xs font-medium text-amber-300">
                    {lang === "ka" ? "დასასუფთავებელი" : "Open"}
                  </p>
                  <p className="mt-2 text-3xl font-bold text-amber-200">{stats.open}</p>
                </div>
                <div className="rounded-2xl border border-teal-400/20 bg-emerald-950/20 p-6 backdrop-blur-xl">
                  <p className="text-xs font-medium text-teal-300">
                    {lang === "ka" ? "მიმდინარე სამუშაოები" : "In Progress"}
                  </p>
                  <p className="mt-2 text-3xl font-bold text-teal-200">
                    {stats.inProgress}
                  </p>
                </div>
                <div className="rounded-2xl border border-emerald-400/25 bg-emerald-950/20 p-6 backdrop-blur-xl">
                  <p className="text-xs font-medium text-emerald-300">
                    {lang === "ka" ? "დასუფთავებული" : "Resolved"}
                  </p>
                  <p className="mt-2 text-3xl font-bold text-emerald-300">
                    {stats.resolved}
                  </p>
                </div>
              </div>

              <div className="rounded-2xl border border-emerald-500/15 bg-emerald-950/20 p-6 backdrop-blur-xl">
                <h2 className="mb-4 text-sm font-bold text-[#f3faf5]">
                  {lang === "ka"
                    ? "მდგომარეობა უბნების მიხედვით"
                    : "Breakdown by District"}
                </h2>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {DISTRICTS.filter((d) => d !== "ყველა უბანი").map((d) => {
                    const count = issues.filter((i) => i.district === d).length;
                    return (
                      <div
                        key={d}
                        className="flex items-center justify-between rounded-xl border border-emerald-500/10 bg-[#08120e] px-4 py-3 text-xs"
                      >
                        <span className="text-[#c5d6cc]">{getDistrictName(d)}</span>
                        <span className="font-bold text-emerald-300">{count}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          ) : (
            <>
              {/* Metrics + Search */}
              <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
                <div className="grid grid-cols-4 gap-3 xl:col-span-6">
                  <div className="rounded-2xl border border-emerald-500/15 bg-emerald-950/20 px-4 py-3.5 backdrop-blur-xl">
                    <p className="text-[11px] text-[#8da397]">
                      {lang === "ka" ? "სულ" : "Total"}
                    </p>
                    <p className="mt-1 text-xl font-bold text-[#f3faf5]">{stats.total}</p>
                  </div>
                  <div className="rounded-2xl border border-emerald-500/15 bg-emerald-950/20 px-4 py-3.5 backdrop-blur-xl">
                    <p className="text-[11px] text-amber-300">
                      {lang === "ka" ? "ღია" : "Open"}
                    </p>
                    <p className="mt-1 text-xl font-bold text-amber-200">{stats.open}</p>
                  </div>
                  <div className="rounded-2xl border border-emerald-500/15 bg-emerald-950/20 px-4 py-3.5 backdrop-blur-xl">
                    <p className="text-[11px] text-teal-300">
                      {lang === "ka" ? "პროცესში" : "Active"}
                    </p>
                    <p className="mt-1 text-xl font-bold text-teal-200">
                      {stats.inProgress}
                    </p>
                  </div>
                  <div className="rounded-2xl border border-emerald-500/15 bg-emerald-950/20 px-4 py-3.5 backdrop-blur-xl">
                    <p className="text-[11px] text-emerald-300">
                      {lang === "ka" ? "სუფთა" : "Clean"}
                    </p>
                    <p className="mt-1 text-xl font-bold text-emerald-300">
                      {stats.resolved}
                    </p>
                  </div>
                </div>

                <div className="flex items-center xl:col-span-6">
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={
                      lang === "ka"
                        ? "ძებნა ლოკაციით, უბნით ან აღწერით..."
                        : "Search by location, district, or description..."
                    }
                    className="h-full w-full rounded-2xl border border-emerald-500/15 bg-emerald-950/20 px-5 py-3.5 text-sm text-[#eef5f0] placeholder-[#637a6d] outline-none backdrop-blur-xl transition focus:border-emerald-400/50 focus:bg-emerald-950/35"
                  />
                </div>
              </div>

              {/* Issues List */}
              {loading ? (
                <div className="rounded-2xl border border-emerald-500/15 bg-emerald-950/20 p-16 text-center text-sm text-[#8da397] backdrop-blur-xl">
                  {lang === "ka" ? "იტვირთება მონაცემები..." : "Loading reports..."}
                </div>
              ) : displayedIssues.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-emerald-500/20 bg-emerald-950/15 p-16 text-center backdrop-blur-xl">
                  <p className="text-base font-semibold text-[#f3faf5]">
                    {lang === "ka"
                      ? "განცხადებები არ მოიძებნა"
                      : "No reports found"}
                  </p>
                  <p className="mt-1.5 text-sm text-[#8da397]">
                    {lang === "ka"
                      ? "დაამატე ახალი შეტყობინება ან ჩატვირთე საჩვენებელი მონაცემები"
                      : "Submit a new report or load sample data"}
                  </p>
                  <button
                    onClick={handleSeedDemo}
                    className="mt-5 rounded-xl bg-emerald-600 px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-emerald-500"
                  >
                    {lang === "ka"
                      ? "საჩვენებელი მონაცემების ჩატვირთვა"
                      : "Load Sample Data"}
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  {displayedIssues.map((issue) => {
                    const isSaved = savedIds.includes(issue.id);
                    return (
                      <div
                        key={issue.id}
                        className="rounded-2xl border border-emerald-500/15 bg-emerald-950/20 p-6 backdrop-blur-xl transition hover:border-emerald-400/30 hover:bg-emerald-950/30"
                      >
                        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                          <div className="space-y-2.5">
                            <div className="flex flex-wrap items-center gap-2">
                              {getStatusLabel(issue.status)}
                              {getPriorityLabel(issue.priority)}
                              <span className="rounded-md border border-emerald-500/20 bg-emerald-950/50 px-2.5 py-1 text-xs font-medium text-[#c5d6cc]">
                                {getDistrictName(issue.district)}
                              </span>
                              <span className="rounded-md border border-teal-400/20 bg-teal-500/10 px-2.5 py-1 text-xs font-medium text-teal-200">
                                {getCategoryName(issue.category)}
                              </span>
                            </div>

                            <h3 className="text-lg font-bold text-[#f3faf5]">
                              {issue.title}
                            </h3>
                            <p className="max-w-4xl text-sm leading-relaxed text-[#b8ccc0]">
                              {issue.description}
                            </p>
                          </div>

                          <div className="flex shrink-0 items-center gap-2">
                            <button
                              onClick={() => handleUpvote(issue.id)}
                              className="rounded-xl border border-emerald-500/20 bg-emerald-950/40 px-3.5 py-2 text-xs font-semibold text-[#d4e3da] transition hover:border-emerald-400/50 hover:bg-emerald-500/15 hover:text-emerald-200"
                            >
                              {lang === "ka" ? "მხარდაჭერა" : "Support"} ({issue.upvotes || 0})
                            </button>

                            <button
                              onClick={() => toggleSaveIssue(issue.id)}
                              className={`rounded-xl border px-3.5 py-2 text-xs font-semibold transition ${
                                isSaved
                                  ? "border-emerald-400/40 bg-emerald-500/15 text-emerald-200"
                                  : "border-emerald-500/15 bg-emerald-950/30 text-[#8da397] hover:text-white"
                              }`}
                            >
                              {isSaved
                                ? lang === "ka"
                                  ? "შენახულია"
                                  : "Saved"
                                : lang === "ka"
                                ? "შენახვა"
                                : "Save"}
                            </button>

                            {activeTab === "MANAGE" && user.role === "ADMIN" && (
                              <div className="flex items-center gap-2">
                                <select
                                  value={issue.status}
                                  onChange={(e) =>
                                    handleStatusChange(issue.id, e.target.value)
                                  }
                                  className="rounded-xl border border-emerald-500/20 bg-[#08120e] px-3 py-2 text-xs font-medium text-[#eef5f0] outline-none"
                                >
                                  <option value="OPEN">
                                    {lang === "ka" ? "ღია" : "Open"}
                                  </option>
                                  <option value="IN_PROGRESS">
                                    {lang === "ka" ? "მუშავდება" : "In Progress"}
                                  </option>
                                  <option value="RESOLVED">
                                    {lang === "ka" ? "დასუფთავებული" : "Resolved"}
                                  </option>
                                </select>
                                <button
                                  onClick={() => handleDelete(issue.id)}
                                  className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs font-semibold text-rose-300 hover:bg-rose-500/20"
                                >
                                  {lang === "ka" ? "წაშლა" : "Delete"}
                                </button>
                              </div>
                            )}
                          </div>
                        </div>

                        {/* Comments */}
                        <div className="mt-4 border-t border-emerald-500/10 pt-3.5">
                          <button
                            onClick={() =>
                              setExpandedComments((prev) => ({
                                ...prev,
                                [issue.id]: !prev[issue.id],
                              }))
                            }
                            className="text-xs font-medium text-[#8da397] transition hover:text-emerald-200"
                          >
                            {lang === "ka" ? "კომენტარები" : "Comments"} (
                            {issue.comments?.length || 0})
                          </button>

                          {expandedComments[issue.id] && (
                            <div className="mt-3 space-y-3">
                              {issue.comments && issue.comments.length > 0 && (
                                <div className="space-y-2">
                                  {issue.comments.map((c) => (
                                    <div
                                      key={c.id}
                                      className="rounded-xl border border-emerald-500/10 bg-[#08120e]/80 px-4 py-2.5 text-sm"
                                    >
                                      <span className="font-semibold text-emerald-300">
                                        {c.author}:{" "}
                                      </span>
                                      <span className="text-[#b8ccc0]">{c.text}</span>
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
                                  placeholder={
                                    lang === "ka"
                                      ? "დაწერე კომენტარი..."
                                      : "Write a comment..."
                                  }
                                  className="flex-1 rounded-xl border border-emerald-500/15 bg-[#08120e] px-4 py-2 text-sm text-[#eef5f0] placeholder-[#637a6d] outline-none focus:border-emerald-400/50"
                                />
                                <button
                                  onClick={() => handleAddComment(issue.id)}
                                  className="rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-emerald-500"
                                >
                                  {lang === "ka" ? "გაგზავნა" : "Send"}
                                </button>
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </>
          )}
        </main>
      </div>

      {/* Create Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md">
          <div className="w-full max-w-lg rounded-2xl border border-emerald-500/20 bg-[#08130e] p-7 text-[#eef5f0] shadow-2xl">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-lg font-bold text-[#f3faf5]">
                {lang === "ka"
                  ? "ახალი შეტყობინების დამატება"
                  : "Submit New Report"}
              </h2>
              <button
                onClick={() => setShowCreateModal(false)}
                className="rounded-lg bg-emerald-500/15 px-3 py-1 text-xs font-semibold text-emerald-200 hover:bg-emerald-500/25"
              >
                {lang === "ka" ? "დახურვა" : "Close"}
              </button>
            </div>

            <form onSubmit={handleCreateIssue} className="space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#b8ccc0]">
                  {lang === "ka" ? "საკითხის სათაური" : "Issue Title"}
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder={
                    lang === "ka"
                      ? "მაგ: დაბინძურებული სკვერი ან ნარჩენები"
                      : "e.g. Waste accumulation in park"
                  }
                  className="w-full rounded-xl border border-emerald-500/15 bg-[#050a08] px-4 py-2.5 text-sm text-[#eef5f0] placeholder-[#637a6d] outline-none focus:border-emerald-400"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-[#b8ccc0]">
                    {lang === "ka" ? "რაიონი / უბანი" : "District"}
                  </label>
                  <select
                    value={district}
                    onChange={(e) => setDistrict(e.target.value)}
                    className="w-full rounded-xl border border-emerald-500/15 bg-[#050a08] px-3 py-2.5 text-sm text-[#eef5f0] outline-none focus:border-emerald-400"
                  >
                    {DISTRICTS.filter((d) => d !== "ყველა უბანი").map((d) => (
                      <option key={d} value={d}>
                        {getDistrictName(d)}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-medium text-[#b8ccc0]">
                    {lang === "ka" ? "პრიორიტეტი" : "Priority"}
                  </label>
                  <select
                    value={priority}
                    onChange={(e) => setPriority(e.target.value)}
                    className="w-full rounded-xl border border-emerald-500/15 bg-[#050a08] px-3 py-2.5 text-sm text-[#eef5f0] outline-none focus:border-emerald-400"
                  >
                    <option value="LOW">{lang === "ka" ? "დაბალი" : "Low"}</option>
                    <option value="MEDIUM">
                      {lang === "ka" ? "საშუალო" : "Medium"}
                    </option>
                    <option value="CRITICAL">
                      {lang === "ka" ? "სასწრაფო" : "Urgent"}
                    </option>
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#b8ccc0]">
                  {lang === "ka" ? "კატეგორია" : "Category"}
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full rounded-xl border border-emerald-500/15 bg-[#050a08] px-3 py-2.5 text-sm text-[#eef5f0] outline-none focus:border-emerald-400"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {getCategoryName(c)}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#b8ccc0]">
                  {lang === "ka" ? "დეტალური აღწერა" : "Detailed Description"}
                </label>
                <textarea
                  required
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder={
                    lang === "ka"
                      ? "მიუთითეთ ზუსტი მისამართი და მდგომარეობა..."
                      : "Describe the exact address and condition..."
                  }
                  className="w-full rounded-xl border border-emerald-500/15 bg-[#050a08] px-4 py-2.5 text-sm text-[#eef5f0] placeholder-[#637a6d] outline-none focus:border-emerald-400"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-xl bg-emerald-600 py-3 text-sm font-semibold text-white transition hover:bg-emerald-500 disabled:opacity-60"
              >
                {submitting
                  ? lang === "ka"
                    ? "იგზავნება..."
                    : "Submitting..."
                  : lang === "ka"
                  ? "გამოქვეყნება"
                  : "Publish Report"}
              </button>
            </form>
          </div>
        </div>
      )}

      <CookieBanner lang={lang} />
    </div>
  );
}