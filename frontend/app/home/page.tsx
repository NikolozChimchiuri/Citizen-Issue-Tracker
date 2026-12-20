"use client";

import React, { useState, useEffect, useCallback, useMemo } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth, useUser, useClerk } from "@clerk/nextjs";
import { toast } from "sonner";
import { motion } from "framer-motion";
import { MapPin, Trash2, ExternalLink } from "lucide-react";
import CookieBanner from "../../components/CookieBanner";
import TbilisiMap from "../../components/TbilisiMap";
import CommunityHub from "../../components/CommunityHub";
import StatsCharts from "../../components/StatsCharts";
import IssueSkeleton from "../../components/IssueSkeleton";
import {
  suggestCategoryAndPriority,
  uploadToCloudinary,
  getUserGPS,
} from "../../lib/smartFeatures";
import {
  getCookie,
  setCookie,
  deleteCookie,
  getCookiePreferences,
} from "../../lib/cookies";
import {
  Lang,
  getSavedLang,
  saveLang,
  DISTRICT_LABELS,
  CATEGORY_LABELS,
} from "../../lib/i18n";

interface UserData {
  id: string;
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
  process.env.NEXT_PUBLIC_API_URL ||
  "https://citizen-issue-tracker.onrender.com";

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
  const { isSignedIn, isLoaded, getToken } = useAuth();
  const { user: clerkUser } = useUser();
  const { signOut } = useClerk();

  const [lang, setLang] = useState<Lang>("en");
  const [activeTab, setActiveTab] = useState<NavTab>("ALL");
  const tabPaths: Record<string, string> = {
    ALL: "/all",
    ACTIVE: "/active",
    RATING: "/priority",
    SAVED: "/saved",
    MY_REPORTS: "/my-reports",
    MAP: "/map",
    COMMUNITY: "/city-hub",
    STATS: "/statistics",
    MANAGE: "/manage",
  };

  const handleTabChange = (tab: NavTab) => {
    setActiveTab(tab);
    window.history.pushState(null, "", tabPaths[tab] || "/all");
  };
  const [issues, setIssues] = useState<Issue[]>([]);
  const [savedIds, setSavedIds] = useState<number[]>([]);
  const [myIssueIds, setMyIssueIds] = useState<number[]>([]);
  const [issueImages, setIssueImages] = useState<Record<number, string>>({});
  const [loading, setLoading] = useState(true);
  const [selectedDistrict, setSelectedDistrict] = useState("ყველა უბანი");
  const [selectedStatus, setSelectedStatus] = useState("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [copiedId, setCopiedId] = useState<number | null>(null);

  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [showNotifMenu, setShowNotifMenu] = useState(false);

  const [user, setUser] = useState<UserData | null>(null);
  const [token, setToken] = useState<string | null>(null);

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [district, setDistrict] = useState("საბურთალო");
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [priority, setPriority] = useState("MEDIUM");
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const [commentInputs, setCommentInputs] = useState<Record<number, string>>(
    {},
  );
  const [expandedComments, setExpandedComments] = useState<
    Record<number, boolean>
  >({});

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
      time: new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      }),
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

  // ✅ Clerk-ის ავტორიზაციის შემოწმება (უსასრულო რედირექტის გარეშე)
  useEffect(() => {
    setLang(getSavedLang());

    if (!isLoaded) return;

    if (!isSignedIn) {
      router.replace("/auth");
      return;
    }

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

    if (clerkUser) {
      const role = (clerkUser.publicMetadata?.role as string) || "USER";
      setUser({
        id: clerkUser.id,
        fullName:
          clerkUser.fullName ||
          clerkUser.username ||
          clerkUser.primaryEmailAddress?.emailAddress?.split("@")[0] ||
          "Citizen",
        email: clerkUser.primaryEmailAddress?.emailAddress || "",
        role,
      });
    }

    getToken().then((t) => {
      if (t) setToken(t);
    });
  }, [isLoaded, isSignedIn, clerkUser, getToken, router]);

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
      const updated = exists
        ? prev.filter((item) => item !== id)
        : [...prev, id];
      localStorage.setItem("saved_issue_ids", JSON.stringify(updated));
      toast.success(
        exists
          ? lang === "ka"
            ? "შენახულიდან წაიშალა"
            : "Removed from saved"
          : lang === "ka"
            ? "შენახულია"
            : "Saved!",
      );
      return updated;
    });
  };

  const handleShare = (id: number) => {
    const shareUrl = `${window.location.origin}/issues/${id}`;
    navigator.clipboard.writeText(shareUrl).then(() => {
      setCopiedId(id);
      toast.success(lang === "ka" ? "ბმული დაკოპირდა!" : "Link copied!");
      setTimeout(() => setCopiedId(null), 1800);
    });
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 1.5 * 1024 * 1024) {
      toast.error(
        lang === "ka"
          ? "ფოტო 1.5MB-ზე ნაკლები უნდა იყოს"
          : "Image must be under 1.5MB",
      );
      return;
    }

    const cloudUrl = await uploadToCloudinary(file);
    if (cloudUrl) {
      setPreviewImage(cloudUrl);
      toast.success(lang === "ka" ? "ფოტო აიტვირთა" : "Image uploaded");
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      setPreviewImage(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleAttachGPS = async () => {
    try {
      const { lat, lng } = await getUserGPS();
      setDescription(
        (prev) =>
          `${prev}${prev ? "\n" : ""}GPS: ${lat.toFixed(5)}, ${lng.toFixed(5)}`,
      );
      toast.success(
        lang === "ka" ? "ლოკაცია დაემატა" : "GPS location attached",
      );
    } catch {
      toast.error(
        lang === "ka"
          ? "ლოკაციის წვდომა ვერ მოხერხდა"
          : "Could not get GPS location",
      );
    }
  };

  const handleExportCSV = () => {
    const headers = [
      "ID",
      "Title",
      "District",
      "Category",
      "Priority",
      "Status",
      "Upvotes",
    ];
    const rows = issues.map((i) => [
      i.id,
      `"${i.title.replace(/"/g, '""')}"`,
      `"${i.district}"`,
      `"${i.category}"`,
      i.priority,
      i.status,
      i.upvotes || 0,
    ]);
    const csvContent = [
      headers.join(","),
      ...rows.map((r) => r.join(",")),
    ].join("\n");
    const blob = new Blob(["\uFEFF" + csvContent], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `tbilisi-360-reports-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success(lang === "ka" ? "CSV გადმოწერილია" : "CSV exported");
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
      toast.error(
        lang === "ka" ? "სერვერთან კავშირის შეცდომა" : "Failed to load reports",
      );
    } finally {
      setLoading(false);
    }
  }, [selectedDistrict, lang]);

  useEffect(() => {
    if (isLoaded && isSignedIn) {
      fetchIssues();
    }
  }, [fetchIssues, isLoaded, isSignedIn]);

  const handleLogout = async () => {
    deleteCookie("auth_token");
    deleteCookie("auth_user");
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    await signOut({ redirectUrl: "/auth" });
  };

  const possibleDuplicates = useMemo(() => {
    const q = title.trim().toLowerCase();
    if (q.length < 4) return [];
    return issues.filter(
      (i) => i.district === district && i.title.toLowerCase().includes(q),
    );
  }, [title, district, issues]);

  if (!isLoaded || !isSignedIn || !user) {
    return (
      <div className="flex min-h-screen w-full items-center justify-center bg-[#121110] text-sm text-stone-400">
        {lang === "ka" ? "იტვირთება..." : "Loading..."}
      </div>
    );
  }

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
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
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
          `New report published: "${title}"`,
        );
        toast.success(
          lang === "ka" ? "რეპორტი გამოქვეყნდა!" : "Report published!",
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
      toast.error(
        lang === "ka" ? "შეცდომა შექმნისას" : "Failed to create report",
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpvote = async (id: number) => {
    try {
      const res = await fetch(`${API_URL}/api/issues/${id}/upvote`, {
        method: "POST",
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      if (res.ok) {
        const updated = await res.json();
        setIssues((prev) =>
          prev.map((item) => (item.id === id ? updated : item)),
        );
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
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ status: newStatus }),
      });
      if (res.ok) {
        const updated = await res.json();
        setIssues((prev) =>
          prev.map((item) => (item.id === id ? updated : item)),
        );
        toast.success(
          lang === "ka" ? "სტატუსი განახლდა" : `Status updated to ${newStatus}`,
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
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      if (res.ok) {
        setIssues((prev) => prev.filter((item) => item.id !== id));
        toast.success(lang === "ka" ? "რეპორტი წაიშალა" : "Report deleted");
      } else {
        toast.error(lang === "ka" ? "წაშლა ვერ მოხერხდა" : "Failed to delete");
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
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          author: user.fullName || (lang === "ka" ? "მოქალაქე" : "Citizen"),
          text,
        }),
      });
      if (res.ok) {
        const updated = await res.json();
        setIssues((prev) =>
          prev.map((item) => (item.id === issueId ? updated : item)),
        );
        setCommentInputs((prev) => ({ ...prev, [issueId]: "" }));
        setExpandedComments((prev) => ({ ...prev, [issueId]: true }));
        toast.success(lang === "ka" ? "კომენტარი დაემატა" : "Comment added");
      }
    } catch (err) {
      console.error("Comment error:", err);
    }
  };

  const displayedIssues = issues
    .filter((issue) => {
      if (activeTab === "ACTIVE" && issue.status === "RESOLVED") return false;
      if (activeTab === "SAVED" && !savedIds.includes(issue.id)) return false;
      if (activeTab === "MY_REPORTS" && !myIssueIds.includes(issue.id))
        return false;
      if (selectedStatus !== "ALL" && issue.status !== selectedStatus)
        return false;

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

  const navItems: {
    id: NavTab;
    ka: string;
    en: string;
    adminOnly?: boolean;
  }[] = [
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
      <header className="sticky top-0 z-30 w-full border-b border-stone-800/80 bg-[#121110]/85 backdrop-blur-2xl">
        <div className="flex w-full items-center justify-between gap-4 px-6 py-4 lg:px-10">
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

          <nav className="hidden items-center gap-1 rounded-xl border border-stone-800 bg-[#181715] p-1 lg:flex">
            {navItems
              .filter((item) => !item.adminOnly || user.role === "ADMIN")
              .map((item) => (
                <button
                  key={item.id}
                  onClick={() => handleTabChange(item.id)}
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

          <div className="flex items-center gap-2.5">
            <Link
              href="/about"
              className="rounded-lg border border-stone-800 bg-[#181715] px-3 py-1.5 text-xs font-semibold text-stone-300 transition hover:border-stone-700 hover:text-white"
            >
              {lang === "ka" ? "ჩვენს შესახებ" : "About"}
            </Link>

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
                      {lang === "ka"
                        ? "შეტყობინებები არ არის"
                        : "No notifications yet"}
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
                          <p className="mt-1 text-[10px] text-stone-500">
                            {n.time}
                          </p>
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
              className="rounded-lg border border-stone-800 bg-[#181715] px-3 py-1.5 text-xs font-semibold text-stone-300"
            >
              <span
                className={
                  lang === "ka" ? "text-emerald-400" : "text-stone-500"
                }
              >
                ქარ
              </span>
              <span className="mx-1.5 text-stone-700">/</span>
              <span
                className={
                  lang === "en" ? "text-emerald-400" : "text-stone-500"
                }
              >
                ENG
              </span>
            </button>

            <button
              onClick={() => setShowCreateModal(true)}
              className="rounded-lg bg-[#f3f2ee] px-4 py-2 text-xs font-semibold text-[#121110] hover:bg-white"
            >
              {lang === "ka" ? "+ შეტყობინება" : "+ New Report"}
            </button>

            <div className="hidden items-center gap-3 border-l border-stone-800 pl-3 sm:flex">
              <span className="text-xs font-medium text-stone-300">
                {user.fullName}
              </span>
              <button
                onClick={handleLogout}
                className="rounded-lg border border-stone-800 px-3 py-1.5 text-xs font-medium text-stone-400 hover:border-rose-500/30 hover:text-rose-300"
              >
                {lang === "ka" ? "გამოსვლა" : "Log out"}
              </button>
            </div>
          </div>
        </div>
      </header>

      <div className="relative z-10 grid w-full grid-cols-1 gap-8 px-6 py-8 lg:grid-cols-12 lg:px-10">
        <aside className="space-y-6 lg:col-span-3 xl:col-span-2">
          <div className="rounded-2xl border border-stone-800/90 bg-[#171614]/90 p-4">
            <p className="mb-3 px-2 text-xs font-semibold uppercase tracking-wider text-stone-400">
              {lang === "ka" ? "მდგომარეობა" : "Status"}
            </p>
            <div className="space-y-1">
              {[
                {
                  id: "ALL",
                  ka: "ყველა განცხადება",
                  en: "All Reports",
                  count: stats.total,
                },
                {
                  id: "OPEN",
                  ka: "ღია / საყურადღებო",
                  en: "Needs Attention",
                  count: stats.open,
                },
                {
                  id: "IN_PROGRESS",
                  ka: "მუშავდება",
                  en: "In Progress",
                  count: stats.inProgress,
                },
                {
                  id: "RESOLVED",
                  ka: "მოგვარებული",
                  en: "Resolved",
                  count: stats.resolved,
                },
              ].map((s) => (
                <button
                  key={s.id}
                  onClick={() => setSelectedStatus(s.id)}
                  className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-xs font-medium transition ${
                    selectedStatus === s.id
                      ? "bg-[#242220] text-[#f7f6f2]"
                      : "text-stone-400 hover:bg-[#1e1c1a]"
                  }`}
                >
                  <span>{lang === "ka" ? s.ka : s.en}</span>
                  <span className="text-stone-500">{s.count}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-stone-800/90 bg-[#171614]/90 p-4">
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
                      : "text-stone-400 hover:bg-[#1e1c1a]"
                  }`}
                >
                  <span>{getDistrictName(d)}</span>
                </button>
              ))}
            </div>
          </div>
        </aside>

        <main className="space-y-6 lg:col-span-9 xl:col-span-10">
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
                  className="rounded-xl border border-stone-700 bg-[#181715] px-4 py-2 text-xs font-semibold text-stone-200 hover:bg-stone-800"
                >
                  {lang === "ka" ? "ექსპორტი (CSV)" : "Export CSV"}
                </button>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <div className="rounded-2xl border border-stone-800/90 bg-[#171614]/90 p-6">
                  <p className="text-xs font-medium text-stone-400">
                    {lang === "ka" ? "სულ შეტყობინება" : "Total Reports"}
                  </p>
                  <p className="mt-2 text-3xl font-bold text-[#f7f6f2]">
                    {stats.total}
                  </p>
                </div>
                <div className="rounded-2xl border border-stone-800/90 bg-[#171614]/90 p-6">
                  <p className="text-xs font-medium text-amber-300">
                    {lang === "ka" ? "ღია" : "Open"}
                  </p>
                  <p className="mt-2 text-3xl font-bold text-amber-200">
                    {stats.open}
                  </p>
                </div>
                <div className="rounded-2xl border border-stone-800/90 bg-[#171614]/90 p-6">
                  <p className="text-xs font-medium text-sky-300">
                    {lang === "ka" ? "მიმდინარე" : "In Progress"}
                  </p>
                  <p className="mt-2 text-3xl font-bold text-sky-200">
                    {stats.inProgress}
                  </p>
                </div>
                <div className="rounded-2xl border border-stone-800/90 bg-[#171614]/90 p-6">
                  <p className="text-xs font-medium text-emerald-400">
                    {lang === "ka" ? "მოგვარებული" : "Resolved"}
                  </p>
                  <p className="mt-2 text-3xl font-bold text-emerald-300">
                    {stats.resolved}
                  </p>
                </div>
              </div>

              <StatsCharts issues={issues} lang={lang} />
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={
                    lang === "ka"
                      ? "ძიება სათაურით, უბნით ან აღწერით..."
                      : "Search by location, district, or description..."
                  }
                  className="w-full rounded-xl border border-stone-800 bg-[#171614] px-4 py-2.5 text-sm text-[#f3f2ee] placeholder:text-stone-500 focus:border-emerald-500 focus:outline-none"
                />
              </div>

              {loading ? (
                <IssueSkeleton />
              ) : displayedIssues.length === 0 ? (
                <div className="rounded-2xl border border-stone-800/80 bg-[#171614] p-10 text-center text-sm text-stone-400">
                  {lang === "ka"
                    ? "რეპორტები არ მოიძებნა."
                    : "No reports found."}
                </div>
              ) : (
                <div className="space-y-4">
                  {displayedIssues.map((issue) => (
                    <motion.div
                      key={issue.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.25 }}
                      className="rounded-2xl border border-stone-800/90 bg-[#171614]/90 p-6"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="flex flex-wrap items-center gap-2">
                          {getStatusLabel(issue.status)}
                          {getPriorityLabel(issue.priority)}
                          <span className="rounded-md border border-stone-800 bg-[#1c1b19] px-2.5 py-1 text-xs text-stone-300">
                            {getDistrictName(issue.district)}
                          </span>
                          <span className="rounded-md border border-stone-800 bg-[#1c1b19] px-2.5 py-1 text-xs text-stone-400">
                            {getCategoryName(issue.category)}
                          </span>
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => handleUpvote(issue.id)}
                            className="rounded-lg border border-stone-800 bg-[#1c1b19] px-3 py-1.5 text-xs font-semibold text-stone-200 hover:border-emerald-500/40 hover:text-emerald-300"
                          >
                            ▲ {issue.upvotes || 0}
                          </button>
                          <button
                            onClick={() => toggleSaveIssue(issue.id)}
                            className="rounded-lg border border-stone-800 bg-[#1c1b19] px-3 py-1.5 text-xs font-medium text-stone-300 hover:border-stone-700"
                          >
                            {savedIds.includes(issue.id)
                              ? lang === "ka"
                                ? "შენახულია"
                                : "Saved"
                              : lang === "ka"
                                ? "შენახვა"
                                : "Save"}
                          </button>
                          <button
                            onClick={() => handleShare(issue.id)}
                            className="rounded-lg border border-stone-800 bg-[#1c1b19] px-3 py-1.5 text-xs font-medium text-stone-300 hover:border-stone-700"
                          >
                            {copiedId === issue.id
                              ? lang === "ka"
                                ? "დაკოპირდა"
                                : "Copied"
                              : lang === "ka"
                                ? "გაზიარება"
                                : "Share"}
                          </button>
                          <Link
                            href={`/issues/${issue.id}`}
                            className="rounded-lg border border-stone-800 bg-[#1c1b19] p-1.5 text-stone-400 hover:text-white"
                          >
                            <ExternalLink className="h-3.5 w-3.5" />
                          </Link>
                          {user.role === "ADMIN" && (
                            <button
                              onClick={() => handleDelete(issue.id)}
                              className="rounded-lg border border-rose-500/30 bg-rose-500/10 p-1.5 text-rose-300 hover:bg-rose-500/20"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </div>
                      </div>

                      <h3 className="mt-4 text-lg font-bold text-[#f7f6f2]">
                        {issue.title}
                      </h3>
                      <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-stone-400">
                        {issue.description}
                      </p>

                      {issueImages[issue.id] && (
                        <img
                          src={issueImages[issue.id]}
                          alt={issue.title}
                          className="mt-4 max-h-64 w-full rounded-xl border border-stone-800 object-cover"
                        />
                      )}

                      {user.role === "ADMIN" && (
                        <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-stone-800/70 pt-4">
                          <span className="text-xs text-stone-500">
                            {lang === "ka"
                              ? "სტატუსის შეცვლა:"
                              : "Change status:"}
                          </span>
                          {["OPEN", "IN_PROGRESS", "RESOLVED"].map((st) => (
                            <button
                              key={st}
                              onClick={() => handleStatusChange(issue.id, st)}
                              className={`rounded-md px-2.5 py-1 text-xs font-medium ${
                                issue.status === st
                                  ? "bg-emerald-500/20 text-emerald-300"
                                  : "bg-[#1c1b19] text-stone-400 hover:text-white"
                              }`}
                            >
                              {st}
                            </button>
                          ))}
                        </div>
                      )}

                      <div className="mt-4 border-t border-stone-800/70 pt-4">
                        <div className="flex items-center gap-2">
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
                                ? "დაამატე კომენტარი..."
                                : "Add a comment..."
                            }
                            className="flex-1 rounded-lg border border-stone-800 bg-[#121110] px-3 py-2 text-xs text-[#f3f2ee] placeholder:text-stone-500 focus:border-emerald-500 focus:outline-none"
                          />
                          <button
                            onClick={() => handleAddComment(issue.id)}
                            className="rounded-lg bg-[#242220] px-3.5 py-2 text-xs font-semibold text-stone-200 hover:bg-stone-700"
                          >
                            {lang === "ka" ? "გაგზავნა" : "Post"}
                          </button>
                        </div>

                        {issue.comments && issue.comments.length > 0 && (
                          <div className="mt-3 space-y-2">
                            <button
                              onClick={() =>
                                setExpandedComments((prev) => ({
                                  ...prev,
                                  [issue.id]: !prev[issue.id],
                                }))
                              }
                              className="text-xs font-medium text-stone-400 hover:text-stone-200"
                            >
                              {expandedComments[issue.id]
                                ? lang === "ka"
                                  ? "კომენტარების დამალვა"
                                  : "Hide comments"
                                : lang === "ka"
                                  ? `კომენტარების ნახვა (${issue.comments.length})`
                                  : `View comments (${issue.comments.length})`}
                            </button>

                            {expandedComments[issue.id] && (
                              <div className="space-y-2 pl-2">
                                {issue.comments.map((c) => (
                                  <div
                                    key={c.id}
                                    className="rounded-xl border border-stone-800/70 bg-[#121110] p-3 text-xs"
                                  >
                                    <span className="font-semibold text-emerald-400">
                                      {c.author}
                                    </span>
                                    <p className="mt-1 text-stone-300">
                                      {c.text}
                                    </p>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    </motion.div>
                  ))}
                </div>
              )}
            </div>
          )}
        </main>
      </div>

      {/* Create Issue Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-2xl border border-stone-800 bg-[#181715] p-6 shadow-2xl">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-bold text-[#f7f6f2]">
                {lang === "ka" ? "ახალი შეტყობინება" : "New Report"}
              </h2>
              <button
                onClick={() => setShowCreateModal(false)}
                className="text-sm text-stone-400 hover:text-white"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateIssue} className="space-y-4">
              <div>
                <label className="mb-1 block text-xs font-medium text-stone-300">
                  {lang === "ka" ? "სათაური" : "Title"}
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => {
                    const val = e.target.value;
                    setTitle(val);
                    const suggestion = suggestCategoryAndPriority(val);
                    if (suggestion) {
                      if (suggestion.category) setCategory(suggestion.category);
                      if (suggestion.priority) setPriority(suggestion.priority);
                    }
                  }}
                  className="w-full rounded-xl border border-stone-800 bg-[#121110] px-4 py-2.5 text-sm text-[#f3f2ee] focus:border-emerald-500 focus:outline-none"
                />
                {possibleDuplicates.length > 0 && (
                  <p className="mt-1 text-xs text-amber-300">
                    {lang === "ka"
                      ? `შესაძლო დუბლიკატი: "${possibleDuplicates[0].title}"`
                      : `Possible duplicate: "${possibleDuplicates[0].title}"`}
                  </p>
                )}
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-stone-300">
                  {lang === "ka" ? "აღწერა" : "Description"}
                </label>
                <textarea
                  required
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full rounded-xl border border-stone-800 bg-[#121110] px-4 py-2.5 text-sm text-[#f3f2ee] focus:border-emerald-500 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={handleAttachGPS}
                  className="mt-1.5 inline-flex items-center gap-1.5 text-xs font-medium text-emerald-400 hover:text-emerald-300"
                >
                  <MapPin className="h-3.5 w-3.5" />
                  {lang === "ka"
                    ? "GPS ლოკაციის დამატება"
                    : "Attach GPS Location"}
                </button>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <select
                  value={district}
                  onChange={(e) => setDistrict(e.target.value)}
                  className="rounded-xl border border-stone-800 bg-[#121110] px-3 py-2 text-xs text-[#f3f2ee]"
                >
                  {DISTRICTS.filter((d) => d !== "ყველა უბანი").map((d) => (
                    <option key={d} value={d}>
                      {getDistrictName(d)}
                    </option>
                  ))}
                </select>

                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="rounded-xl border border-stone-800 bg-[#121110] px-3 py-2 text-xs text-[#f3f2ee]"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {getCategoryName(c)}
                    </option>
                  ))}
                </select>

                <select
                  value={priority}
                  onChange={(e) => setPriority(e.target.value)}
                  className="rounded-xl border border-stone-800 bg-[#121110] px-3 py-2 text-xs text-[#f3f2ee]"
                >
                  <option value="LOW">
                    {lang === "ka" ? "დაბალი" : "Low"}
                  </option>
                  <option value="MEDIUM">
                    {lang === "ka" ? "საშუალო" : "Medium"}
                  </option>
                  <option value="CRITICAL">
                    {lang === "ka" ? "სასწრაფო" : "Urgent"}
                  </option>
                </select>
              </div>

              <div>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="text-xs text-stone-400"
                />
                {previewImage && (
                  <img
                    src={previewImage}
                    alt="Preview"
                    className="mt-2 h-24 w-auto rounded-lg border border-stone-800 object-cover"
                  />
                )}
              </div>

              <label className="flex items-center gap-2 text-xs text-stone-300">
                <input
                  type="checkbox"
                  checked={isAnonymous}
                  onChange={(e) => setIsAnonymous(e.target.checked)}
                />
                {lang === "ka" ? "ანონიმურად გამოქვეყნება" : "Post anonymously"}
              </label>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="rounded-xl border border-stone-800 px-4 py-2 text-xs font-medium text-stone-400 hover:text-white"
                >
                  {lang === "ka" ? "გაუქმება" : "Cancel"}
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="rounded-xl bg-[#f3f2ee] px-5 py-2 text-xs font-semibold text-[#121110] hover:bg-white disabled:opacity-50"
                >
                  {submitting
                    ? lang === "ka"
                      ? "იგზავნება..."
                      : "Submitting..."
                    : lang === "ka"
                      ? "გამოქვეყნება"
                      : "Publish"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <CookieBanner lang={lang} />
    </div>
  );
}
