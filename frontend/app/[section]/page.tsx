"use client";

import React, { useEffect, useState, Suspense } from "react";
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
} from "lucide-react";
import TbilisiMap from "../../components/TbilisiMap";
import CommunityHub from "../../components/CommunityHub";
import StatsCharts from "../../components/StatsCharts";
import { getSavedLang, Lang } from "../../lib/i18n";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL ||
  "https://citizen-issue-tracker.onrender.com";

function DynamicSectionContent() {
  const params = useParams();
  const section = String(params?.section || "").toLowerCase();
  const { user } = useUser();

  const [lang, setLang] = useState<Lang>("en");
  const [issues, setIssues] = useState<any[]>([]);
  const [savedIds, setSavedIds] = useState<number[]>([]);
  const [myIds, setMyIds] = useState<number[]>([]);
  const [loading, setLoading] = useState(true);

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

  // თითოეული ღილაკის უნიკალური „სამყარო“
  const themes: Record<string, any> = {
    all: {
      bg: "bg-[#0a0a0a]",
      glow: "from-stone-500/10",
      border: "border-stone-700/60",
      dot: "bg-stone-200 shadow-[0_0_12px_rgba(255,255,255,0.6)]",
      accent: "text-stone-200",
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

  const filteredIssues = issues
    .filter((i) => {
      if (section === "active") return i.status !== "RESOLVED";
      if (section === "saved") return savedIds.includes(i.id);
      if (section === "my-reports") return myIds.includes(i.id);
      return true;
    })
    .sort((a, b) =>
      section === "priority" ? (b.upvotes || 0) - (a.upvotes || 0) : 0
    );

  const isListPage = [
    "all",
    "active",
    "priority",
    "saved",
    "my-reports",
  ].includes(section);

  return (
    <div className={`min-h-screen ${current.bg} text-[#f3f2ee]`}>
      {/* უნიკალური ჰედერი */}
      <header
        className={`sticky top-0 z-50 border-b ${current.border} ${current.bg}/85 backdrop-blur-xl`}
      >
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6">
          <Link href="/home" className="flex items-center gap-2.5">
            <span className={`h-3 w-3 rounded-full ${current.dot}`} />
            <span className="text-lg font-bold text-white">Tbilisi 360</span>
            <span className={`text-sm ${current.accent}`}>
              | {current.label}
            </span>
          </Link>

          <Link
            href="/home"
            className="flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-xs font-semibold text-white transition hover:bg-white/15"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            {lang === "ka" ? "პორტალზე დაბრუნება" : "Back to Portal"}
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-7xl space-y-8 px-6 py-10">
        {/* გვერდის Hero ბანერი */}
        <div
          className={`space-y-3 rounded-3xl border ${current.border} bg-gradient-to-br ${current.glow} via-transparent to-transparent p-8`}
        >
          <div
            className={`inline-flex items-center gap-2 rounded-full border ${current.border} bg-white/5 px-3 py-1 text-xs font-medium ${current.accent}`}
          >
            {current.icon}
            {current.label}
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
            {lang === "ka" ? current.titleKa : current.titleEn}
          </h1>
          <p className="max-w-2xl text-sm text-stone-400">
            {lang === "ka" ? current.descKa : current.descEn}
          </p>
        </div>

        {/* კონტენტი */}
        {loading && section !== "about" ? (
          <div className="flex h-64 items-center justify-center text-sm text-stone-400">
            {lang === "ka" ? "იტვირთება..." : "Loading..."}
          </div>
        ) : isListPage ? (
          filteredIssues.length === 0 ? (
            <div className="rounded-3xl border border-white/10 bg-white/[0.02] p-12 text-center text-sm text-stone-400">
              {lang === "ka"
                ? "ამ კატეგორიაში შეტყობინებები ჯერ არ არის."
                : "No reports found in this section yet."}
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {filteredIssues.map((issue) => (
                <Link
                  key={issue.id}
                  href={`/issues/${issue.id}`}
                  className={`group flex flex-col justify-between gap-4 rounded-2xl border ${current.border} bg-white/[0.03] p-5 transition hover:bg-white/[0.06]`}
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="inline-flex items-center gap-1 text-stone-400">
                        <MapPin className="h-3.5 w-3.5" />
                        {issue.district}
                      </span>
                      <span
                        className={`rounded-md bg-white/5 px-2 py-0.5 font-medium ${current.accent}`}
                      >
                        {issue.status}
                      </span>
                    </div>
                    <h2 className="text-base font-semibold text-white group-hover:underline">
                      {issue.title}
                    </h2>
                    <p className="line-clamp-2 text-xs text-stone-400">
                      {issue.description}
                    </p>
                  </div>

                  <div className="flex items-center justify-between border-t border-white/5 pt-3 text-xs text-stone-400">
                    <span>{issue.category}</span>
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
            className={`rounded-3xl border ${current.border} bg-white/[0.02] p-4 sm:p-6`}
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
              <p className="max-w-3xl text-lg leading-relaxed text-stone-300">
                Tbilisi 360 არის მოქალაქეების მიერ შექმნილი პლატფორმა, რომლის
                მთავარი მიზანია თბილისში არსებული ინფრასტრუქტურული და
                ყოველდღიური პრობლემების სწრაფი დაფიქსირება, ვიზუალიზაცია და
                მათი მოგვარების ხელშეწყობა.
              </p>
            )}
          </div>
        )}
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