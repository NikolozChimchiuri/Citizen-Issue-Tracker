"use client";

import React, { useMemo, useState } from "react";
import { Lang } from "../lib/i18n";

export interface LeaderboardEntry {
  userId: string;
  fullName: string;
  avatarUrl?: string;
  reportsCount: number;
  resolvedCount: number;
  upvotesReceived: number;
  points: number;
  level: string;
  badges: string[];
}

interface CitizenLeaderboardProps {
  lang: Lang;
  entries: LeaderboardEntry[];
}

export default function CitizenLeaderboard({ lang, entries }: CitizenLeaderboardProps) {
  const [sortBy, setSortBy] = useState<"points" | "reports" | "resolved">("points");

  const sorted = useMemo(() => {
    return [...entries].sort((a, b) => {
      if (sortBy === "reports") return b.reportsCount - a.reportsCount;
      if (sortBy === "resolved") return b.resolvedCount - a.resolvedCount;
      return b.points - a.points;
    });
  }, [entries, sortBy]);

  const rankStyle = (index: number) => {
    if (index === 0) return "border-amber-400/40 bg-amber-500/10 text-amber-300";
    if (index === 1) return "border-stone-300/30 bg-stone-400/10 text-stone-200";
    if (index === 2) return "border-orange-500/30 bg-orange-600/10 text-orange-300";
    return "border-white/10 bg-white/5 text-stone-400";
  };

  return (
    <section className="w-full rounded-3xl border border-white/10 bg-[#141311]/90 p-5 shadow-2xl backdrop-blur-xl sm:p-6">
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-lg font-bold text-white sm:text-xl">
            {lang === "ka" ? "აქტიური მოქალაქეების რეიტინგი" : "Top Citizens Leaderboard"}
          </h2>
          <p className="mt-1 text-xs text-stone-400">
            {lang === "ka"
              ? "ქულები გროვდება დარეპორტებით, მოგვარებით და მხარდაჭერით"
              : "Points are earned by reporting, resolving, and receiving upvotes"}
          </p>
        </div>

        <div className="flex items-center gap-1 rounded-full border border-white/10 bg-black/40 p-1">
          {(["points", "reports", "resolved"] as const).map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => setSortBy(key)}
              className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                sortBy === key
                  ? "bg-emerald-500 text-stone-950"
                  : "text-stone-400 hover:text-white"
              }`}
            >
              {key === "points" && (lang === "ka" ? "ქულები" : "Points")}
              {key === "reports" && (lang === "ka" ? "რეპორტები" : "Reports")}
              {key === "resolved" && (lang === "ka" ? "მოგვარებული" : "Resolved")}
            </button>
          ))}
        </div>
      </div>

      {sorted.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-white/10 py-10 text-center text-sm text-stone-500">
          {lang === "ka" ? "მონაცემები ჯერ არ არის" : "No leaderboard data yet"}
        </div>
      ) : (
        <div className="space-y-2.5">
          {sorted.map((user, idx) => (
            <div
              key={user.userId}
              className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/5 bg-black/35 p-3.5 transition hover:border-emerald-500/30"
            >
              <div className="flex items-center gap-3">
                <span
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border text-sm font-extrabold ${rankStyle(idx)}`}
                >
                  {idx + 1}
                </span>

                <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-emerald-500/20 text-sm font-bold text-emerald-300">
                  {user.avatarUrl ? (
                    <img src={user.avatarUrl} alt={user.fullName} className="h-full w-full object-cover" />
                  ) : (
                    user.fullName.charAt(0).toUpperCase()
                  )}
                </div>

                <div>
                  <p className="text-sm font-semibold text-white">{user.fullName}</p>
                  <div className="mt-0.5 flex flex-wrap items-center gap-1.5">
                    <span className="text-[11px] font-medium text-emerald-400">{user.level}</span>
                    {user.badges.slice(0, 2).map((badge) => (
                      <span
                        key={badge}
                        className="rounded-full border border-white/10 bg-white/5 px-2 py-0.5 text-[10px] text-stone-300"
                      >
                        {badge}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-4 text-right text-xs">
                <div>
                  <p className="text-stone-500">{lang === "ka" ? "რეპორტი" : "Reports"}</p>
                  <p className="font-bold text-stone-200">{user.reportsCount}</p>
                </div>
                <div>
                  <p className="text-stone-500">{lang === "ka" ? "მოგვარდა" : "Resolved"}</p>
                  <p className="font-bold text-emerald-400">{user.resolvedCount}</p>
                </div>
                <div className="min-w-[64px] rounded-xl bg-emerald-500/10 px-3 py-1.5 ring-1 ring-emerald-500/20">
                  <p className="text-[10px] text-emerald-300/80">{lang === "ka" ? "ქულა" : "PTS"}</p>
                  <p className="text-sm font-extrabold text-emerald-400">{user.points}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}