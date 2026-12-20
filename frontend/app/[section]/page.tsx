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
} from "lucide-react";
import TbilisiMap from "../../components/TbilisiMap";
import CommunityHub from "../../components/CommunityHub";
import StatsCharts from "../../components/StatsCharts";
import { getSavedLang, Lang, DISTRICT_LABELS, CATEGORY_LABELS } from "../../lib/i18n";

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

  // ახალი ფილტრები თითოეულ გვერდზე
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
      bg: "bg-[#0a0a0a]",
      glow: "from-stone-500/10",
      border: "border-stone-700/60",
      dot: "bg-stone-200 shadow-[0_0_12px_rgba(255,255,255,0.6)]",
      accent: "text-stone-200",
      badgeBg: "bg-stone-500/15",
      label: "All Reports",
      titleKa: "ყველა შეტყობინება",
      titleEn: "All City Reports",
      descKa:
        "ქალაქში დაფიქსირებული ყველა ინფრასტრუქტურული და ყოველდღიური საკითხი ერთ სივრცეში.",
      descEn:
        "Browse every infrastructure and community report submitted across Tbilisi.",
      icon: <Layers className="h-4 w-4" />,
    },
    active: {
      bg: "bg-[#0d0a06]",
      glow: "from-amber-500/15",
      border: "border-amber-500/25",
      dot: "bg-amber-400 shadow-[0_0_12px_rgba(251,191,36,0.8)]",
      accent: "text-amber-300",
      badgeBg: "bg-amber-500/15",
      label: "Active",
      titleKa: "აქტუალური და ღია პრობლემები",
      titleEn: "Active Issues Needing Attention",
      descKa:
        "საკითხები, რომლებიც ამჟამად განხილვაშია ან მუშავდება და ჯერ არ მოგვარებულა.",
      descEn:
        "Reports currently open or in progress that still need resolution.",
      icon: <Activity className="h-4 w-4" />,
    },
    priority: {
      bg: "bg-[#120709]",
      glow: "from-rose-500/15",
      border: "border-rose-500/25",
      dot: "bg-rose-400 shadow-[0_0_12px_rgba(251,113,133,0.8)]",
      accent: "text-rose-300",
      badgeBg: "bg-rose-500/15",
      label: "Priority",
      titleKa: "ყველაზე პრიორიტეტული საკითხები",
      titleEn: "Top Priority Reports",
      descKa:
        "მოქალაქეთა ყველაზე მაღალი მხარდაჭერის (ხმების) მქონე პრობლემების რეიტინგი.",
      descEn: "Issues ranked by citizen upvotes and urgency.",
      icon: <Flame className="h-4 w-4" />,
    },
    saved: {
      bg: "bg-[#0d090f]",
      glow: "from-fuchsia-500/15",
      border: "border-fuchsia-500/25",
      dot: "bg-fuchsia-400 shadow-[0_0_12px_rgba(232,121,249,0.8)]",
      accent: "text-fuchsia-300",
      badgeBg: "bg-fuchsia-500/15",
      label: "Saved",
      titleKa: "შენახული შეტყობინებები",
      titleEn: "Your Saved Reports",
      descKa:
        "პრობლემები, რომლებიც შეინახე, რათა მარტივად ადევნო თვალი მათ სტატუსს.",
      descEn: "Bookmarked reports you are tracking closely.",
      icon: <Bookmark className="h-4 w-4" />,
    },
    "my-reports": {
      bg: "bg-[#070d0e]",
      glow: "from-cyan-500/15",
      border: "border-cyan-500/25",
      dot: "bg-cyan-400 shadow-[0_0_12px_rgba(34,211,238,0.8)]",
      accent: "text-cyan-300",
      badgeBg: "bg-cyan-500/15",
      label: "My Reports",
      titleKa: "ჩემი დამატებული რეპორტები",
      titleEn: "Reports Submitted by You",
      descKa:
        "ყველა ის საკითხი, რომელიც შენი ანგარიშიდან გააზიარე ქალაქის გასაუმჯობესებლად.",
      descEn: "Track the status of every report you personally created.",
      icon: <FileText className="h-4 w-4" />,
    },
    map: {
      bg: "bg-[#060f0b]",
      glow: "from-emerald-500/15",
      border: "border-emerald-500/25",
      dot: "bg-emerald-400 shadow-[0_0_12px_rgba(52,211,153,0.8)]",
      accent: "text-emerald-300",
      badgeBg: "bg-emerald-500/15",
      label: "Live Map",
      titleKa: "თბილისის ინტერაქტიული რუკა",
      titleEn: "Explore Tbilisi Reports",
      descKa:
        "იხილეთ ქალაქის უბნების მიხედვით გადანაწილებული შეტყობინებები რეალურ დროში.",
      descEn:
        "Visualize active infrastructure and community reports across every district.",
      icon: <Compass className="h-4 w-4" />,
    },
    "city-hub": {
      bg: "bg-[#0a0814]",
      glow: "from-violet-500/15",
      border: "border-violet-500/25",
      dot: "bg-violet-400 shadow-[0_0_12px_rgba(167,139,250,0.8)]",
      accent: "text-violet-300",
      badgeBg: "bg-violet-500/15",
      label: "City Hub",
      titleKa: "ქალაქის ჰაბი და მოქალაქეები",
      titleEn: "Tbilisi City Hub",
      descKa:
        "გაეცანით ქალაქის საერთო აქტივობას და ნახეთ თქვენი წვლილი თბილისის განვითარებაში.",
      descEn: "Connect with active citizens and see your impact on the city.",
      icon: <Sparkles className="h-4 w-4" />,
    },
    statistics: {
      bg: "bg-[#070b12]",
      glow: "from-sky-500/15",
      border: "border-sky-500/25",
      dot: "bg-sky-400 shadow-[0_0_12px_rgba(56,189,248,0.8)]",
      accent: "text-sky-300",
      badgeBg: "bg-sky-500/15",
      label: "Analytics",
      titleKa: "ქალაქის სტატისტიკა",
      titleEn: "City Performance Overview",
      descKa:
        "დეტალური გრაფიკები და ანალიტიკა პრობლემების მოგვარების ტემპის შესახებ.",
      descEn: "Detailed charts and analytics showing resolution progress.",
      icon: <BarChart3 className="h-4 w-4" />,
    },
    about: {
      bg: "bg-[#0a0a0a]",
      glow: "from-emerald-500/10",
      border: "border-white/10",
      dot: "bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.7)]",
      accent: "text-emerald-400",
      badgeBg: "bg-emerald-500/15",
      label: "About",
      titleKa: "რატომ შევქმენით Tbilisi 360?",
      titleEn: "About Tbilisi 360",
      descKa:
        "ჩვენი მისიაა ქალაქში არსებული პრობლემების გამჭვირვალე აღრიცხვა და მოგვარება.",
      descEn:
        "Our mission is transparent tracking and faster resolution of city issues.",
      icon: <Shield className="h-4 w-4" />,
    },
  };

  const current = themes[section];

  const districts = useMemo(() => {
    const unique = Array.from(new Set(issues.map((i) => i.district).filter(Boolean)));
    return unique;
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
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-[#0a0a0a] text-white">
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
    <div className={`min-h-screen ${current.bg} text-[#f3f2ee]`}>
      {/* გაფართოებული, ორრიგიანი ჰედერი ყველა გვერდზე გადასასვლელი ღილაკებით */}
      <header
        className={`sticky top-0 z-50 border-b ${current.border} ${current.bg}/85 backdrop-blur-xl`}
      >
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-2 px-4 sm:h-16 sm:px-6">
          <Link href="/home" className="flex shrink-0 items-center gap-2">
            <span className={`h-2.5 w-2.5 rounded-full ${current.dot}`} />
            <span className="text-sm font-bold text-white sm:text-lg">
              Tbilisi 360
            </span>
            <span className={`hidden text-xs sm:inline sm:text-sm ${current.accent}`}>
              | {current.label}
            </span>
          </Link>

          <div className="flex items-center gap-2">
            <Link
              href="/home"
              className="flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-[11px] font-semibold text-white transition hover:bg-white/15 sm:px-4 sm:py-2 sm:text-xs"
            >
              <Home className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">
                {lang === "ka" ? "მთავარი" : "Home"}
              </span>
            </Link>
            <Link
              href="/home"
              className="flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-[11px] font-semibold text-stone-300 transition hover:bg-white/15 hover:text-white sm:px-4 sm:py-2 sm:text-xs"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              {lang === "ka" ? "უკან" : "Back"}
            </Link>
          </div>
        </div>

        {/* ქვედა სრული ნავიგაციის ზოლი — ნებისმიერ გვერდზე გადასვლა 1 კლიკით */}
        <div className="border-t border-white/5 bg-black/20">
          <nav className="mx-auto flex max-w-7xl items-center gap-1.5 overflow-x-auto px-4 py-2 sm:px-6">
            {NAV_LINKS.map((item) => {
              const Icon = item.icon;
              const isActive = item.slug === section;
              return (
                <Link
                  key={item.slug}
                  href={`/${item.slug}`}
                  className={`flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1 text-[11px] font-semibold transition sm:px-3.5 sm:py-1.5 sm:text-xs ${
                    isActive
                      ? `${current.badgeBg} ${current.accent} ring-1 ring-white/15`
                      : "text-stone-400 hover:bg-white/5 hover:text-stone-100"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {lang === "ka" ? item.ka : item.en}
                </Link>
              );
            })}
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:space-y-8 sm:px-6 sm:py-10">
        {/* გვერდის Hero ბანერი */}
        <div
          className={`space-y-3 rounded-2xl border ${current.border} bg-gradient-to-br ${current.glow} via-transparent to-transparent p-5 sm:rounded-3xl sm:p-8`}
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div
              className={`inline-flex items-center gap-2 rounded-full border ${current.border} bg-white/5 px-3 py-1 text-xs font-medium ${current.accent}`}
            >
              {current.icon}
              {current.label}
            </div>
            {isListPage && (
              <span className="text-xs font-medium text-stone-400">
                {filteredIssues.length}{" "}
                {lang === "ka" ? "შეტყობინება" : "reports"}
              </span>
            )}
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-white sm:text-4xl">
            {lang === "ka" ? current.titleKa : current.titleEn}
          </h1>
          <p className="max-w-2xl text-xs text-stone-400 sm:text-sm">
            {lang === "ka" ? current.descKa : current.descEn}
          </p>
        </div>

        {/* სწრაფი ფილტრებისა და ძიების ზოლი სიის გვერდებზე */}
        {isListPage && (
          <div
            className={`flex flex-col gap-2.5 rounded-2xl border ${current.border} bg-white/[0.02] p-3 sm:flex-row sm:items-center sm:p-4`}
          >
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-500" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={
                  lang === "ka"
                    ? "ძიება სათაურით, აღწერით ან უბნით..."
                    : "Search by title, description, or district..."
                }
                className="w-full rounded-xl border border-white/10 bg-black/40 py-2 pl-9 pr-3 text-xs text-white placeholder:text-stone-500 focus:border-white/30 focus:outline-none sm:text-sm"
              />
            </div>

            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1.5 rounded-xl border border-white/10 bg-black/40 px-2.5 py-1.5">
                <SlidersHorizontal className="h-3.5 w-3.5 text-stone-400" />
                <select
                  value={selectedDistrict}
                  onChange={(e) => setSelectedDistrict(e.target.value)}
                  className="bg-transparent text-xs text-stone-200 focus:outline-none"
                >
                  <option value="ALL" className="bg-[#121110]">
                    {lang === "ka" ? "ყველა უბანი" : "All Districts"}
                  </option>
                  {districts.map((d) => (
                    <option key={d} value={d} className="bg-[#121110]">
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
                className="rounded-xl border border-white/10 bg-black/40 px-3 py-2 text-xs text-stone-200 focus:outline-none"
              >
                <option value="NEWEST" className="bg-[#121110]">
                  {lang === "ka" ? "უახლესი" : "Newest"}
                </option>
                <option value="UPVOTES" className="bg-[#121110]">
                  {lang === "ka" ? "ხმებით" : "Most Upvoted"}
                </option>
              </select>
            </div>
          </div>
        )}

        {/* კონტენტი */}
        {loading && section !== "about" ? (
          <div className="flex h-64 items-center justify-center text-sm text-stone-400">
            {lang === "ka" ? "იტვირთება..." : "Loading..."}
          </div>
        ) : isListPage ? (
          filteredIssues.length === 0 ? (
            <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-10 text-center text-sm text-stone-400 sm:rounded-3xl sm:p-12">
              {lang === "ka"
                ? "ამ კატეგორიაში შეტყობინებები ჯერ არ არის."
                : "No reports found matching your filters."}
            </div>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">
              {filteredIssues.map((issue) => (
                <Link
                  key={issue.id}
                  href={`/issues/${issue.id}`}
                  className={`group flex flex-col justify-between gap-3 rounded-2xl border ${current.border} bg-white/[0.03] p-4 transition hover:bg-white/[0.06] sm:gap-4 sm:p-5`}
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="inline-flex items-center gap-1 text-stone-400">
                        <MapPin className="h-3.5 w-3.5" />
                        {getDistrictName(issue.district)}
                      </span>
                      <span
                        className={`rounded-md bg-white/5 px-2 py-0.5 text-[11px] font-medium ${current.accent}`}
                      >
                        {issue.status}
                      </span>
                    </div>
                    <h2 className="text-sm font-semibold text-white group-hover:underline sm:text-base">
                      {issue.title}
                    </h2>
                    <p className="line-clamp-2 text-xs text-stone-400">
                      {issue.description}
                    </p>
                  </div>

                  <div className="flex items-center justify-between border-t border-white/5 pt-3 text-xs text-stone-400">
                    <span>{getCategoryName(issue.category)}</span>
                    <span className="inline-flex items-center gap-1 font-semibold text-white">
                      <ThumbsUp className="h-3.5 w-3.5" />
                      {issue.upvotes || 0}
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          )
        ) : (
          <div
            className={`rounded-2xl border ${current.border} bg-white/[0.02] p-3 sm:rounded-3xl sm:p-6`}
          >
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
              <p className="max-w-3xl text-base leading-relaxed text-stone-300 sm:text-lg">
                Tbilisi 360 არის მოქალაქეების მიერ შექმნილი პლატფორმა, რომლის
                მთავარი მიზანია თბილისში არსებული ინფრასტრუქტურული და
                ყოველდღიური პრობლემების სწრაფი დაფიქსირება, ვიზუალიზაცია და
                მათი მოგვარების ხელშეწყობა.
              </p>
            )}
          </div>
        )}

        {/* ქვედა „აღმოაჩინე მეტი“ სექცია — სწრაფი გადასვლა სხვა ფუნქციებზე */}
        <section className="space-y-3 border-t border-white/10 pt-6 sm:space-y-4 sm:pt-8">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-white sm:text-base">
              {lang === "ka" ? "აღმოაჩინე სხვა სექციები" : "Explore More Sections"}
            </h2>
            <Link
              href="/home"
              className="text-xs font-medium text-stone-400 transition hover:text-white"
            >
              {lang === "ka" ? "ყველა ფუნქცია →" : "Full portal →"}
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 sm:gap-3">
            {relatedLinks.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.slug}
                  href={`/${item.slug}`}
                  className={`group flex items-center justify-between rounded-2xl border ${current.border} bg-white/[0.02] p-3.5 transition hover:bg-white/[0.06] sm:p-4`}
                >
                  <div className="flex items-center gap-2.5">
                    <span
                      className={`rounded-xl bg-white/5 p-2 ${current.accent}`}
                    >
                      <Icon className="h-4 w-4" />
                    </span>
                    <span className="text-xs font-semibold text-stone-200 sm:text-sm">
                      {lang === "ka" ? item.ka : item.en}
                    </span>
                  </div>
                  <ArrowUpRight className="h-4 w-4 text-stone-500 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-white" />
                </Link>
              );
            })}
          </div>
        </section>
      </main>
    </div>
  );
}

export default function DynamicSectionPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#0a0a0a] text-sm text-stone-400">
          იტვირთება...
        </div>
      }
    >
      <DynamicSectionContent />
    </Suspense>
  );
}