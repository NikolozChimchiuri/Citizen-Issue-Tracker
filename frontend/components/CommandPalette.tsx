"use client";

import React, { useEffect, useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import {
  Search,
  Layers,
  Activity,
  Flame,
  Bookmark,
  FileText,
  Compass,
  Sparkles,
  BarChart3,
  Shield,
  Home,
  X,
  Command,
} from "lucide-react";
import { Lang } from "../lib/i18n";

interface CommandPaletteProps {
  lang: Lang;
  onNewReport?: () => void;
}

const COMMANDS = [
  { href: "/home", ka: "მთავარი პორტალი", en: "Home Portal", icon: Home, group: "nav" },
  { href: "/all", ka: "ყველა რეპორტი", en: "All Reports", icon: Layers, group: "nav" },
  { href: "/active", ka: "აქტუალური პრობლემები", en: "Active Issues", icon: Activity, group: "nav" },
  { href: "/priority", ka: "პრიორიტეტული (რეიტინგი)", en: "Priority Ranking", icon: Flame, group: "nav" },
  { href: "/saved", ka: "შენახული საკითხები", en: "Saved Reports", icon: Bookmark, group: "nav" },
  { href: "/my-reports", ka: "ჩემი რეპორტები", en: "My Reports", icon: FileText, group: "nav" },
  { href: "/map", ka: "თბილისის ინტერაქტიული რუკა", en: "Interactive Tbilisi Map", icon: Compass, group: "nav" },
  { href: "/city-hub", ka: "ქალაქის ჰაბი და ლიდერბორდი", en: "City Hub & Leaderboard", icon: Sparkles, group: "nav" },
  { href: "/statistics", ka: "სტატისტიკა და ანალიტიკა", en: "Statistics & Analytics", icon: BarChart3, group: "nav" },
  { href: "/about", ka: "ჩვენს შესახებ", en: "About Tbilisi 360", icon: Shield, group: "nav" },
];

export default function CommandPalette({ lang }: CommandPaletteProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((prev) => !prev);
      } else if (e.key === "Escape") {
        setOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return COMMANDS;
    return COMMANDS.filter(
      (c) =>
        c.ka.toLowerCase().includes(q) ||
        c.en.toLowerCase().includes(q) ||
        c.href.toLowerCase().includes(q)
    );
  }, [query]);

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="hidden items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 text-[11px] font-medium text-zinc-400 transition hover:border-white/20 hover:bg-white/[0.08] hover:text-zinc-200 lg:flex"
      >
        <Search className="h-3.5 w-3.5" />
        <span>{lang === "ka" ? "სწრაფი ძიება..." : "Quick search..."}</span>
        <kbd className="inline-flex items-center gap-0.5 rounded-md border border-white/10 bg-black/40 px-1.5 py-0.5 text-[10px] font-semibold text-zinc-400">
          <Command className="h-2.5 w-2.5" />K
        </kbd>
      </button>
    );
  }

  return (
    <div className="fixed inset-0 z-[9999] flex items-start justify-center bg-black/75 px-4 pt-[12vh] backdrop-blur-sm">
      <div className="w-full max-w-xl overflow-hidden rounded-2xl border border-white/15 bg-[#121215]/95 shadow-[0_30px_80px_rgba(0,0,0,0.85)] backdrop-blur-2xl">
        <div className="flex items-center gap-3 border-b border-white/10 px-4 py-3.5">
          <Search className="h-4 w-4 text-emerald-400" />
          <input
            autoFocus
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={
              lang === "ka"
                ? "სად გინდა გადასვლა? (რუკა, სტატისტიკა...)"
                : "Where would you like to go?"
            }
            className="w-full bg-transparent text-sm text-white placeholder:text-zinc-500 focus:outline-none"
          />
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="rounded-lg p-1 text-zinc-400 hover:bg-white/10 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-80 overflow-y-auto p-2">
          {filtered.length === 0 ? (
            <p className="py-8 text-center text-xs text-zinc-500">
              {lang === "ka" ? "შედეგი ვერ მოიძებნა" : "No matching pages"}
            </p>
          ) : (
            <div className="space-y-0.5">
              {filtered.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.href}
                    type="button"
                    onClick={() => {
                      setOpen(false);
                      setQuery("");
                      router.push(item.href);
                    }}
                    className="flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-left text-xs font-medium text-zinc-200 transition hover:bg-white/[0.08] hover:text-white"
                  >
                    <span className="flex items-center gap-3">
                      <span className="rounded-lg bg-white/[0.06] p-1.5 text-emerald-400">
                        <Icon className="h-3.5 w-3.5" />
                      </span>
                      {lang === "ka" ? item.ka : item.en}
                    </span>
                    <span className="text-[11px] text-zinc-500">
                      {item.href}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <div className="flex items-center justify-between border-t border-white/[0.07] bg-black/30 px-4 py-2 text-[11px] text-zinc-500">
          <span>{lang === "ka" ? "დასახურად: ESC" : "Press ESC to close"}</span>
          <span className="text-emerald-400/80">Tbilisi 360 Navigation</span>
        </div>
      </div>
    </div>
  );
}