"use client";

import React, { useEffect, useState } from "react";
import { Sparkles, MapPin, ThumbsUp, Trophy, X } from "lucide-react";
import { Lang } from "../lib/i18n";

export default function OnboardingBanner({ lang }: { lang: Lang }) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    try {
      const dismissed = localStorage.getItem("tbilisi360_onboarding_dismissed");
      if (!dismissed) setVisible(true);
    } catch {}
  }, []);

  const dismiss = () => {
    setVisible(false);
    try {
      localStorage.setItem("tbilisi360_onboarding_dismissed", "true");
    } catch {}
  };

  if (!visible) return null;

  return (
    <div className="relative overflow-hidden rounded-2xl border border-emerald-500/20 bg-gradient-to-r from-emerald-500/10 via-black/45 to-cyan-500/10 p-5 backdrop-blur-xl">
      <button
        type="button"
        onClick={dismiss}
        className="absolute right-3 top-3 rounded-full p-1.5 text-zinc-400 transition hover:bg-white/10 hover:text-white"
        aria-label="Dismiss"
      >
        <X className="h-4 w-4" />
      </button>

      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-300">
            <Sparkles className="h-3 w-3" />
            {lang === "ka" ? "კეთილი იყოს შენი მობრძანება!" : "Welcome to Tbilisi 360"}
          </div>
          <h3 className="text-sm font-bold text-white sm:text-base">
            {lang === "ka"
              ? "გახადე თბილისი უკეთესი 3 მარტივ ნაბიჯში"
              : "Improve Tbilisi in 3 simple steps"}
          </h3>
        </div>

        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
          <div className="flex items-center gap-2.5 rounded-xl border border-white/[0.08] bg-black/35 px-3 py-2 text-xs">
            <MapPin className="h-4 w-4 shrink-0 text-emerald-400" />
            <span className="text-zinc-200">
              {lang === "ka" ? "1. მონიშნე პრობლემა" : "1. Report an issue"}
            </span>
          </div>
          <div className="flex items-center gap-2.5 rounded-xl border border-white/[0.08] bg-black/35 px-3 py-2 text-xs">
            <ThumbsUp className="h-4 w-4 shrink-0 text-cyan-400" />
            <span className="text-zinc-200">
              {lang === "ka" ? "2. მიეცი ხმა პრიორიტეტს" : "2. Upvote priorities"}
            </span>
          </div>
          <div className="flex items-center gap-2.5 rounded-xl border border-white/[0.08] bg-black/35 px-3 py-2 text-xs">
            <Trophy className="h-4 w-4 shrink-0 text-amber-400" />
            <span className="text-zinc-200">
              {lang === "ka" ? "3. აიღე მოქალაქის რანგი" : "3. Earn citizen rank"}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}