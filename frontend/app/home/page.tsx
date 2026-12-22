"use client";

import React, { useState, useEffect, useCallback, useMemo } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth, useUser, useClerk } from "@clerk/nextjs";
import { toast } from "sonner";
import { motion } from "framer-motion";
import { MapPin, Trash2, ExternalLink, ThumbsUp, History } from "lucide-react";
import HomeHeader from "../../components/HomeHeader";
import CookieBanner from "../../components/CookieBanner";
import TbilisiMap from "../../components/TbilisiMap";
import CommunityHub from "../../components/CommunityHub";
import StatsCharts from "../../components/StatsCharts";
import IssueSkeleton from "../../components/IssueSkeleton";
import OnboardingBanner from "../../components/OnboardingBanner";
import SponsorCard from "../../components/SponsorCard";
import IssueExportButton from "../../components/IssueExportButton";
import CitizenLeaderboard, {
  LeaderboardEntry,
} from "../../components/CitizenLeaderboard";
import ActivityTimeline, {
  TimelineEvent,
} from "../../components/ActivityTimeline";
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
    router.push(tabPaths[tab] || "/all");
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
    {}
  );
  const [expandedComments, setExpandedComments] = useState<
    Record<number, boolean>
  >({});
  const [expandedTimelines, setExpandedTimelines] = useState<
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
      const userData: UserData = {
        id: clerkUser.id,
        fullName:
          clerkUser.fullName ||
          clerkUser.username ||
          clerkUser.primaryEmailAddress?.emailAddress?.split("@")[0] ||
          "Citizen",
        email: clerkUser.primaryEmailAddress?.emailAddress || "",
        role,
      };
      setUser(userData);

      fetch(`${API_URL}/api/users/sync`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          clerkId: userData.id,
          fullName: userData.fullName,
          email: userData.email,
          role: userData.role,
        }),
      }).catch((err) => console.error("User sync failed:", err));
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
            : "Saved!"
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
          : "Image must be under 1.5MB"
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
          `${prev}${prev ? "\n" : ""}GPS: ${lat.toFixed(5)}, ${lng.toFixed(5)}`
      );
      toast.success(
        lang === "ka" ? "ლოკაცია დაემატა" : "GPS location attached"
      );
    } catch {
      toast.error(
        lang === "ka"
          ? "ლოკაციის წვდომა ვერ მოხერხდა"
          : "Could not get GPS location"
      );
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
      toast.error(
        lang === "ka" ? "სერვერთან კავშირის შეცდომა" : "Failed to load reports"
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
      (i) => i.district === district && i.title.toLowerCase().includes(q)
    );
  }, [title, district, issues]);

  const leaderboardEntries: LeaderboardEntry[] = useMemo(() => {
    if (!user) return [];
    const myIssues = issues.filter((i) => myIssueIds.includes(i.id));
    const myResolved = myIssues.filter((i) => i.status === "RESOLVED").length;
    const myUpvotes = myIssues.reduce((acc, i) => acc + (i.upvotes || 0), 0);
    const myPoints = myIssues.length * 20 + myResolved * 30 + myUpvotes * 5;

    return [
      {
        userId: user.id,
        fullName: user.fullName,
        reportsCount: myIssues.length,
        resolvedCount: myResolved,
        upvotesReceived: myUpvotes,
        points: myPoints,
        level:
          myPoints >= 500
            ? "District Guardian"
            : myPoints >= 200
              ? "Urban Activist"
              : myPoints >= 60
                ? "Active Citizen"
                : "Newcomer",
        badges:
          myIssues.length >= 3
            ? ["Top Reporter", "Tbilisi 360"]
            : ["Active Member"],
      },
      {
        userId: "community-champion",
        fullName: lang === "ka" ? "თბილისის გუნდი" : "Tbilisi Community",
        reportsCount: Math.max(issues.length, 5),
        resolvedCount: issues.filter((i) => i.status === "RESOLVED").length,
        upvotesReceived: issues.reduce((acc, i) => acc + (i.upvotes || 0), 0),
        points: Math.max(issues.length * 15, 120),
        level: "District Guardian",
        badges: ["Verified Hub"],
      },
    ];
  }, [issues, myIssueIds, user, lang]);

  const buildIssueTimeline = (issue: Issue): TimelineEvent[] => {
    const events: TimelineEvent[] = [
      {
        id: `${issue.id}-created`,
        titleKa: "პრობლემა დარეპორტდა",
        titleEn: "Issue reported",
        actor: lang === "ka" ? "მოქალაქე" : "Citizen",
        timestamp: issue.createdAt
          ? new Date(issue.createdAt).toLocaleDateString()
          : lang === "ka"
            ? "დარეგისტრირებულია"
            : "Registered",
        type: "created",
      },
    ];

    if (issue.status === "IN_PROGRESS" || issue.status === "RESOLVED") {
      events.push({
        id: `${issue.id}-progress`,
        titleKa: "სტატუსი: მუშავდება",
        titleEn: "Status: In Progress",
        actor: "Admin",
        timestamp: lang === "ka" ? "განხილვაშია" : "Under review",
        type: "progress",
      });
    }

    if (issue.status === "RESOLVED") {
      events.push({
        id: `${issue.id}-resolved`,
        titleKa: "პრობლემა მოგვარებულია",
        titleEn: "Issue resolved",
        actor: "Admin",
        timestamp: lang === "ka" ? "დასრულებულია" : "Completed",
        type: "resolved",
      });
    }

    if (issue.comments && issue.comments.length > 0) {
      events.push({
        id: `${issue.id}-comments`,
        titleKa: `დამატებულია ${issue.comments.length} კომენტარი`,
        titleEn: `${issue.comments.length} comment(s) added`,
        actor: issue.comments[issue.comments.length - 1].author,
        timestamp: lang === "ka" ? "ბოლო აქტივობა" : "Latest activity",
        type: "comment",
      });
    }

    return events;
  };

  if (!isLoaded || !isSignedIn || !user) {
    return (
      <div className="flex min-h-screen w-full items-center justify-center bg-[#070707] text-sm text-stone-400">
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
          `New report published: "${title}"`
        );
        toast.success(
          lang === "ka" ? "რეპორტი გამოქვეყნდა!" : "Report published!"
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
        lang === "ka" ? "შეცდომა შექმნისას" : "Failed to create report"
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
          prev.map((item) => (item.id === id ? updated : item))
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
          prev.map((item) => (item.id === id ? updated : item))
        );
        toast.success(
          lang === "ka" ? "სტატუსი განახლდა" : `Status updated to ${newStatus}`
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
          prev.map((item) => (item.id === issueId ? updated : item))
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
        <span className="rounded-md border border-amber-400/25 bg-amber-400/10 px-2 py-0.5 text-[11px] font-medium text-amber-200 sm:px-2.5 sm:py-1 sm:text-xs">
          {lang === "ka" ? "განხილვაში" : "Open"}
        </span>
      );
    }
    if (status === "IN_PROGRESS") {
      return (
        <span className="rounded-md border border-sky-400/25 bg-sky-400/10 px-2 py-0.5 text-[11px] font-medium text-sky-200 sm:px-2.5 sm:py-1 sm:text-xs">
          {lang === "ka" ? "მუშავდება" : "In Progress"}
        </span>
      );
    }
    return (
      <span className="rounded-md border border-emerald-400/30 bg-emerald-500/10 px-2 py-0.5 text-[11px] font-medium text-emerald-300 sm:px-2.5 sm:py-1 sm:text-xs">
        {lang === "ka" ? "მოგვარებული" : "Resolved"}
      </span>
    );
  };

  const getPriorityLabel = (prio: string) => {
    if (prio === "CRITICAL") {
      return (
        <span className="rounded-md border border-rose-400/25 bg-rose-500/10 px-2 py-0.5 text-[11px] font-medium text-rose-200 sm:px-2.5 sm:py-1 sm:text-xs">
          {lang === "ka" ? "სასწრაფო" : "Urgent"}
        </span>
      );
    }
    if (prio === "MEDIUM") {
      return (
        <span className="rounded-md border border-orange-400/25 bg-orange-500/10 px-2 py-0.5 text-[11px] font-medium text-orange-200 sm:px-2.5 sm:py-1 sm:text-xs">
          {lang === "ka" ? "საშუალო" : "Medium"}
        </span>
      );
    }
    return (
      <span className="rounded-md border border-white/10 bg-white/5 px-2 py-0.5 text-[11px] font-medium text-stone-300 sm:px-2.5 sm:py-1 sm:text-xs">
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
    <div className="relative min-h-screen w-full text-[#f3f2ee] selection:bg-emerald-500 selection:text-stone-950">
      <div
        className="pointer-events-none fixed inset-0 z-0 bg-cover bg-center bg-no-repeat opacity-70"
        style={{ backgroundImage: "url('/tbilisi-night-bg.jpg')" }}
      />
      <div className="pointer-events-none fixed inset-0 z-0 bg-gradient-to-b from-black/25 via-black/45 to-[#070707]/85" />

      <div className="relative z-10 flex min-h-screen flex-col">
        <HomeHeader
          lang={lang}
          toggleLanguage={toggleLanguage}
          user={user}
          navItems={navItems}
          activeTab={activeTab}
          handleTabChange={handleTabChange}
          handleGoHome={handleGoHome}
          handleLogout={handleLogout}
          onNewReport={() => setShowCreateModal(true)}
          notifications={notifications}
          unreadCount={unreadCount}
          showNotifMenu={showNotifMenu}
          setShowNotifMenu={setShowNotifMenu}
          markAllRead={markAllRead}
        />

        <div className="grid w-full grid-cols-1 gap-3 px-3 py-4 sm:gap-6 sm:px-6 sm:py-6 lg:grid-cols-12 lg:gap-8 lg:px-10 lg:py-8">
          <aside className="space-y-2.5 lg:col-span-3 lg:space-y-6 xl:col-span-2">
            <div className="rounded-xl border border-white/10 bg-black/45 p-2 shadow-xl backdrop-blur-md sm:rounded-2xl sm:p-4">
              <p className="mb-2 hidden px-2 text-xs font-semibold uppercase tracking-wider text-stone-300 lg:block">
                {lang === "ka" ? "მდგომარეობა" : "Status"}
              </p>
              <div className="flex gap-1.5 overflow-x-auto pb-0.5 lg:flex-col lg:gap-1 lg:overflow-visible lg:pb-0">
                {[
                  { id: "ALL", ka: "ყველა", en: "All", count: stats.total },
                  { id: "OPEN", ka: "ღია", en: "Open", count: stats.open },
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
                    className={`flex shrink-0 items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[11px] font-medium transition lg:w-full lg:justify-between lg:rounded-xl lg:px-3 lg:py-2 lg:text-xs ${
                      selectedStatus === s.id
                        ? "bg-white/20 text-white ring-1 ring-white/20"
                        : "text-stone-200 hover:bg-white/10"
                    }`}
                  >
                    <span>{lang === "ka" ? s.ka : s.en}</span>
                    <span className="text-stone-300">{s.count}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="rounded-xl border border-white/10 bg-black/45 p-2 shadow-xl backdrop-blur-md sm:rounded-2xl sm:p-4">
              <p className="mb-2 hidden px-2 text-xs font-semibold uppercase tracking-wider text-stone-300 lg:block">
                {lang === "ka" ? "თბილისის რაიონები" : "Tbilisi Districts"}
              </p>

              <select
                value={selectedDistrict}
                onChange={(e) => handleDistrictChange(e.target.value)}
                className="w-full rounded-lg border border-white/15 bg-black/60 px-3 py-2 text-xs font-medium text-emerald-400 focus:border-emerald-500 focus:outline-none lg:hidden"
              >
                {DISTRICTS.map((d) => (
                  <option
                    key={d}
                    value={d}
                    className="bg-[#121110] text-stone-200"
                  >
                    {getDistrictName(d)}
                  </option>
                ))}
              </select>

              <div className="hidden max-h-[420px] space-y-1 overflow-y-auto pr-1 lg:block">
                {DISTRICTS.map((d) => (
                  <button
                    key={d}
                    onClick={() => handleDistrictChange(d)}
                    className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-xs font-medium transition ${
                      selectedDistrict === d
                        ? "bg-white/20 text-emerald-300"
                        : "text-stone-200 hover:bg-white/10"
                    }`}
                  >
                    <span>{getDistrictName(d)}</span>
                  </button>
                ))}
              </div>
            </div>

            <SponsorCard lang={lang} />
          </aside>

          <main className="space-y-3 sm:space-y-6 lg:col-span-9 xl:col-span-10">
            <OnboardingBanner lang={lang} />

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
              <div className="space-y-4 sm:space-y-6">
                <CommunityHub
                  lang={lang}
                  issues={issues}
                  userName={user.fullName}
                  myReportCount={myIssueIds.length}
                />
                <CitizenLeaderboard lang={lang} entries={leaderboardEntries} />
              </div>
            ) : activeTab === "STATS" ? (
              <div className="space-y-4 sm:space-y-6">
                <div className="flex items-center justify-between">
                  <h2 className="text-base font-bold text-[#f7f6f2] sm:text-lg">
                    {lang === "ka" ? "ქალაქის სტატისტიკა" : "City Overview"}
                  </h2>
                  <IssueExportButton
                    issues={issues}
                    lang={lang}
                    filename={`tbilisi-360-reports-${new Date().toISOString().slice(0, 10)}.csv`}
                  />
                </div>

                <div className="grid grid-cols-2 gap-2.5 sm:gap-4 xl:grid-cols-4">
                  <div className="rounded-xl border border-white/10 bg-black/45 p-3.5 backdrop-blur-md sm:rounded-2xl sm:p-6">
                    <p className="text-[11px] font-medium text-stone-300 sm:text-xs">
                      {lang === "ka" ? "სულ შეტყობინება" : "Total Reports"}
                    </p>
                    <p className="mt-1 text-2xl font-bold text-[#f7f6f2] sm:mt-2 sm:text-3xl">
                      {stats.total}
                    </p>
                  </div>
                  <div className="rounded-xl border border-white/10 bg-black/45 p-3.5 backdrop-blur-md sm:rounded-2xl sm:p-6">
                    <p className="text-[11px] font-medium text-amber-300 sm:text-xs">
                      {lang === "ka" ? "ღია" : "Open"}
                    </p>
                    <p className="mt-1 text-2xl font-bold text-amber-200 sm:mt-2 sm:text-3xl">
                      {stats.open}
                    </p>
                  </div>
                  <div className="rounded-xl border border-white/10 bg-black/45 p-3.5 backdrop-blur-md sm:rounded-2xl sm:p-6">
                    <p className="text-[11px] font-medium text-sky-300 sm:text-xs">
                      {lang === "ka" ? "მიმდინარე" : "In Progress"}
                    </p>
                    <p className="mt-1 text-2xl font-bold text-sky-200 sm:mt-2 sm:text-3xl">
                      {stats.inProgress}
                    </p>
                  </div>
                  <div className="rounded-xl border border-white/10 bg-black/45 p-3.5 backdrop-blur-md sm:rounded-2xl sm:p-6">
                    <p className="text-[11px] font-medium text-emerald-400 sm:text-xs">
                      {lang === "ka" ? "მოგვარებული" : "Resolved"}
                    </p>
                    <p className="mt-1 text-2xl font-bold text-emerald-300 sm:mt-2 sm:text-3xl">
                      {stats.resolved}
                    </p>
                  </div>
                </div>

                <StatsCharts issues={issues} lang={lang} />
              </div>
            ) : (
              <div className="space-y-2.5 sm:space-y-4">
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={
                      lang === "ka"
                        ? "ძიება სათაურით, უბნით ან აღწერით..."
                        : "Search by location, district, or description..."
                    }
                    className="w-full rounded-xl border border-white/15 bg-black/45 px-3.5 py-2 text-xs text-[#f3f2ee] placeholder:text-stone-300 backdrop-blur-md transition focus:border-emerald-500/60 focus:outline-none sm:px-4 sm:py-2.5 sm:text-sm"
                  />
                  <div className="shrink-0">
                    <IssueExportButton
                      issues={displayedIssues}
                      lang={lang}
                      filename={`tbilisi-360-${activeTab.toLowerCase()}.csv`}
                    />
                  </div>
                </div>

                {loading ? (
                  <IssueSkeleton />
                ) : displayedIssues.length === 0 ? (
                  <div className="rounded-xl border border-white/10 bg-black/45 p-8 text-center text-xs text-stone-300 backdrop-blur-md sm:rounded-2xl sm:p-10 sm:text-sm">
                    {lang === "ka"
                      ? "რეპორტები არ მოიძებნა."
                      : "No reports found."}
                  </div>
                ) : (
                  <div className="space-y-2.5 sm:space-y-4">
                    {displayedIssues.map((issue) => (
                      <motion.div
                        key={issue.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.25 }}
                        className="rounded-xl border border-white/10 bg-black/45 p-3.5 shadow-lg backdrop-blur-md transition-all duration-300 hover:border-white/25 hover:bg-black/55 sm:rounded-2xl sm:p-6"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-2 sm:gap-3">
                          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                            {getStatusLabel(issue.status)}
                            {getPriorityLabel(issue.priority)}
                            <span className="rounded-md border border-white/10 bg-white/10 px-2 py-0.5 text-[11px] text-stone-100 sm:px-2.5 sm:py-1 sm:text-xs">
                              {getDistrictName(issue.district)}
                            </span>
                            <span className="rounded-md border border-white/10 bg-white/10 px-2 py-0.5 text-[11px] text-stone-200 sm:px-2.5 sm:py-1 sm:text-xs">
                              {getCategoryName(issue.category)}
                            </span>
                          </div>

                          <div className="flex items-center gap-1.5 sm:gap-2">
                            <button
                              onClick={() => handleUpvote(issue.id)}
                              title={
                                lang === "ka"
                                  ? "მხარდაჭერა"
                                  : "Support / Upvote"
                              }
                              className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/10 px-2.5 py-1 text-[11px] font-semibold text-stone-100 transition hover:border-emerald-500/50 hover:bg-emerald-500/15 hover:text-emerald-300 active:scale-95 sm:px-3 sm:py-1.5 sm:text-xs"
                            >
                              <ThumbsUp className="h-3.5 w-3.5" />
                              <span>{issue.upvotes || 0}</span>
                            </button>
                            <button
                              onClick={() => toggleSaveIssue(issue.id)}
                              className="rounded-lg border border-white/15 bg-white/10 px-2.5 py-1 text-[11px] font-medium text-stone-200 hover:border-white/30 sm:px-3 sm:py-1.5 sm:text-xs"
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
                              className="rounded-lg border border-white/15 bg-white/10 px-2.5 py-1 text-[11px] font-medium text-stone-200 hover:border-white/30 sm:px-3 sm:py-1.5 sm:text-xs"
                            >
                              {copiedId === issue.id
                                ? lang === "ka"
                                  ? "დაკოპირდა"
                                  : "Copied"
                                : lang === "ka"
                                  ? "გაზიარება"
                                  : "Share"}
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setExpandedTimelines((prev) => ({
                                  ...prev,
                                  [issue.id]: !prev[issue.id],
                                }))
                              }
                              title={
                                lang === "ka" ? "ისტორია" : "Activity Timeline"
                              }
                              className={`rounded-lg border p-1 transition sm:p-1.5 ${
                                expandedTimelines[issue.id]
                                  ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-300"
                                  : "border-white/15 bg-white/10 text-stone-200 hover:text-white"
                              }`}
                            >
                              <History className="h-3.5 w-3.5" />
                            </button>
                            <Link
                              href={`/issues/${issue.id}`}
                              className="rounded-lg border border-white/15 bg-white/10 p-1 text-stone-200 hover:text-white sm:p-1.5"
                            >
                              <ExternalLink className="h-3.5 w-3.5" />
                            </Link>
                            {user.role === "ADMIN" && (
                              <button
                                onClick={() => handleDelete(issue.id)}
                                className="rounded-lg border border-rose-500/30 bg-rose-500/10 p-1 text-rose-300 hover:bg-rose-500/20 sm:p-1.5"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            )}
                          </div>
                        </div>

                        <h3 className="mt-2.5 text-sm font-bold text-[#f7f6f2] sm:mt-4 sm:text-lg">
                          {issue.title}
                        </h3>
                        <p className="mt-1 line-clamp-2 whitespace-pre-line text-xs leading-relaxed text-stone-200 sm:mt-2 sm:line-clamp-none sm:text-sm">
                          {issue.description}
                        </p>

                        {issueImages[issue.id] && (
                          <img
                            src={issueImages[issue.id]}
                            alt={issue.title}
                            className="mt-2.5 max-h-40 w-full rounded-lg border border-white/15 object-cover sm:mt-4 sm:max-h-64 sm:rounded-xl"
                          />
                        )}

                        {expandedTimelines[issue.id] && (
                          <div className="mt-3 sm:mt-4">
                            <ActivityTimeline
                              lang={lang}
                              events={buildIssueTimeline(issue)}
                            />
                          </div>
                        )}

                        {user.role === "ADMIN" && (
                          <div className="mt-3 flex flex-wrap items-center gap-1.5 border-t border-white/10 pt-3 sm:mt-4 sm:gap-2 sm:pt-4">
                            <span className="text-[11px] text-stone-300 sm:text-xs">
                              {lang === "ka"
                                ? "სტატუსის შეცვლა:"
                                : "Change status:"}
                            </span>
                            {["OPEN", "IN_PROGRESS", "RESOLVED"].map((st) => (
                              <button
                                key={st}
                                onClick={() => handleStatusChange(issue.id, st)}
                                className={`rounded-md px-2 py-0.5 text-[11px] font-medium sm:px-2.5 sm:py-1 sm:text-xs ${
                                  issue.status === st
                                    ? "bg-emerald-500/25 text-emerald-300"
                                    : "bg-white/10 text-stone-200 hover:text-white"
                                }`}
                              >
                                {st}
                              </button>
                            ))}
                          </div>
                        )}

                        <div className="mt-3 border-t border-white/10 pt-3 sm:mt-4 sm:pt-4">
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
                              className="flex-1 rounded-lg border border-white/15 bg-black/50 px-2.5 py-1.5 text-xs text-[#f3f2ee] placeholder:text-stone-400 focus:border-emerald-500 focus:outline-none sm:px-3 sm:py-2"
                            />
                            <button
                              onClick={() => handleAddComment(issue.id)}
                              className="rounded-lg bg-white/15 px-3 py-1.5 text-xs font-semibold text-white hover:bg-white/25 sm:px-3.5 sm:py-2"
                            >
                              {lang === "ka" ? "გაგზავნა" : "Post"}
                            </button>
                          </div>

                          {issue.comments && issue.comments.length > 0 && (
                            <div className="mt-2.5 space-y-2 sm:mt-3">
                              <button
                                onClick={() =>
                                  setExpandedComments((prev) => ({
                                    ...prev,
                                    [issue.id]: !prev[issue.id],
                                  }))
                                }
                                className="text-xs font-medium text-stone-200 hover:text-white"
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
                                <div className="space-y-1.5 pl-2 sm:space-y-2">
                                  {issue.comments.map((c) => (
                                    <div
                                      key={c.id}
                                      className="rounded-lg border border-white/10 bg-black/50 p-2.5 text-xs sm:rounded-xl sm:p-3"
                                    >
                                      <span className="font-semibold text-emerald-400">
                                        {c.author}
                                      </span>
                                      <p className="mt-0.5 text-stone-200 sm:mt-1">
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
      </div>

      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-2xl border border-white/10 bg-[#141311]/95 p-5 shadow-2xl backdrop-blur-xl sm:p-6">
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
                  className="w-full rounded-xl border border-white/10 bg-black/40 px-4 py-2.5 text-sm text-[#f3f2ee] focus:border-emerald-500 focus:outline-none"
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
                  className="w-full rounded-xl border border-white/10 bg-black/40 px-4 py-2.5 text-sm text-[#f3f2ee] focus:border-emerald-500 focus:outline-none"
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
                  className="rounded-xl border border-white/10 bg-black/40 px-3 py-2 text-xs text-[#f3f2ee]"
                >
                  {DISTRICTS.filter((d) => d !== "ყველა უბანი").map((d) => (
                    <option key={d} value={d} className="bg-[#121110]">
                      {getDistrictName(d)}
                    </option>
                  ))}
                </select>

                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="rounded-xl border border-white/10 bg-black/40 px-3 py-2 text-xs text-[#f3f2ee]"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c} className="bg-[#121110]">
                      {getCategoryName(c)}
                    </option>
                  ))}
                </select>

                <select
                  value={priority}
                  onChange={(e) => setPriority(e.target.value)}
                  className="rounded-xl border border-white/10 bg-black/40 px-3 py-2 text-xs text-[#f3f2ee]"
                >
                  <option value="LOW" className="bg-[#121110]">
                    {lang === "ka" ? "დაბალი" : "Low"}
                  </option>
                  <option value="MEDIUM" className="bg-[#121110]">
                    {lang === "ka" ? "საშუალო" : "Medium"}
                  </option>
                  <option value="CRITICAL" className="bg-[#121110]">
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
                    className="mt-2 h-24 w-auto rounded-lg border border-white/10 object-cover"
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
                  className="rounded-xl border border-white/10 px-4 py-2 text-xs font-medium text-stone-400 hover:text-white"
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