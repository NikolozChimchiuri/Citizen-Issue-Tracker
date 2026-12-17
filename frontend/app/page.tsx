"use client";

import React, { useState, useEffect, useCallback, useMemo } from "react";
import { useRouter } from "next/navigation";
import CookieBanner from "../components/CookieBanner";
import TbilisiMap from "../components/TbilisiMap";
import CommunityHub from "../components/CommunityHub";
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

interface NotificationItem {
  id: string;
  textKa: string;
  textEn: string;
  time: string;
  read: boolean;
}

type NavTab =
  | "ALL"
  | "ACTIVE"
  | "RATING"
  | "SAVED"
  | "MY_REPORTS"
  | "MAP"
  | "COMMUNITY"
  | "STATS"
  | "MANAGE";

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
  const [lang, setLang] = useState<Lang>("en");
  const [activeTab, setActiveTab] = useState<NavTab>("ALL");
  const [issues, setIssues] = useState<Issue[]>([]);
  const [savedIds, setSavedIds] = useState<number[]>([]);
  const [myIssueIds, setMyIssueIds] = useState<number[]>([]);
  const [issueImages, setIssueImages] = useState<Record<number, string>>({});
  const [loading, setLoading] = useState(true);
  const [selectedDistrict, setSelectedDistrict] = useState("ყველა უბანი");
  const [selectedStatus, setSelectedStatus] = useState("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [copiedId, setCopiedId] = useState<number | null>(null);

  // Notifications
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [showNotifMenu, setShowNotifMenu] = useState(false);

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
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Comments
  const [commentInputs, setCommentInputs] = useState<Record<number, string>>({});
  const [expandedComments, setExpandedComments] = useState<Record<number, boolean>>({});

  const toggleLanguage = () => {
    const next: Lang = lang === "ka" ? "en" : "ka";
    setLang(next);
    saveLang(next);
  };

  const addNotification = (textKa: string, textEn: string) => {
    const newItem: NotificationItem = {
      id: Date.now().toString(),
      textKa,
      textEn,
      time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      read: false,
    };
    setNotifications((prev) => {
      const updated = [newItem, ...prev].slice(0, 15);
      localStorage.setItem("tbilisi_notifications", JSON.stringify(updated));
      return updated;
    });
  };

  const markAllRead = () => {
    setNotifications((prev) => {
      const updated = prev.map((n) => ({ ...n, read: true }));
      localStorage.setItem("tbilisi_notifications", JSON.stringify(updated));
      return updated;
    });
  };

  const handleGoHome = () => {
    setActiveTab("ALL");
    setSelectedStatus("ALL");
    setSelectedDistrict("ყველა უბანი");
    setSearchQuery("");
    setShowNotifMenu(false);
    router.push("/");
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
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
      if (storedSaved) setSavedIds(JSON.parse(storedSaved));

      const storedMine = localStorage.getItem("my_issue_ids");
      if (storedMine) setMyIssueIds(JSON.parse(storedMine));

      const storedImgs = localStorage.getItem("issue_images_map");
      if (storedImgs) setIssueImages(JSON.parse(storedImgs));

      const storedNotifs = localStorage.getItem("tbilisi_notifications");
      if (storedNotifs) setNotifications(JSON.parse(storedNotifs));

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
      const exists = prev.includes(id);
      const updated = exists ? prev.filter((item) => item !== id) : [...prev, id];
      localStorage.setItem("saved_issue_ids", JSON.stringify(updated));
      return updated;
    });
  };

  const handleShare = (id: number) => {
    const shareUrl = `${window.location.origin}/?issue=${id}`;
    navigator.clipboard.writeText(shareUrl).then(() => {
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1800);
    });
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 1.5 * 1024 * 1024) {
      alert(lang === "ka" ? "ფოტო 1.5MB-ზე ნაკლები უნდა იყოს" : "Image must be under 1.5MB");
      return;
    }
    const reader = new FileReader();
    reader.onloadend = () => {
      setPreviewImage(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleExportCSV = () => {
    const headers = ["ID", "Title", "District", "Category", "Priority", "Status", "Upvotes"];
    const rows = issues.map((i) => [
      i.id,
      `"${i.title.replace(/"/g, '""')}"`,
      `"${i.district}"`,
      `"${i.category}"`,
      i.priority,
      i.status,
      i.upvotes || 0,
    ]);
    const csvContent = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob(["\uFEFF" + csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `tbilisi-360-reports-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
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

  // Duplicate detection while typing new report
  const possibleDuplicates = useMemo(() => {
    const q = title.trim().toLowerCase();
    if (q.length < 4) return [];
    return issues.filter(
      (i) => i.district === district && i.title.toLowerCase().includes(q)
    );
  }, [title, district, issues]);

  if (!authChecked || !user || !token) {
    return (
      <div className="flex min-h-screen w-full items-center justify-center bg-[#121110] text-sm text-stone-400">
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
        addNotification(
          "საჩვენებელი მონაცემები ჩაიტვირთა",
          "Sample reports loaded"
        );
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
      const finalDescription = isAnonymous
        ? `${description}\n\n[Anonymous]`
        : description;

      const res = await fetch(`${API_URL}/api/issues`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          title,
          description: finalDescription,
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
        const created = await res.json();
        if (created?.id) {
          setMyIssueIds((prev) => {
            const updated = [...prev, created.id];
            localStorage.setItem("my_issue_ids", JSON.stringify(updated));
            return updated;
          });
          if (previewImage) {
            setIssueImages((prev) => {
              const updated = { ...prev, [created.id]: previewImage };
              localStorage.setItem("issue_images_map", JSON.stringify(updated));
              return updated;
            });
          }
        }
        addNotification(
          `ახალი რეპორტი დაემატა: "${title}"`,
          `New report published: "${title}"`
        );
        setTitle("");
        setDescription("");
        setPreviewImage(null);
        setIsAnonymous(false);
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
        addNotification(
          `რეპორტის სტატუსი შეიცვალა: ${newStatus}`,
          `Report #${id} status updated to ${newStatus}`
        );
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
        addNotification(
          `დაამატე კომენტარი რეპორტზე #${issueId}`,
          `You commented on report #${issueId}`
        );
      }
    } catch (err) {
      console.error("Comment error:", err);
    }
  };

  const displayedIssues = issues
    .filter((issue) => {
      if (activeTab === "ACTIVE" && issue.status === "RESOLVED") return false;
      if (activeTab === "SAVED" && !savedIds.includes(issue.id)) return false;
      if (activeTab === "MY_REPORTS" && !myIssueIds.includes(issue.id)) return false;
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

  const unreadCount = notifications.filter((n) => !n.read).length;

  const userBadge =
    myIssueIds.length >= 5
      ? { ka: "უბნის მცველი", en: "District Guardian" }
      : myIssueIds.length >= 2
      ? { ka: "აქტიური მოქალაქე", en: "Active Citizen" }
      : { ka: "ახალი წევრი", en: "New Member" };

  const getStatusLabel = (status: string) => {
    if (status === "OPEN") {
      return (
        <span className="rounded-md border border-amber-400/25 bg-amber-400/10 px-2.5 py-1 text-xs font-medium text-amber-200">
          {lang === "ka" ? "განხილვაში" : "Open"}
        </span>
      );
    }
    if (status === "IN_PROGRESS") {
      return (
        <span className="rounded-md border border-sky-400/25 bg-sky-400/10 px-2.5 py-1 text-xs font-medium text-sky-200">
          {lang === "ka" ? "მუშავდება" : "In Progress"}
        </span>
      );
    }
    return (
      <span className="rounded-md border border-emerald-400/30 bg-emerald-500/10 px-2.5 py-1 text-xs font-medium text-emerald-300">
        {lang === "ka" ? "მოგვარებული" : "Resolved"}
      </span>
    );
  };

  const getPriorityLabel = (prio: string) => {
    if (prio === "CRITICAL") {
      return (
        <span className="rounded-md border border-rose-400/25 bg-rose-500/10 px-2.5 py-1 text-xs font-medium text-rose-200">
          {lang === "ka" ? "სასწრაფო" : "Urgent"}
        </span>
      );
    }
    if (prio === "MEDIUM") {
      return (
        <span className="rounded-md border border-orange-400/25 bg-orange-500/10 px-2.5 py-1 text-xs font-medium text-orange-200">
          {lang === "ka" ? "საშუალო" : "Medium"}
        </span>
      );
    }
    return (
      <span className="rounded-md border border-stone-800 bg-[#1c1b19] px-2.5 py-1 text-xs font-medium text-stone-400">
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
    { id: "MY_REPORTS", ka: "ჩემი", en: "My Reports" },
    { id: "MAP", ka: "რუკა", en: "Map" },
    { id: "COMMUNITY", ka: "ქალაქი", en: "City Hub" },
    { id: "STATS", ka: "სტატისტიკა", en: "Statistics" },
    { id: "MANAGE", ka: "მართვა", en: "Manage", adminOnly: true },
  ];

  return (
    <div className="relative min-h-screen w-full bg-[#121110] text-[#f3f2ee] selection:bg-emerald-500 selection:text-stone-950">
      {/* Subtle Warm Ambient Blur */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -left-32 -top-32 h-[540px] w-[540px] rounded-full bg-stone-700/12 blur-[150px]" />
        <div className="absolute right-0 top-1/4 h-[500px] w-[500px] rounded-full bg-emerald-800/10 blur-[150px]" />
        <div className="absolute bottom-0 left-1/3 h-[420px] w-[420px] rounded-full bg-amber-900/10 blur-[140px]" />
      </div>

      {/* Full-Width Top Navigation Bar */}
      <header className="sticky top-0 z-30 w-full border-b border-stone-800/80 bg-[#121110]/85 backdrop-blur-2xl">
        <div className="flex w-full items-center justify-between gap-4 px-6 py-4 lg:px-10">
          {/* Clickable Brand Logo -> Returns to Home Page */}
          <button
            type="button"
            onClick={handleGoHome}
            className="group flex items-center gap-3 text-left transition hover:opacity-90"
          >
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-400 transition-transform group-hover:scale-125" />
            <div className="flex items-baseline gap-2.5">
              <span className="text-base font-bold tracking-tight text-[#f7f6f2] transition group-hover:text-emerald-300">
                {lang === "ka" ? "თბილისი 360" : "Tbilisi 360"}
              </span>
              <span className="text-stone-700">|</span>
              <span className="hidden text-xs font-medium text-stone-400 sm:inline">
                {lang === "ka" ? "პორტალი" : "Portal"}
              </span>
            </div>
          </button>

          {/* Center Navigation */}
          <nav className="hidden items-center gap-1 rounded-xl border border-stone-800 bg-[#181715] p-1 lg:flex">
            {navItems
              .filter((item) => !item.adminOnly || user.role === "ADMIN")
              .map((item) => (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition ${
                    activeTab === item.id
                      ? "bg-[#262422] text-[#f7f6f2]"
                      : "text-stone-400 hover:text-stone-200"
                  }`}
                >
                  {lang === "ka" ? item.ka : item.en}
                </button>
              ))}
          </nav>

          {/* Right Controls */}
          <div className="flex items-center gap-2.5">
            {/* Notifications Dropdown */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setShowNotifMenu((prev) => !prev);
                  markAllRead();
                }}
                className="relative rounded-lg border border-stone-800 bg-[#181715] px-3 py-1.5 text-xs font-semibold text-stone-300 transition hover:border-stone-700 hover:text-white"
              >
                {lang === "ka" ? "შეტყ." : "Alerts"}
                {unreadCount > 0 && (
                  <span className="ml-1.5 rounded-full bg-emerald-500 px-1.5 py-0.5 text-[10px] font-bold text-stone-950">
                    {unreadCount}
                  </span>
                )}
              </button>

              {showNotifMenu && (
                <div className="absolute right-0 mt-2 w-72 rounded-2xl border border-stone-800 bg-[#181715] p-4 shadow-2xl">
                  <p className="mb-2 text-xs font-bold text-[#f7f6f2]">
                    {lang === "ka" ? "ბოლო აქტივობა" : "Recent Activity"}
                  </p>
                  {notifications.length === 0 ? (
                    <p className="text-xs text-stone-500">
                      {lang === "ka" ? "შეტყობინებები არ არის" : "No notifications yet"}
                    </p>
                  ) : (
                    <div className="max-h-56 space-y-2 overflow-y-auto pr-1">
                      {notifications.map((n) => (
                        <div
                          key={n.id}
                          className="rounded-xl border border-stone-800/70 bg-[#121110] p-2.5 text-xs"
                        >
                          <p className="text-stone-200">
                            {lang === "ka" ? n.textKa : n.textEn}
                          </p>
                          <p className="mt-1 text-[10px] text-stone-500">{n.time}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={toggleLanguage}
              className="rounded-lg border border-stone-800 bg-[#181715] px-3 py-1.5 text-xs font-semibold text-stone-300 transition hover:border-stone-700 hover:text-white"
            >
              <span className={lang === "ka" ? "text-emerald-400" : "text-stone-500"}>
                ქარ
              </span>
              <span className="mx-1.5 text-stone-700">/</span>
              <span className={lang === "en" ? "text-emerald-400" : "text-stone-500"}>
                ENG
              </span>
            </button>

            <button
              onClick={() => setShowCreateModal(true)}
              className="rounded-lg bg-[#f3f2ee] px-4 py-2 text-xs font-semibold text-[#121110] transition hover:bg-white"
            >
              {lang === "ka" ? "+ შეტყობინება" : "+ New Report"}
            </button>

            <div className="hidden items-center gap-3 border-l border-stone-800 pl-3 sm:flex">
              <span className="text-xs font-medium text-stone-300">
                {user.fullName}
              </span>
              <button
                onClick={handleLogout}
                className="rounded-lg border border-stone-800 px-3 py-1.5 text-xs font-medium text-stone-400 transition hover:border-rose-500/30 hover:text-rose-300"
              >
                {lang === "ka" ? "გამოსვლა" : "Log out"}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Sub-Nav */}
        <div className="flex gap-1 overflow-x-auto border-t border-stone-800/60 px-6 py-2 lg:hidden">
          {navItems
            .filter((item) => !item.adminOnly || user.role === "ADMIN")
            .map((item) => (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`shrink-0 rounded-lg px-3 py-1.5 text-xs font-medium ${
                  activeTab === item.id
                    ? "bg-[#262422] text-[#f7f6f2]"
                    : "text-stone-400"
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
          <div className="rounded-2xl border border-stone-800/90 bg-[#171614]/90 p-4 backdrop-blur-xl">
            <p className="mb-3 px-2 text-xs font-semibold uppercase tracking-wider text-stone-400">
              {lang === "ka" ? "მდგომარეობა" : "Status"}
            </p>
            <div className="space-y-1">
              {[
                { id: "ALL", ka: "ყველა განცხადება", en: "All Reports", count: stats.total },
                { id: "OPEN", ka: "ღია / საყურადღებო", en: "Needs Attention", count: stats.open },
                { id: "IN_PROGRESS", ka: "მუშავდება", en: "In Progress", count: stats.inProgress },
                { id: "RESOLVED", ka: "მოგვარებული", en: "Resolved", count: stats.resolved },
              ].map((s) => (
                <button
                  key={s.id}
                  onClick={() => setSelectedStatus(s.id)}
                  className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-xs font-medium transition ${
                    selectedStatus === s.id
                      ? "bg-[#242220] text-[#f7f6f2]"
                      : "text-stone-400 hover:bg-[#1e1c1a] hover:text-stone-200"
                  }`}
                >
                  <span>{lang === "ka" ? s.ka : s.en}</span>
                  <span className="text-stone-500">{s.count}</span>
                </button>
              ))}
            </div>
          </div>

          {/* District Filter */}
          <div className="rounded-2xl border border-stone-800/90 bg-[#171614]/90 p-4 backdrop-blur-xl">
            <p className="mb-3 px-2 text-xs font-semibold uppercase tracking-wider text-stone-400">
              {lang === "ka" ? "თბილისის რაიონები" : "Tbilisi Districts"}
            </p>
            <div className="max-h-[420px] space-y-1 overflow-y-auto pr-1">
              {DISTRICTS.map((d) => (
                <button
                  key={d}
                  onClick={() => handleDistrictChange(d)}
                  className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-xs font-medium transition ${
                    selectedDistrict === d
                      ? "bg-[#242220] text-emerald-400"
                      : "text-stone-400 hover:bg-[#1e1c1a] hover:text-stone-200"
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
          {/* Profile Banner for MY_REPORTS tab */}
          {activeTab === "MY_REPORTS" && (
            <div className="flex flex-col justify-between gap-4 rounded-2xl border border-stone-800 bg-[#171614]/90 p-6 sm:flex-row sm:items-center">
              <div>
                <div className="flex items-center gap-3">
                  <h2 className="text-xl font-bold text-[#f7f6f2]">{user.fullName}</h2>
                  <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-0.5 text-xs font-semibold text-emerald-300">
                    {lang === "ka" ? userBadge.ka : userBadge.en}
                  </span>
                </div>
                <p className="mt-1 text-xs text-stone-400">{user.email}</p>
              </div>
              <div className="flex gap-6 text-center">
                <div>
                  <p className="text-lg font-bold text-[#f7f6f2]">{myIssueIds.length}</p>
                  <p className="text-[11px] text-stone-400">
                    {lang === "ka" ? "ჩემი რეპორტი" : "Submitted"}
                  </p>
                </div>
                <div>
                  <p className="text-lg font-bold text-emerald-400">{savedIds.length}</p>
                  <p className="text-[11px] text-stone-400">
                    {lang === "ka" ? "შენახული" : "Saved"}
                  </p>
                </div>
              </div>
            </div>
          )}

          {activeTab === "MAP" ? (
            <TbilisiMap
              lang={lang}
              issues={issues}
              onSelectDistrict={(d) => {
                handleDistrictChange(d);
                setActiveTab("ALL");
              }}
            />
          ) : activeTab === "COMMUNITY" ? (
            <CommunityHub
              lang={lang}
              issues={issues}
              userName={user.fullName}
              myReportCount={myIssueIds.length}
            />
          ) : activeTab === "STATS" ? (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold text-[#f7f6f2]">
                  {lang === "ka" ? "ქალაქის სტატისტიკა" : "City Overview"}
                </h2>
                <button
                  type="button"
                  onClick={handleExportCSV}
                  className="rounded-xl border border-stone-700 bg-[#181715] px-4 py-2 text-xs font-semibold text-stone-200 transition hover:bg-stone-800"
                >
                  {lang === "ka" ? "ექსპორტი (CSV)" : "Export CSV"}
                </button>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <div className="rounded-2xl border border-stone-800/90 bg-[#171614]/90 p-6 backdrop-blur-xl">
                  <p className="text-xs font-medium text-stone-400">
                    {lang === "ka" ? "სულ შეტყობინება" : "Total Reports"}
                  </p>
                  <p className="mt-2 text-3xl font-bold text-[#f7f6f2]">{stats.total}</p>
                </div>
                <div className="rounded-2xl border border-stone-800/90 bg-[#171614]/90 p-6 backdrop-blur-xl">
                  <p className="text-xs font-medium text-amber-300">
                    {lang === "ka" ? "ღია" : "Open"}
                  </p>
                  <p className="mt-2 text-3xl font-bold text-amber-200">{stats.open}</p>
                </div>
                <div className="rounded-2xl border border-stone-800/90 bg-[#171614]/90 p-6 backdrop-blur-xl">
                  <p className="text-xs font-medium text-sky-300">
                    {lang === "ka" ? "მიმდინარე" : "In Progress"}
                  </p>
                  <p className="mt-2 text-3xl font-bold text-sky-200">
                    {stats.inProgress}
                  </p>
                </div>
                <div className="rounded-2xl border border-stone-800/90 bg-[#171614]/90 p-6 backdrop-blur-xl">
                  <p className="text-xs font-medium text-emerald-400">
                    {lang === "ka" ? "მოგვარებული" : "Resolved"}
                  </p>
                  <p className="mt-2 text-3xl font-bold text-emerald-300">
                    {stats.resolved}
                  </p>
                </div>
              </div>

              <div className="rounded-2xl border border-stone-800/90 bg-[#171614]/90 p-6 backdrop-blur-xl">
                <h2 className="mb-4 text-sm font-bold text-[#f7f6f2]">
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
                        className="flex items-center justify-between rounded-xl border border-stone-800/70 bg-[#121110] px-4 py-3 text-xs"
                      >
                        <span className="text-stone-300">{getDistrictName(d)}</span>
                        <span className="font-bold text-emerald-400">{count}</span>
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
                  <div className="rounded-2xl border border-stone-800/90 bg-[#171614]/90 px-4 py-3.5 backdrop-blur-xl">
                    <p className="text-[11px] text-stone-400">
                      {lang === "ka" ? "სულ" : "Total"}
                    </p>
                    <p className="mt-1 text-xl font-bold text-[#f7f6f2]">{stats.total}</p>
                  </div>
                  <div className="rounded-2xl border border-stone-800/90 bg-[#171614]/90 px-4 py-3.5 backdrop-blur-xl">
                    <p className="text-[11px] text-amber-300">
                      {lang === "ka" ? "ღია" : "Open"}
                    </p>
                    <p className="mt-1 text-xl font-bold text-amber-200">{stats.open}</p>
                  </div>
                  <div className="rounded-2xl border border-stone-800/90 bg-[#171614]/90 px-4 py-3.5 backdrop-blur-xl">
                    <p className="text-[11px] text-sky-300">
                      {lang === "ka" ? "პროცესში" : "Active"}
                    </p>
                    <p className="mt-1 text-xl font-bold text-sky-200">
                      {stats.inProgress}
                    </p>
                  </div>
                  <div className="rounded-2xl border border-stone-800/90 bg-[#171614]/90 px-4 py-3.5 backdrop-blur-xl">
                    <p className="text-[11px] text-emerald-400">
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
                    className="h-full w-full rounded-2xl border border-stone-800/90 bg-[#171614]/90 px-5 py-3.5 text-sm text-[#f3f2ee] placeholder-stone-500 outline-none backdrop-blur-xl transition focus:border-stone-600 focus:bg-[#1c1b19]"
                  />
                </div>
              </div>

              {/* Issues List */}
              {loading ? (
                <div className="rounded-2xl border border-stone-800/90 bg-[#171614]/90 p-16 text-center text-sm text-stone-400 backdrop-blur-xl">
                  {lang === "ka" ? "იტვირთება მონაცემები..." : "Loading reports..."}
                </div>
              ) : displayedIssues.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-stone-800 bg-[#171614]/60 p-16 text-center backdrop-blur-xl">
                  <p className="text-base font-semibold text-[#f7f6f2]">
                    {lang === "ka"
                      ? "განცხადებები არ მოიძებნა"
                      : "No reports found"}
                  </p>
                  <p className="mt-1.5 text-sm text-stone-400">
                    {lang === "ka"
                      ? "დაამატე ახალი შეტყობინება ან ჩატვირთე საჩვენებელი მონაცემები"
                      : "Submit a new report or load sample data"}
                  </p>
                  {activeTab !== "MY_REPORTS" && (
                    <button
                      onClick={handleSeedDemo}
                      className="mt-5 rounded-xl bg-[#f3f2ee] px-5 py-2.5 text-xs font-semibold text-[#121110] transition hover:bg-white"
                    >
                      {lang === "ka"
                        ? "საჩვენებელი მონაცემების ჩატვირთვა"
                        : "Load Sample Data"}
                    </button>
                  )}
                </div>
              ) : (
                <div className="space-y-4">
                  {displayedIssues.map((issue) => {
                    const isSaved = savedIds.includes(issue.id);
                    const attachedPhoto = issueImages[issue.id];
                    const canManage =
                      (activeTab === "MANAGE" && user.role === "ADMIN") ||
                      myIssueIds.includes(issue.id);

                    return (
                      <div
                        key={issue.id}
                        className="rounded-2xl border border-stone-800/90 bg-[#171614]/90 p-6 backdrop-blur-xl transition hover:border-stone-700"
                      >
                        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                          <div className="space-y-2.5">
                            <div className="flex flex-wrap items-center gap-2">
                              {getStatusLabel(issue.status)}
                              {getPriorityLabel(issue.priority)}
                              <span className="rounded-md border border-stone-800 bg-[#11100f] px-2.5 py-1 text-xs font-medium text-stone-300">
                                {getDistrictName(issue.district)}
                              </span>
                              <span className="rounded-md border border-stone-800 bg-[#11100f] px-2.5 py-1 text-xs font-medium text-stone-400">
                                {getCategoryName(issue.category)}
                              </span>
                            </div>

                            <h3 className="text-lg font-bold text-[#f7f6f2]">
                              {issue.title}
                            </h3>
                            <p className="max-w-4xl whitespace-pre-line text-sm leading-relaxed text-stone-400">
                              {issue.description}
                            </p>

                            {attachedPhoto && (
                              <div className="pt-2">
                                <img
                                  src={attachedPhoto}
                                  alt={issue.title}
                                  className="max-h-64 rounded-xl border border-stone-800 object-cover"
                                />
                              </div>
                            )}
                          </div>

                          <div className="flex shrink-0 flex-wrap items-center gap-2">
                            <button
                              onClick={() => handleUpvote(issue.id)}
                              className="rounded-xl border border-stone-800 bg-[#11100f] px-3.5 py-2 text-xs font-semibold text-stone-200 transition hover:border-stone-600 hover:text-white"
                            >
                              {lang === "ka" ? "მხარდაჭერა" : "Support"} ({issue.upvotes || 0})
                            </button>

                            <button
                              onClick={() => toggleSaveIssue(issue.id)}
                              className={`rounded-xl border px-3.5 py-2 text-xs font-semibold transition ${
                                isSaved
                                  ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-300"
                                  : "border-stone-800 bg-[#11100f] text-stone-400 hover:text-stone-200"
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

                            <button
                              onClick={() => handleShare(issue.id)}
                              className="rounded-xl border border-stone-800 bg-[#11100f] px-3.5 py-2 text-xs font-semibold text-stone-400 transition hover:text-stone-200"
                            >
                              {copiedId === issue.id
                                ? lang === "ka"
                                  ? "დაკოპირდა"
                                  : "Copied"
                                : lang === "ka"
                                ? "გაზიარება"
                                : "Share"}
                            </button>

                            {canManage && (
                              <div className="flex items-center gap-2">
                                {user.role === "ADMIN" && (
                                  <select
                                    value={issue.status}
                                    onChange={(e) =>
                                      handleStatusChange(issue.id, e.target.value)
                                    }
                                    className="rounded-xl border border-stone-800 bg-[#11100f] px-3 py-2 text-xs font-medium text-[#f3f2ee] outline-none"
                                  >
                                    <option value="OPEN">
                                      {lang === "ka" ? "ღია" : "Open"}
                                    </option>
                                    <option value="IN_PROGRESS">
                                      {lang === "ka" ? "მუშავდება" : "In Progress"}
                                    </option>
                                    <option value="RESOLVED">
                                      {lang === "ka" ? "მოგვარებული" : "Resolved"}
                                    </option>
                                  </select>
                                )}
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
                        <div className="mt-4 border-t border-stone-800/80 pt-3.5">
                          <button
                            onClick={() =>
                              setExpandedComments((prev) => ({
                                ...prev,
                                [issue.id]: !prev[issue.id],
                              }))
                            }
                            className="text-xs font-medium text-stone-400 transition hover:text-stone-200"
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
                                      className="rounded-xl border border-stone-800/60 bg-[#11100f] px-4 py-2.5 text-sm"
                                    >
                                      <span className="font-semibold text-stone-200">
                                        {c.author}:{" "}
                                      </span>
                                      <span className="text-stone-400">{c.text}</span>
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
                                  className="flex-1 rounded-xl border border-stone-800 bg-[#11100f] px-4 py-2 text-sm text-[#f3f2ee] placeholder-stone-500 outline-none focus:border-stone-600"
                                />
                                <button
                                  onClick={() => handleAddComment(issue.id)}
                                  className="rounded-xl bg-[#f3f2ee] px-4 py-2 text-xs font-semibold text-[#121110] transition hover:bg-white"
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
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-md">
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-stone-800 bg-[#181715] p-7 text-[#f3f2ee] shadow-2xl">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-lg font-bold text-[#f7f6f2]">
                {lang === "ka"
                  ? "ახალი შეტყობინების დამატება"
                  : "Submit New Report"}
              </h2>
              <button
                onClick={() => setShowCreateModal(false)}
                className="rounded-lg bg-stone-800 px-3 py-1 text-xs font-semibold text-stone-300 hover:bg-stone-700"
              >
                {lang === "ka" ? "დახურვა" : "Close"}
              </button>
            </div>

            <form onSubmit={handleCreateIssue} className="space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-stone-300">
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
                  className="w-full rounded-xl border border-stone-800 bg-[#11100f] px-4 py-2.5 text-sm text-[#f3f2ee] placeholder-stone-500 outline-none focus:border-stone-600"
                />

                {/* Duplicate Check Warning */}
                {possibleDuplicates.length > 0 && (
                  <div className="mt-2 rounded-xl border border-amber-400/25 bg-amber-400/10 p-3 text-xs text-amber-200">
                    {lang === "ka"
                      ? "მსგავსი განცხადება ამ უბანში უკვე არსებობს:"
                      : "Similar report already exists in this district:"}{" "}
                    <span className="font-semibold">
                      {possibleDuplicates[0].title}
                    </span>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-stone-300">
                    {lang === "ka" ? "რაიონი / უბანი" : "District"}
                  </label>
                  <select
                    value={district}
                    onChange={(e) => setDistrict(e.target.value)}
                    className="w-full rounded-xl border border-stone-800 bg-[#11100f] px-3 py-2.5 text-sm text-[#f3f2ee] outline-none focus:border-stone-600"
                  >
                    {DISTRICTS.filter((d) => d !== "ყველა უბანი").map((d) => (
                      <option key={d} value={d}>
                        {getDistrictName(d)}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-medium text-stone-300">
                    {lang === "ka" ? "პრიორიტეტი" : "Priority"}
                  </label>
                  <select
                    value={priority}
                    onChange={(e) => setPriority(e.target.value)}
                    className="w-full rounded-xl border border-stone-800 bg-[#11100f] px-3 py-2.5 text-sm text-[#f3f2ee] outline-none focus:border-stone-600"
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
                <label className="mb-1.5 block text-xs font-medium text-stone-300">
                  {lang === "ka" ? "კატეგორია" : "Category"}
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full rounded-xl border border-stone-800 bg-[#11100f] px-3 py-2.5 text-sm text-[#f3f2ee] outline-none focus:border-stone-600"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {getCategoryName(c)}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-stone-300">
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
                  className="w-full rounded-xl border border-stone-800 bg-[#11100f] px-4 py-2.5 text-sm text-[#f3f2ee] placeholder-stone-500 outline-none focus:border-stone-600"
                />
              </div>

              {/* Photo Attachment */}
              <div>
                <label className="mb-1.5 block text-xs font-medium text-stone-300">
                  {lang === "ka" ? "ფოტოს მიმაგრება (არასავალდებულო)" : "Attach Photo (optional)"}
                </label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="w-full rounded-xl border border-stone-800 bg-[#11100f] px-3 py-2 text-xs text-stone-400 file:mr-3 file:rounded-lg file:border-0 file:bg-stone-800 file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-stone-200 hover:file:bg-stone-700"
                />
                {previewImage && (
                  <img
                    src={previewImage}
                    alt="Preview"
                    className="mt-2 max-h-40 rounded-xl border border-stone-800 object-cover"
                  />
                )}
              </div>

              {/* Anonymous Toggle */}
              <label className="flex cursor-pointer items-center gap-2.5 text-xs text-stone-300">
                <input
                  type="checkbox"
                  checked={isAnonymous}
                  onChange={(e) => setIsAnonymous(e.target.checked)}
                  className="h-4 w-4 accent-emerald-500"
                />
                <span>
                  {lang === "ka"
                    ? "გამოქვეყნდეს ანონიმურად"
                    : "Publish anonymously"}
                </span>
              </label>

              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-xl bg-[#f3f2ee] py-3 text-sm font-semibold text-[#121110] transition hover:bg-white disabled:opacity-60"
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