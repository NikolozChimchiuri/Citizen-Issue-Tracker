"use client";

import React from "react";
import { ArrowUpRight, Megaphone } from "lucide-react";
import { Lang } from "../lib/i18n";

export default function SponsorCard({ lang }: { lang: Lang }) {
  return (
    <div className="rounded-xl border border-amber-400/20 bg-gradient-to-b from-amber-500/10 to-black/50 p-4 shadow-xl backdrop-blur-md sm:rounded-2xl">
      <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-wider text-amber-300">
        <Megaphone className="h-3.5 w-3.5" />
        {lang === "ka" ? "პარტნიორებისთვის" : "For Partners"}
      </div>
      <h4 className="mt-2 text-xs font-bold text-white sm:text-sm">
        {lang === "ka"
          ? "განათავსე შენი ბიზნესი აქ"
          : "Feature your local business"}
      </h4>
      <p className="mt-1 text-[11px] leading-relaxed text-zinc-400">
        {lang === "ka"
          ? "მიაღწიე თბილისის ყველაზე აქტიურ მოქალაქეებს შენს უბანში."
          : "Reach active citizens across Tbilisi districts with native placements."}
      </p>
      <a
        href="mailto:contact@tbilisi360.ge?subject=Partnership%20Inquiry"
        className="mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-amber-400/15 px-3 py-2 text-xs font-semibold text-amber-200 ring-1 ring-amber-400/30 transition hover:bg-amber-400/25"
      >
        {lang === "ka" ? "დაგვიკავშირდი" : "Contact us"}
        <ArrowUpRight className="h-3.5 w-3.5" />
      </a>
    </div>
  );
}