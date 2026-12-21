"use client";

import React, { useEffect, useState } from "react";
import BreadcrumbBar from "../../components/BreadcrumbBar";
import { Lang, getSavedLang } from "../../lib/i18n";

const UPDATES = [
  {
    version: "v2.1.0",
    date: "2026-12",
    ka: "დაემატა მრავალდონიანი URL სტრუქტურა (/districts/*, /categories/*), Explore კატალოგი და ლიდერბორდი.",
    en: "Added multi-level routes (/districts/*, /categories/*), Explore Hub, and Leaderboard.",
  },
  {
    version: "v2.0.0",
    date: "2026-12",
    ka: "ახალი Dark Glassmorphism UserProfileMenu, Settings მოდალი (createPortal), CommandPalette (Ctrl+K) და SponsorCard.",
    en: "Launched Dark Glassmorphism UserProfileMenu, Settings modal, CommandPalette, and SponsorCard.",
  },
];

export default function ChangelogPage() {
  const [lang, setLang] = useState<Lang>("ka");
  useEffect(() => {
    setLang(getSavedLang());
  }, []);

  return (
    <div className="min-h-screen w-full bg-[#070707] px-4 py-8 text-[#f3f2ee] sm:px-6 lg:px-10">
      <div className="w-full space-y-6">
        <BreadcrumbBar
          items={[{ label: lang === "ka" ? "განახლებები" : "Changelog" }]}
        />
        <h1 className="text-2xl font-bold text-white">
          {lang === "ka" ? "პლატფორმის განახლებები" : "Changelog"}
        </h1>
        <div className="space-y-4">
          {UPDATES.map((u) => (
            <div
              key={u.version}
              className="rounded-2xl border border-white/10 bg-black/45 p-6"
            >
              <div className="flex items-center gap-3">
                <span className="rounded-full bg-emerald-500/15 px-3 py-0.5 text-xs font-bold text-emerald-300">
                  {u.version}
                </span>
                <span className="text-xs text-zinc-500">{u.date}</span>
              </div>
              <p className="mt-3 text-sm text-zinc-200">
                {lang === "ka" ? u.ka : u.en}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}