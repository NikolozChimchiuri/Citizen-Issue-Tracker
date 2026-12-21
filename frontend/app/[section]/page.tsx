"use client";

import React, { useEffect, useState, useMemo, Suspense } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useUser } from "@clerk/nextjs";
import {
  ArrowLeft,
  Compass,
  Sparkles,
  BarChart3,
  Shield,
  Flame,
  Bookmark,
  FileText,
  Layers,
  Activity,
  MapPin,
  ThumbsUp,
  Search,
  Home,
  ArrowUpRight,
  SlidersHorizontal,
  Clock,
} from "lucide-react";
import TbilisiMap from "../../components/TbilisiMap";
import CommunityHub from "../../components/CommunityHub";
import StatsCharts from "../../components/StatsCharts";
import PartnerLinks from "../../components/PartnerLinks";
import {
  getSavedLang,
  Lang,
  DISTRICT_LABELS,
  CATEGORY_LABELS,
} from "../../lib/i18n";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL ||
  "https://citizen-issue-tracker.onrender.com";

const NAV_LINKS = [
  { slug: "all", ka: "ყველა", en: "All", icon: Layers },
  { slug: "active", ka: "აქტუალური", en: "Active", icon: Activity },
  { slug: "priority", ka: "პრიორიტეტული", en: "Priority", icon: Flame },
  { slug: "saved", ka: "შენახული", en: "Saved", icon: Bookmark },
  { slug: "my-reports", ka: "ჩემი", en: "My Reports", icon: FileText },
  { slug: "map", ka: "რუკა", en: "Map", icon: Compass },
  { slug: "city-hub", ka: "ქალაქის ჰაბი", en: "City Hub", icon: Sparkles },
  { slug: "statistics", ka: "სტატისტიკა", en: "Statistics", icon: BarChart3 },
  { slug: "about", ka: "ჩვენს შესახებ", en: "About", icon: Shield },
];

function DynamicSectionContent() {
  const params = useParams();
  const section = String(params?.section || "").toLowerCase();
  const { user } = useUser();

  const [lang, setLang] = useState<Lang>("en");
  const [issues, setIssues] = useState<any[]>([]);
  const [savedIds, setSavedIds] = useState<number[]>([]);
  const [myIds, setMyIds] = useState<number[]>([]);
  const [loading, setLoading] = useState(true);

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedDistrict, setSelectedDistrict] = useState("ALL");
  const [sortBy, setSortBy] = useState<"NEWEST" | "UPVOTES">("NEWEST");

  useEffect(() => {
    setLang(getSavedLang());

    try {
      const s = localStorage.getItem("saved_issue_ids");
      if (s) setSavedIds(JSON.parse(s));
      const m = localStorage.getItem("my_issue_ids");
      if (m) setMyIds(JSON.parse(m));
    } catch {}

    fetch(`${API_URL}/api/issues`)
      .then((res) => res.json())
      .then((data) => setIssues(Array.isArray(data) ? data : []))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const themes: Record<string, any> = {
    all: {
      radial:
        "bg-[radial-gradient(ellipse_at_top,rgba(255,255,255,0.08),transparent_55%)]",
      dot: "bg-zinc-200 shadow-[0_0_12px_rgba(255,255,255,0.7)]",
      accent: "text-zinc-200",
      pillActive: "bg-white/15 text-white ring-1 ring-white/25",
      badge: "border-white/15 bg-white/10 text-zinc-200",
      hoverBorder: "hover:border-white/30",
      label: "All Reports",
      titleKa: "ყველა შეტყობინება",
      titleEn: "All City Reports",
      descKa:
        "ქალაქში დაფიქსირებული ყველა ინფრასტრუქტურული და ყოველდღიური საკითხი ერთ სივრცეში.",
      descEn:
        "Browse every infrastructure and community report submitted across Tbilisi.",
      icon: <Layers className="h-3.5 w-3.5" />,
    },
    active: {
      radial:
        "bg-[radial-gradient(ellipse_at_top,rgba(245,158,11,0.14),transparent_55%)]",
      dot: "bg-amber-400 shadow-[0_0_12px_rgba(251,191,36,0.9)]",
      accent: "text-amber-300",
      pillActive:
        "bg-amber-400/15 text-amber-300 ring-1 ring-amber-400/35 shadow-[0_0_20px_rgba(245,158,11,0.12)]",
      badge: "border-amber-400/25 bg-amber-400/10 text-amber-300",
      hoverBorder: "hover:border-amber-400/35",
      label: "Active",
      titleKa: "აქტუალური და ღია პრობლემები",
      titleEn: "Active Issues",
      descKa:
        "საკითხები, რომლებიც ამჟამად განხილვაშია ან მუშავდება და ჯერ არ მოგვარებულა.",
      descEn:
        "Real-time reports currently open or in progress across Tbilisi that still need resolution.",
      icon: <Activity className="h-3.5 w-3.5" />,
    },
    priority: {
      radial:
        "bg-[radial-gradient(ellipse_at_top,rgba(244,63,94,0.14),transparent_55%)]",
      dot: "bg-rose-400 shadow-[0_0_12px_rgba(251,113,133,0.9)]",
      accent: "text-rose-300",
      pillActive:
        "bg-rose-500/15 text-rose-300 ring-1 ring-rose-400/35 shadow-[0_0_20px_rgba(244,63,94,0.12)]",
      badge: "border-rose-400/25 bg-rose-500/10 text-rose-300",
      hoverBorder: "hover:border-rose-400/35",
      label: "Priority",
      titleKa: "ყველაზე პრიორიტეტული საკითხები",
      titleEn: "Top Priority Reports",
      descKa:
        "მოქალაქეთა ყველაზე მაღალი მხარდაჭერის (ხმების) მქონე პრობლემების რეიტინგი.",
      descEn: "Issues ranked by citizen upvotes and urgency.",
      icon: <Flame className="h-3.5 w-3.5" />,
    },
    saved: {
      radial:
        "bg-[radial-gradient(ellipse_at_top,rgba(217,70,239,0.14),transparent_55%)]",
      dot: "bg-fuchsia-400 shadow-[0_0_12px_rgba(232,121,249,0.9)]",
      accent: "text-fuchsia-300",
      pillActive:
        "bg-fuchsia-500/15 text-fuchsia-300 ring-1 ring-fuchsia-400/35",
      badge: "border-fuchsia-400/25 bg-fuchsia-500/10 text-fuchsia-300",
      hoverBorder: "hover:border-fuchsia-400/35",
      label: "Saved",
      titleKa: "შენახული შეტყობინებები",
      titleEn: "Your Saved Reports",
      descKa:
        "პრობლემები, რომლებიც შეინახე, რათა მარტივად ადევნო თვალი მათ სტატუსს.",
      descEn: "Bookmarked reports you are tracking closely.",
      icon: <Bookmark className="h-3.5 w-3.5" />,
    },
    "my-reports": {
      radial:
        "bg-[radial-gradient(ellipse_at_top,rgba(6,182,212,0.14),transparent_55%)]",
      dot: "bg-cyan-400 shadow-[0_0_12px_rgba(34,211,238,0.9)]",
      accent: "text-cyan-300",
      pillActive: "bg-cyan-500/15 text-cyan-300 ring-1 ring-cyan-400/35",
      badge: "border-cyan-400/25 bg-cyan-500/10 text-cyan-300",
      hoverBorder: "hover:border-cyan-400/35",
      label: "My Reports",
      titleKa: "ჩემი დამატებული რეპორტები",
      titleEn: "My Reports",
      descKa:
        "ყველა ის საკითხი, რომელიც შენი ანგარიშიდან გააზიარე ქალაქის გასაუმჯობესებლად.",
      descEn: "Track the status of every report you personally created.",
      icon: <FileText className="h-3.5 w-3.5" />,
    },
    map: {
      radial:
        "bg-[radial-gradient(ellipse_at_top,rgba(16,185,129,0.14),transparent_55%)]",
      dot: "bg-emerald-400 shadow-[0_0_12px_rgba(52,211,153,0.9)]",
      accent: "text-emerald-300",
      pillActive:
        "bg-emerald-500/15 text-emerald-300 ring-1 ring-emerald-400/35",
      badge: "border-emerald-400/25 bg-emerald-500/10 text-emerald-300",
      hoverBorder: "hover:border-emerald-400/35",
      label: "Live Map",
      titleKa: "თბილისის ინტერაქტიული რუკა",
      titleEn: "Explore Tbilisi Reports",
      descKa:
        "იხილეთ ქალაქის უბნების მიხედვით გადანაწილებული შეტყობინებები რეალურ დროში.",
      descEn:
        "Visualize active infrastructure and community reports across every district.",
      icon: <Compass className="h-3.5 w-3.5" />,
    },
    "city-hub": {
      radial:
        "bg-[radial-gradient(ellipse_at_top,rgba(139,92,246,0.14),transparent_55%)]",
      dot: "bg-violet-400 shadow-[0_0_12px_rgba(167,139,250,0.9)]",
      accent: "text-violet-300",
      pillActive: "bg-violet-500/15 text-violet-300 ring-1 ring-violet-400/35",
      badge: "border-violet-400/25 bg-violet-500/10 text-violet-300",
      hoverBorder: "hover:border-violet-400/35",
      label: "City Hub",
      titleKa: "ქალაქის ჰაბი და მოქალაქეები",
      titleEn: "Tbilisi City Hub",
      descKa:
        "გაეცანით ქალაქის საერთო აქტივობას და ნახეთ თქვენი წვლილი თბილისის განვითარებაში.",
      descEn: "Connect with active citizens and see your impact on the city.",
      icon: <Sparkles className="h-3.5 w-3.5" />,
    },
    statistics: {
      radial:
        "bg-[radial-gradient(ellipse_at_top,rgba(14,165,233,0.14),transparent_55%)]",
      dot: "bg-sky-400 shadow-[0_0_12px_rgba(56,189,248,0.9)]",
      accent: "text-sky-300",
      pillActive: "bg-sky-500/15 text-sky-300 ring-1 ring-sky-400/35",
      badge: "border-sky-400/25 bg-sky-500/10 text-sky-300",
      hoverBorder: "hover:border-sky-400/35",
      label: "Analytics",
      titleKa: "ქალაქის სტატისტიკა",
      titleEn: "City Performance Overview",
      descKa:
        "დეტალური გრაფიკები და ანალიტიკა პრობლემების მოგვარების ტემპის შესახებ.",
      descEn: "Detailed charts and analytics showing resolution progress.",
      icon: <BarChart3 className="h-3.5 w-3.5" />,
    },
    about: {
      radial:
        "bg-[radial-gradient(ellipse_at_top,rgba(16,185,129,0.12),transparent_55%)]",
      dot: "bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.8)]",
      accent: "text-emerald-400",
      pillActive:
        "bg-emerald-500/15 text-emerald-300 ring-1 ring-emerald-400/35",
      badge: "border-emerald-400/25 bg-emerald-500/10 text-emerald-300",
      hoverBorder: "hover:border-emerald-400/35",
      label: "About",
      titleKa: "რატომ შევქმენით Tbilisi 360?",
      titleEn: "About Tbilisi 360",
      descKa:
        "ჩვენი მისიაა ქალაქში არსებული პრობლემების გამჭვირვალე აღრიცხვა და მოგვარება.",
      descEn:
        "Our mission is transparent tracking and faster resolution of city issues.",
      icon: <Shield className="h-3.5 w-3.5" />,
    },
  };

  const current = themes[section];

  const districts = useMemo(() => {
    return Array.from(new Set(issues.map((i) => i.district).filter(Boolean)));
  }, [issues]);

  const filteredIssues = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return issues
      .filter((i) => {
        if (section === "active" && i.status === "RESOLVED") return false;
        if (section === "saved" && !savedIds.includes(i.id)) return false;
        if (section === "my-reports" && !myIds.includes(i.id)) return false;
        if (selectedDistrict !== "ALL" && i.district !== selectedDistrict)
          return false;
        if (
          q &&
          !(
            i.title?.toLowerCase().includes(q) ||
            i.description?.toLowerCase().includes(q) ||
            i.district?.toLowerCase().includes(q)
          )
        ) {
          return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (section === "priority" || sortBy === "UPVOTES") {
          return (b.upvotes || 0) - (a.upvotes || 0);
        }
        return (b.id || 0) - (a.id || 0);
      });
  }, [issues, section, savedIds, myIds, selectedDistrict, searchQuery, sortBy]);

  if (!current) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-[#070709] text-white">
        <p className="text-lg font-semibold">404 — გვერდი ვერ მოიძებნა</p>
        <Link
          href="/home"
          className="rounded-full bg-white/10 px-5 py-2 text-sm hover:bg-white/20"
        >
          მთავარზე დაბრუნება
        </Link>
      </div>
    );
  }

  const isListPage = [
    "all",
    "active",
    "priority",
    "saved",
    "my-reports",
  ].includes(section);

  const relatedLinks = NAV_LINKS.filter((l) => l.slug !== section).slice(0, 4);

  const getDistrictName = (d: string) => DISTRICT_LABELS[d]?.[lang] || d;
  const getCategoryName = (c: string) => CATEGORY_LABELS[c]?.[lang] || c;

  return (
    <div className="relative min-h-screen overflow-x-hidden bg-[#070709] text-zinc-100 selection:bg-white/20">
      {/* თბილისის ღამის ფონი + რადიალური ნათება */}
      <div
        className="pointer-events-none fixed inset-0 z-0 bg-cover bg-center bg-no-repeat opacity-25"
        style={{ backgroundImage: "url('/tbilisi-night-bg.jpg')" }}
      />
      <div className={`pointer-events-none fixed inset-0 z-0 ${current.radial}`} />
      <div className="pointer-events-none fixed inset-0 z-0 bg-gradient-to-b from-[#070709]/55 via-[#070709]/85 to-[#070709]" />

      {/* თანამედროვე Glassmorphism ჰედერი */}
      <header className="sticky top-0 z-50 border-b border-white/[0.07] bg-[#070709]/70 backdrop-blur-2xl">
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-2 px-4 sm:h-16 sm:px-6">
          <Link href="/home" className="flex shrink-0 items-center gap-2.5">
            <span className={`h-2.5 w-2.5 rounded-full ${current.dot}`} />
            <span className="text-sm font-bold tracking-tight text-white sm:text-base">
              Tbilisi 360
            </span>
            <span className="hidden text-zinc-700 sm:inline">/</span>
            <span
              className={`hidden text-xs font-medium sm:inline sm:text-sm ${current.accent}`}
            >
              {current.label}
            </span>
          </Link>

          <div className="flex items-center gap-2">
            <Link
              href="/home"
              className="flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-3.5 py-1.5 text-xs font-medium text-zinc-200 transition hover:border-white/20 hover:bg-white/[0.08]"
            >
              <Home className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">
                {lang === "ka" ? "მთავარი" : "Home"}
              </span>
            </Link>
            <Link
              href="/home"
              className="flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-3.5 py-1.5 text-xs font-medium text-zinc-400 transition hover:border-white/20 hover:bg-white/[0.08] hover:text-white"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              {lang === "ka" ? "უკან" : "Back"}
            </Link>
          </div>
        </div>

        {/* ცენტრალური მცურავი Pill ნავიგაცია */}
        <div className="border-t border-white/[0.05] bg-black/20">
          <div className="mx-auto flex max-w-7xl items-center justify-center overflow-x-auto px-4 py-2 sm:px-6">
            <nav className="flex items-center gap-1 rounded-full border border-white/[0.06] bg-white/[0.03] p-1">
              {NAV_LINKS.map((item) => {
                const Icon = item.icon;
                const isActive = item.slug === section;
                return (
                  <Link
                    key={item.slug}
                    href={`/${item.slug}`}
                    className={`flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1 text-[11px] font-medium transition sm:px-3.5 sm:py-1.5 sm:text-xs ${
                      isActive
                        ? current.pillActive
                        : "text-zinc-400 hover:bg-white/[0.06] hover:text-zinc-100"
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    {lang === "ka" ? item.ka : item.en}
                  </Link>
                );
              })}
            </nav>
          </div>
        </div>
      </header>

      <main className="relative z-10 mx-auto max-w-7xl space-y-8 px-4 py-8 sm:space-y-10 sm:px-6 sm:py-12">
        {/* სუფთა, უჩარჩოო Hero სექცია + Live Counter ბარათი */}
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div className="space-y-3">
            <div
              className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-medium ${current.badge}`}
            >
              {current.icon}
              {current.label}
            </div>
            <h1 className="text-3xl font-bold tracking-tight text-white sm:text-4xl lg:text-5xl">
              {lang === "ka" ? current.titleKa : current.titleEn}
            </h1>
            <p className="max-w-2xl text-sm text-zinc-400 sm:text-base">
              {lang === "ka" ? current.descKa : current.descEn}
            </p>
          </div>

          {isListPage && (
            <div className="self-start rounded-2xl border border-white/10 bg-white/[0.03] px-5 py-3 backdrop-blur-xl sm:self-end">
              <p className="text-[11px] font-medium uppercase tracking-wider text-zinc-500">
                {lang === "ka" ? "რაოდენობა" : "Total Shown"}
              </p>
              <p className="mt-0.5 text-2xl font-bold text-white">
                {filteredIssues.length}
                <span className="ml-1.5 text-xs font-normal text-zinc-400">
                  {lang === "ka" ? "რეპორტი" : "reports"}
                </span>
              </p>
            </div>
          )}
        </div>

        {/* Sleek Search & Filter Bar */}
        {isListPage && (
          <div className="flex flex-col gap-2.5 rounded-2xl border border-white/[0.08] bg-white/[0.03] p-2.5 backdrop-blur-xl sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={
                  lang === "ka"
                    ? "ძიება სათაურით, აღწერით ან უბნით..."
                    : "Search by title, description, or district..."
                }
                className="w-full rounded-xl bg-black/35 py-2.5 pl-10 pr-4 text-sm text-zinc-100 placeholder:text-zinc-500 ring-1 ring-white/[0.06] transition focus:bg-black/55 focus:outline-none focus:ring-white/25"
              />
            </div>

            <div className="flex items-center gap-2">
              <div className="relative flex items-center">
                <SlidersHorizontal className="pointer-events-none absolute left-3 h-3.5 w-3.5 text-zinc-400" />
                <select
                  value={selectedDistrict}
                  onChange={(e) => setSelectedDistrict(e.target.value)}
                  className="appearance-none rounded-xl bg-black/35 py-2.5 pl-8 pr-8 text-xs font-medium text-zinc-200 ring-1 ring-white/[0.06] transition hover:bg-white/[0.05] focus:outline-none focus:ring-white/25"
                >
                  <option value="ALL" className="bg-[#121216]">
                    {lang === "ka" ? "ყველა უბანი" : "All Districts"}
                  </option>
                  {districts.map((d) => (
                    <option key={d} value={d} className="bg-[#121216]">
                      {getDistrictName(d)}
                    </option>
                  ))}
                </select>
              </div>

              <select
                value={sortBy}
                onChange={(e) =>
                  setSortBy(e.target.value as "NEWEST" | "UPVOTES")
                }
                className="appearance-none rounded-xl bg-black/35 px-4 py-2.5 text-xs font-medium text-zinc-200 ring-1 ring-white/[0.06] transition hover:bg-white/[0.05] focus:outline-none focus:ring-white/25"
              >
                <option value="NEWEST" className="bg-[#121216]">
                  {lang === "ka" ? "უახლესი" : "Newest"}
                </option>
                <option value="UPVOTES" className="bg-[#121216]">
                  {lang === "ka" ? "ხმებით" : "Most Upvoted"}
                </option>
              </select>
            </div>
          </div>
        )}

        {/* კონტენტი — Bento Grid */}
        {loading && section !== "about" ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="h-48 animate-pulse rounded-2xl border border-white/[0.06] bg-white/[0.02]"
              />
            ))}
          </div>
        ) : isListPage ? (
          filteredIssues.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-white/10 bg-white/[0.02] p-14 text-center text-sm text-zinc-400 backdrop-blur-xl">
              {lang === "ka"
                ? "ამ კატეგორიაში შეტყობინებები ჯერ არ არის."
                : "No reports found matching your filters."}
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {filteredIssues.map((issue) => (
                <Link
                  key={issue.id}
                  href={`/issues/${issue.id}`}
                  className={`group flex flex-col justify-between gap-4 rounded-2xl border border-white/[0.08] bg-white/[0.03] p-5 backdrop-blur-xl transition-all duration-300 hover:-translate-y-1 hover:bg-white/[0.06] hover:shadow-[0_12px_40px_rgba(0,0,0,0.45)] ${current.hoverBorder}`}
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="inline-flex items-center gap-1.5 font-medium text-zinc-400">
                        <MapPin className={`h-3.5 w-3.5 ${current.accent}`} />
                        {getDistrictName(issue.district)}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${current.badge}`}
                      >
                        <Clock className="h-2.5 w-2.5" />
                        {issue.status}
                      </span>
                    </div>

                    <h2 className="flex items-start justify-between gap-2 text-base font-semibold leading-snug text-white transition group-hover:text-zinc-100 sm:text-lg">
                      <span className="line-clamp-2">{issue.title}</span>
                      <ArrowUpRight className="h-4 w-4 shrink-0 text-zinc-600 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-white" />
                    </h2>

                    <p className="line-clamp-2 text-sm leading-relaxed text-zinc-400">
                      {issue.description}
                    </p>
                  </div>

                  <div className="flex items-center justify-between border-t border-white/[0.06] pt-4 text-xs">
                    <span className="rounded-lg bg-white/[0.05] px-2.5 py-1 font-medium text-zinc-300">
                      {getCategoryName(issue.category)}
                    </span>
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 font-semibold text-white">
                      <ThumbsUp className="h-3.5 w-3.5" />
                      {issue.upvotes || 0}
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          )
        ) : (
          <div className="rounded-3xl border border-white/[0.08] bg-white/[0.03] p-4 backdrop-blur-xl sm:p-6">
            {section === "map" && (
              <TbilisiMap
                lang={lang}
                issues={issues}
                onSelectDistrict={() => {}}
              />
            )}

            {section === "city-hub" && (
              <CommunityHub
                lang={lang}
                issues={issues}
                userName={user?.fullName || "Citizen"}
                myReportCount={myIds.length}
              />
            )}

            {section === "statistics" && (
              <StatsCharts issues={issues} lang={lang} />
            )}

            {section === "about" && (
              <p className="max-w-3xl text-base leading-relaxed text-zinc-300 sm:text-lg">
                Tbilisi 360 არის მოქალაქეების მიერ შექმნილი პლატფორმა, რომლის
                მთავარი მიზანია თბილისში არსებული ინფრასტრუქტურული და
                ყოველდღიური პრობლემების სწრაფი დაფიქსირება, ვიზუალიზაცია და
                მათი მოგვარების ხელშეწყობა.
              </p>
            )}
          </div>
        )}

        {/* ქვედა „აღმოაჩინე სხვა სექციები“ Bento ბარათები */}
        <section className="space-y-4 border-t border-white/[0.07] pt-8">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-white sm:text-base">
              {lang === "ka"
                ? "აღმოაჩინე სხვა სექციები"
                : "Explore More Sections"}
            </h2>
            <Link
              href="/home"
              className="text-xs font-medium text-zinc-400 transition hover:text-white"
            >
              {lang === "ka" ? "ყველა ფუნქცია →" : "Full portal →"}
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {relatedLinks.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.slug}
                  href={`/${item.slug}`}
                  className="group flex items-center justify-between rounded-2xl border border-white/[0.07] bg-white/[0.03] p-4 backdrop-blur-xl transition hover:-translate-y-0.5 hover:border-white/20 hover:bg-white/[0.06]"
                >
                  <div className="flex items-center gap-2.5">
                    <span className={`rounded-xl bg-white/[0.06] p-2 ${current.accent}`}>
                      <Icon className="h-4 w-4" />
                    </span>
                    <span className="text-xs font-semibold text-zinc-200 sm:text-sm">
                      {lang === "ka" ? item.ka : item.en}
                    </span>
                  </div>
                  <ArrowUpRight className="h-4 w-4 text-zinc-500 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-white" />
                </Link>
              );
            })}
          </div>
        </section>

        {/* პარტნიორები და ოფიციალური რესურსები */}
        <PartnerLinks lang={lang} />
      </main>
    </div>
  );
}

export default function DynamicSectionPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#070709] text-sm text-zinc-400">
          იტვირთება...
        </div>
      }
    >
      <DynamicSectionContent />
    </Suspense>
  );
}