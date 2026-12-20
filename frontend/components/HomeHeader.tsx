"use client";

import React from "react";
import Link from "next/link";
import { Lang } from "../lib/i18n";

interface HomeHeaderProps {
  lang: Lang;
  toggleLanguage: () => void;
  user: { fullName: string; role: string };
  navItems: { id: string; ka: string; en: string; adminOnly?: boolean }[];
  activeTab: string;
  handleTabChange: (id: any) => void;
  handleGoHome: () => void;
  handleLogout: () => void;
  onNewReport: () => void;
  notifications: { id: string; textKa: string; textEn: string; time: string }[];
  unreadCount: number;
  showNotifMenu: boolean;
  setShowNotifMenu: React.Dispatch<React.SetStateAction<boolean>>;
  markAllRead: () => void;
}

export default function HomeHeader({
  lang,
  toggleLanguage,
  user,
  navItems,
  activeTab,
  handleTabChange,
  handleGoHome,
  handleLogout,
  onNewReport,
  notifications,
  unreadCount,
  showNotifMenu,
  setShowNotifMenu,
  markAllRead,
}: HomeHeaderProps) {
  return (
    <header className="sticky top-0 z-30 w-full border-b border-white/10 bg-black/35 backdrop-blur-2xl">
      <div className="mx-auto flex w-full max-w-[1600px] items-center justify-between gap-2 px-3 py-3 sm:gap-4 sm:px-6 sm:py-3.5 lg:px-10">
        <button
          type="button"
          onClick={handleGoHome}
          className="group flex shrink-0 items-center gap-2 text-left transition hover:opacity-90 sm:gap-3"
        >
          <span className="h-2.5 w-2.5 rounded-full bg-emerald-400 shadow-[0_0_12px_rgba(52,211,153,0.8)] transition-transform group-hover:scale-125" />
          <div className="flex items-baseline gap-2">
            <span className="text-sm font-bold tracking-tight text-[#f7f6f2] transition group-hover:text-emerald-300 sm:text-base">
              {lang === "ka" ? "თბილისი 360" : "Tbilisi 360"}
            </span>
            <span className="hidden text-stone-700 sm:inline">|</span>
            <span className="hidden text-xs font-medium text-emerald-400/90 sm:inline">
              {lang === "ka" ? "პორტალი" : "Portal"}
            </span>
          </div>
        </button>

        <div className="flex items-center gap-1.5 sm:gap-3">
          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setShowNotifMenu((prev) => !prev);
                markAllRead();
              }}
              className="relative rounded-full border border-white/10 bg-white/5 px-2.5 py-1.5 text-[11px] font-semibold text-stone-300 transition hover:bg-white/10 hover:text-white sm:px-3.5 sm:text-xs"
            >
              {lang === "ka" ? "შეტყ." : "Alerts"}
              {unreadCount > 0 && (
                <span className="ml-1 rounded-full bg-emerald-500 px-1.5 py-0.5 text-[10px] font-bold text-stone-950">
                  {unreadCount}
                </span>
              )}
            </button>

            {showNotifMenu && (
              <div className="absolute right-0 mt-2 w-72 rounded-2xl border border-white/10 bg-[#141311]/95 p-4 shadow-2xl backdrop-blur-xl">
                <p className="mb-2 text-xs font-bold text-[#f7f6f2]">
                  {lang === "ka" ? "ბოლო აქტივობა" : "Recent Activity"}
                </p>
                {notifications.length === 0 ? (
                  <p className="text-xs text-stone-500">
                    {lang === "ka"
                      ? "შეტყობინებები არ არის"
                      : "No notifications yet"}
                  </p>
                ) : (
                  <div className="max-h-56 space-y-2 overflow-y-auto pr-1">
                    {notifications.map((n) => (
                      <div
                        key={n.id}
                        className="rounded-xl border border-white/5 bg-black/40 p-2.5 text-xs"
                      >
                        <p className="text-stone-200">
                          {lang === "ka" ? n.textKa : n.textEn}
                        </p>
                        <p className="mt-1 text-[10px] text-stone-500">
                          {n.time}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          <button
            onClick={onNewReport}
            className="whitespace-nowrap rounded-full bg-[#f3f2ee] px-3 py-1.5 text-[11px] font-semibold text-[#0a0a0a] shadow-sm transition hover:bg-white sm:px-4 sm:text-xs"
          >
            {lang === "ka" ? "+ დამატება" : "+ Report"}
          </button>

          <div className="flex items-center gap-1.5 border-l border-white/10 pl-2 sm:gap-2.5 sm:pl-3">
            <button
              type="button"
              onClick={toggleLanguage}
              className="rounded-full border border-white/10 bg-white/5 px-2 py-1 text-[10px] font-semibold text-stone-300 transition hover:bg-white/10 sm:px-2.5 sm:text-[11px]"
            >
              <span
                className={
                  lang === "ka" ? "text-emerald-400" : "text-stone-500"
                }
              >
                ქარ
              </span>
              <span className="mx-0.5 text-stone-700 sm:mx-1">/</span>
              <span
                className={
                  lang === "en" ? "text-emerald-400" : "text-stone-500"
                }
              >
                ENG
              </span>
            </button>

            <span className="hidden text-xs font-medium text-stone-300 md:inline">
              {user.fullName}
            </span>

            <button
              onClick={handleLogout}
              className="whitespace-nowrap rounded-full border border-white/10 px-2.5 py-1 text-[11px] font-medium text-stone-300 transition hover:border-rose-500/30 hover:text-rose-300 sm:px-3 sm:text-xs"
            >
              {lang === "ka" ? "გამოსვლა" : "Log out"}
            </button>
          </div>
        </div>
      </div>

      {/* ცენტრში განლაგებული ნავიგაციის ღილაკები */}
      <div className="border-t border-white/5 bg-black/25">
        <div className="relative mx-auto flex w-full max-w-[1600px] items-center justify-center overflow-x-auto px-3 py-2 sm:px-6 sm:py-2.5 lg:px-10">
          <nav className="flex items-center justify-center gap-1 sm:gap-1.5">
            {navItems
              .filter((item) => !item.adminOnly || user.role === "ADMIN")
              .map((item) => (
                <button
                  key={item.id}
                  onClick={() => handleTabChange(item.id)}
                  className={`whitespace-nowrap rounded-full px-3 py-1 text-[11px] font-semibold transition sm:px-4 sm:py-1.5 sm:text-xs ${
                    activeTab === item.id
                      ? "bg-white/15 text-white shadow-sm ring-1 ring-white/15"
                      : "text-stone-400 hover:bg-white/5 hover:text-stone-200"
                  }`}
                >
                  {lang === "ka" ? item.ka : item.en}
                </button>
              ))}
          </nav>

          <Link
            href="/about"
            className="hidden whitespace-nowrap rounded-full border border-emerald-500/20 bg-emerald-500/10 px-3 py-1 text-[11px] font-semibold text-emerald-300 transition hover:bg-emerald-500/20 sm:absolute sm:right-6 sm:inline-flex sm:px-4 sm:py-1.5 sm:text-xs lg:right-10"
          >
            {lang === "ka" ? "ჩვენს შესახებ" : "About"}
          </Link>
        </div>
      </div>
    </header>
  );
}