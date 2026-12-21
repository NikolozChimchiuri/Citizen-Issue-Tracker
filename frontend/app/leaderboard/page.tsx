"use client";

import React, { useEffect, useState } from "react";
import { Trophy, Medal } from "lucide-react";
import BreadcrumbBar from "../../components/BreadcrumbBar";
import { Lang, getSavedLang } from "../../lib/i18n";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL ||
  "https://citizen-issue-tracker.onrender.com";

interface DistrictStat {
  district: string;
  count: number;
  resolved: number;
}

export default function LeaderboardPage() {
  const [lang, setLang] = useState<Lang>("ka");
  const [stats, setStats] = useState<DistrictStat[]>([]);

  useEffect(() => {
    setLang(getSavedLang());
    fetch(`${API_URL}/api/issues`)
      .then((r) => (r.ok ? r.json() : []))
      .then((list: any[]) => {
        const map: Record<string, DistrictStat> = {};
        (Array.isArray(list) ? list : []).forEach((i) => {
          const d = i.district || "სხვა";
          if (!map[d]) map[d] = { district: d, count: 0, resolved: 0 };
          map[d].count += 1;
          if (i.status === "RESOLVED") map[d].resolved += 1;
        });
        setStats(Object.values(map).sort((a, b) => b.count - a.count));
      });
  }, []);

  return (
    <div className="min-h-screen w-full bg-[#070707] px-4 py-8 text-[#f3f2ee] sm:px-6 lg:px-10">
      <div className="w-full space-y-6">
        <BreadcrumbBar
          items={[{ label: lang === "ka" ? "ლიდერბორდი" : "Leaderboard" }]}
        />

        <div className="rounded-3xl border border-amber-400/20 bg-gradient-to-r from-amber-500/10 via-black/60 to-black/50 p-6 backdrop-blur-xl">
          <div className="inline-flex items-center gap-2 text-xs font-bold text-amber-300">
            <Trophy className="h-4 w-4" />
            {lang === "ka" ? "ყველაზე აქტიური უბნები" : "Most Active Districts"}
          </div>
          <h1 className="mt-2 text-2xl font-bold text-white">
            {lang === "ka" ? "თბილისის ლიდერბორდი" : "Tbilisi Leaderboard"}
          </h1>
        </div>

        <div className="space-y-3">
          {stats.map((row, index) => (
            <div
              key={row.district}
              className="flex items-center justify-between rounded-2xl border border-white/10 bg-black/45 px-5 py-4 backdrop-blur-md"
            >
              <div className="flex items-center gap-4">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10 text-xs font-bold text-amber-300">
                  {index === 0 ? <Medal className="h-4 w-4" /> : index + 1}
                </span>
                <div>
                  <p className="text-sm font-bold text-white">{row.district}</p>
                  <p className="text-xs text-zinc-400">
                    {lang === "ka" ? "მოგვარებული:" : "Resolved:"}{" "}
                    {row.resolved}
                  </p>
                </div>
              </div>
              <span className="rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-bold text-emerald-300">
                {row.count} {lang === "ka" ? "რეპორტი" : "reports"}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}