"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useUser } from "@clerk/nextjs";
import { ArrowLeft, Compass, Sparkles, BarChart3, Shield } from "lucide-react";
import TbilisiMap from "../../components/TbilisiMap";
import CommunityHub from "../../components/CommunityHub";
import StatsCharts from "../../components/StatsCharts";
import { getSavedLang, Lang } from "../../lib/i18n";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL ||
  "https://citizen-issue-tracker.onrender.com";

export default function DynamicSectionPage() {
  const params = useParams();
  const section = String(params?.section || "").toLowerCase();
  const { user } = useUser();

  const [lang, setLang] = useState<Lang>("en");
  const [issues, setIssues] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [myCount, setMyCount] = useState(0);

  useEffect(() => {
    setLang(getSavedLang());
    const storedMine = localStorage.getItem("my_issue_ids");
    if (storedMine) setMyCount(JSON.parse(storedMine).length);

    fetch(`${API_URL}/api/issues`)
      .then((res) => res.json())
      .then((data) => setIssues(Array.isArray(data) ? data : []))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  // თითოეული გვერდის უნიკალური ვიზუალი (ფერები, სათაური, აიქონი)
  const themes: Record<string, any> = {
    map: {
      bg: "bg-[#0b0d0c]",
      border: "border-emerald-500/20",
      dot: "bg-emerald-400 shadow-[0_0_12px_rgba(52,211,153,0.8)]",
      accent: "text-emerald-400",
      label: "Live Map",
      titleKa: "თბილისის ინტერაქტიული რუკა",
      titleEn: "Explore Tbilisi Reports",
      icon: <Compass className="h-4 w-4" />,
    },
    "city-hub": {
      bg: "bg-[#0c0a12]",
      border: "border-violet-500/20",
      dot: "bg-violet-400 shadow-[0_0_12px_rgba(167,139,250,0.8)]",
      accent: "text-violet-400",
      label: "City Hub",
      titleKa: "ქალაქის ჰაბი და მოქალაქეები",
      titleEn: "Tbilisi City Hub",
      icon: <Sparkles className="h-4 w-4" />,
    },
    statistics: {
      bg: "bg-[#080c12]",
      border: "border-sky-500/20",
      dot: "bg-sky-400 shadow-[0_0_12px_rgba(56,189,248,0.8)]",
      accent: "text-sky-400",
      label: "Analytics",
      titleKa: "ქალაქის სტატისტიკა",
      titleEn: "City Performance Overview",
      icon: <BarChart3 className="h-4 w-4" />,
    },
    about: {
      bg: "bg-[#0a0a0a]",
      border: "border-white/10",
      dot: "bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.7)]",
      accent: "text-emerald-400",
      label: "About",
      titleKa: "რატომ შევქმენით Tbilisi 360?",
      titleEn: "About Tbilisi 360",
      icon: <Shield className="h-4 w-4" />,
    },
  };

  const current = themes[section];

  // თუ არასწორ მისამართზე შევიდა (მაგ. /ragaca)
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
            <span className={`text-sm ${current.accent}`}>| {current.label}</span>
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

      {/* კონტენტი */}
      <main className="mx-auto max-w-7xl space-y-8 px-6 py-10">
        <div className="space-y-2">
          <div
            className={`inline-flex items-center gap-2 rounded-full border ${current.border} bg-white/5 px-3 py-1 text-xs font-medium ${current.accent}`}
          >
            {current.icon}
            {current.label}
          </div>
          <h1 className="text-3xl font-bold text-white sm:text-4xl">
            {lang === "ka" ? current.titleKa : current.titleEn}
          </h1>
        </div>

        {loading && section !== "about" ? (
          <div className="flex h-64 items-center justify-center text-sm text-stone-400">
            {lang === "ka" ? "იტვირთება..." : "Loading..."}
          </div>
        ) : (
          <div className={`rounded-3xl border ${current.border} bg-white/[0.02] p-4 sm:p-6`}>
            {section === "map" && (
              <TbilisiMap lang={lang} issues={issues} onSelectDistrict={() => {}} />
            )}

            {section === "city-hub" && (
              <CommunityHub
                lang={lang}
                issues={issues}
                userName={user?.fullName || "Citizen"}
                myReportCount={myCount}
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