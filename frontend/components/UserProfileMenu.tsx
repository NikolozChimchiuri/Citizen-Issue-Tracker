"use client";

import React, { useState, useRef, useEffect } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { useUser, useClerk } from "@clerk/nextjs";
import {
  ChevronDown,
  Settings,
  FileText,
  Bookmark,
  Sparkles,
  LogOut,
  ShieldCheck,
  Bell,
  Globe,
  MapPin,
  X,
  Check,
  Palette,
  UserCog,
} from "lucide-react";
import { Lang, saveLang, DISTRICT_LABELS } from "../lib/i18n";

interface UserProfileMenuProps {
  lang: Lang;
  onLangChange?: (newLang: Lang) => void;
}

export default function UserProfileMenu({
  lang,
  onLangChange,
}: UserProfileMenuProps) {
  const { user } = useUser();
  const { signOut, openUserProfile } = useClerk();

  const [mounted, setMounted] = useState(false);
  const [open, setOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<
    "general" | "notifications" | "appearance"
  >("general");
  const [savedNotice, setSavedNotice] = useState(false);

  const [defaultDistrict, setDefaultDistrict] = useState("ALL");
  const [compactMode, setCompactMode] = useState(false);
  const [notifStatus, setNotifStatus] = useState(true);
  const [notifComments, setNotifComments] = useState(true);
  const [notifUrgent, setNotifUrgent] = useState(false);

  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMounted(true);
    try {
      const saved = localStorage.getItem("tbilisi360_prefs");
      if (saved) {
        const p = JSON.parse(saved);
        if (p.defaultDistrict) setDefaultDistrict(p.defaultDistrict);
        if (typeof p.compactMode === "boolean") setCompactMode(p.compactMode);
        if (typeof p.notifStatus === "boolean") setNotifStatus(p.notifStatus);
        if (typeof p.notifComments === "boolean")
          setNotifComments(p.notifComments);
        if (typeof p.notifUrgent === "boolean") setNotifUrgent(p.notifUrgent);
      }
    } catch {}
  }, []);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSavePreferences = () => {
    try {
      localStorage.setItem(
        "tbilisi360_prefs",
        JSON.stringify({
          defaultDistrict,
          compactMode,
          notifStatus,
          notifComments,
          notifUrgent,
        })
      );
      setSavedNotice(true);
      setTimeout(() => setSavedNotice(false), 2000);
    } catch {}
  };

  const handleLanguageSwitch = (newLang: Lang) => {
    saveLang(newLang);
    if (onLangChange) {
      onLangChange(newLang);
    } else {
      window.location.reload();
    }
  };

  const displayName = user?.fullName || user?.firstName || "Citizen";
  const email = user?.primaryEmailAddress?.emailAddress || "";
  const avatarUrl = user?.imageUrl;

  const settingsModal =
    settingsOpen && mounted
      ? createPortal(
          <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
            <div className="w-full max-w-2xl overflow-hidden rounded-3xl border border-white/10 bg-[#121215] shadow-2xl">
              <div className="flex items-center justify-between border-b border-white/[0.08] px-6 py-4">
                <div className="flex items-center gap-2.5">
                  <div className="rounded-xl bg-white/[0.06] p-2 text-amber-300">
                    <Settings className="h-4 w-4" />
                  </div>
                  <div>
                    <h2 className="text-base font-bold text-white">
                      {lang === "ka" ? "პარამეტრები" : "Settings & Preferences"}
                    </h2>
                    <p className="text-xs text-zinc-400">
                      {lang === "ka"
                        ? "მოარგე Tbilisi 360 შენს საჭიროებებს"
                        : "Customize your Tbilisi 360 experience"}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setSettingsOpen(false)}
                  className="rounded-full p-2 text-zinc-400 transition hover:bg-white/[0.08] hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-[190px_1fr]">
                <div className="flex flex-row gap-1 border-b border-white/[0.07] bg-black/20 p-3 sm:flex-col sm:border-b-0 sm:border-r">
                  <button
                    type="button"
                    onClick={() => setActiveTab("general")}
                    className={`flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold transition ${
                      activeTab === "general"
                        ? "bg-white/10 text-white"
                        : "text-zinc-400 hover:bg-white/[0.05] hover:text-zinc-200"
                    }`}
                  >
                    <Globe className="h-3.5 w-3.5" />
                    {lang === "ka" ? "ძირითადი" : "General"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab("notifications")}
                    className={`flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold transition ${
                      activeTab === "notifications"
                        ? "bg-white/10 text-white"
                        : "text-zinc-400 hover:bg-white/[0.05] hover:text-zinc-200"
                    }`}
                  >
                    <Bell className="h-3.5 w-3.5" />
                    {lang === "ka" ? "შეტყობინებები" : "Notifications"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab("appearance")}
                    className={`flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold transition ${
                      activeTab === "appearance"
                        ? "bg-white/10 text-white"
                        : "text-zinc-400 hover:bg-white/[0.05] hover:text-zinc-200"
                    }`}
                  >
                    <Palette className="h-3.5 w-3.5" />
                    {lang === "ka" ? "ინტერფეისი" : "Appearance"}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setSettingsOpen(false);
                      openUserProfile();
                    }}
                    className="flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold text-zinc-400 transition hover:bg-white/[0.05] hover:text-emerald-300"
                  >
                    <UserCog className="h-3.5 w-3.5" />
                    {lang === "ka" ? "ანგარიში" : "Security"}
                  </button>
                </div>

                <div className="space-y-5 p-6">
                  {activeTab === "general" && (
                    <>
                      <div className="space-y-2">
                        <label className="text-xs font-semibold text-zinc-300">
                          {lang === "ka" ? "საიტის ენა" : "Language"}
                        </label>
                        <div className="grid grid-cols-2 gap-2">
                          <button
                            type="button"
                            onClick={() => handleLanguageSwitch("ka")}
                            className={`rounded-xl border px-3 py-2.5 text-xs font-semibold transition ${
                              lang === "ka"
                                ? "border-emerald-400/50 bg-emerald-500/10 text-emerald-300"
                                : "border-white/10 bg-white/[0.03] text-zinc-400 hover:text-white"
                            }`}
                          >
                            ქართული (KA)
                          </button>
                          <button
                            type="button"
                            onClick={() => handleLanguageSwitch("en")}
                            className={`rounded-xl border px-3 py-2.5 text-xs font-semibold transition ${
                              lang === "en"
                                ? "border-emerald-400/50 bg-emerald-500/10 text-emerald-300"
                                : "border-white/10 bg-white/[0.03] text-zinc-400 hover:text-white"
                            }`}
                          >
                            English (EN)
                          </button>
                        </div>
                      </div>

                      <div className="space-y-2">
                        <label className="flex items-center gap-1.5 text-xs font-semibold text-zinc-300">
                          <MapPin className="h-3.5 w-3.5 text-emerald-400" />
                          {lang === "ka"
                            ? "ნაგულისხმევი უბანი"
                            : "Default District"}
                        </label>
                        <select
                          value={defaultDistrict}
                          onChange={(e) => setDefaultDistrict(e.target.value)}
                          className="w-full rounded-xl border border-white/10 bg-black/40 px-3.5 py-2.5 text-xs text-white focus:border-white/25 focus:outline-none"
                        >
                          <option value="ALL" className="bg-[#121215]">
                            {lang === "ka" ? "ყველა უბანი" : "All Districts"}
                          </option>
                          {Object.entries(DISTRICT_LABELS).map(([key, val]) => (
                            <option key={key} value={key} className="bg-[#121215]">
                              {val[lang]}
                            </option>
                          ))}
                        </select>
                      </div>
                    </>
                  )}

                  {activeTab === "notifications" && (
                    <div className="space-y-3">
                      {[
                        {
                          labelKa: "სტატუსის ცვლილება",
                          labelEn: "Status updates on my reports",
                          val: notifStatus,
                          set: setNotifStatus,
                        },
                        {
                          labelKa: "ახალი კომენტარები",
                          labelEn: "New comments & replies",
                          val: notifComments,
                          set: setNotifComments,
                        },
                        {
                          labelKa: "სასწრაფო ალერტები უბანში",
                          labelEn: "Urgent alerts in my district",
                          val: notifUrgent,
                          set: setNotifUrgent,
                        },
                      ].map((item, idx) => (
                        <div
                          key={idx}
                          className="flex items-center justify-between rounded-xl border border-white/[0.06] bg-white/[0.03] px-4 py-3"
                        >
                          <span className="text-xs font-medium text-zinc-200">
                            {lang === "ka" ? item.labelKa : item.labelEn}
                          </span>
                          <button
                            type="button"
                            onClick={() => item.set(!item.val)}
                            className={`relative h-5 w-9 rounded-full transition ${
                              item.val ? "bg-emerald-500" : "bg-zinc-700"
                            }`}
                          >
                            <span
                              className={`absolute top-0.5 h-4 w-4 rounded-full bg-white transition ${
                                item.val ? "left-[18px]" : "left-0.5"
                              }`}
                            />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}

                  {activeTab === "appearance" && (
                    <div className="space-y-3">
                      <div className="flex items-center justify-between rounded-xl border border-white/[0.06] bg-white/[0.03] px-4 py-3">
                        <div>
                          <p className="text-xs font-medium text-zinc-200">
                            {lang === "ka"
                              ? "კომპაქტური რეჟიმი"
                              : "Compact Layout"}
                          </p>
                          <p className="text-[11px] text-zinc-500">
                            {lang === "ka"
                              ? "მეტი რეპორტის ჩვენება ერთ ეკრანზე"
                              : "Show more reports with tighter spacing"}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => setCompactMode(!compactMode)}
                          className={`relative h-5 w-9 rounded-full transition ${
                            compactMode ? "bg-emerald-500" : "bg-zinc-700"
                          }`}
                        >
                          <span
                            className={`absolute top-0.5 h-4 w-4 rounded-full bg-white transition ${
                              compactMode ? "left-[18px]" : "left-0.5"
                            }`}
                          />
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              <div className="flex items-center justify-between border-t border-white/[0.08] bg-black/20 px-6 py-3.5">
                <span className="flex items-center gap-1.5 text-xs text-emerald-400">
                  {savedNotice && (
                    <>
                      <Check className="h-3.5 w-3.5" />
                      {lang === "ka" ? "შენახულია!" : "Preferences saved!"}
                    </>
                  )}
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setSettingsOpen(false)}
                    className="rounded-full px-4 py-1.5 text-xs font-medium text-zinc-400 transition hover:bg-white/[0.07] hover:text-white"
                  >
                    {lang === "ka" ? "დახურვა" : "Close"}
                  </button>
                  <button
                    type="button"
                    onClick={handleSavePreferences}
                    className="rounded-full bg-white px-5 py-1.5 text-xs font-semibold text-black transition hover:bg-zinc-200"
                  >
                    {lang === "ka" ? "შენახვა" : "Save changes"}
                  </button>
                </div>
              </div>
            </div>
          </div>,
          document.body
        )
      : null;

  return (
    <div className="relative" ref={menuRef}>
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.05] py-1 pl-1.5 pr-3 text-xs font-semibold text-zinc-100 transition hover:border-white/25 hover:bg-white/[0.1]"
      >
        {avatarUrl ? (
          <img
            src={avatarUrl}
            alt={displayName}
            className="h-6 w-6 rounded-full object-cover ring-1 ring-white/20"
          />
        ) : (
          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-emerald-500/20 text-[11px] font-bold text-emerald-300 ring-1 ring-emerald-400/30">
            {displayName.charAt(0).toUpperCase()}
          </span>
        )}
        <span className="hidden max-w-[130px] truncate sm:inline">
          {displayName}
        </span>
        <ChevronDown
          className={`h-3.5 w-3.5 text-zinc-400 transition-transform duration-200 ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>

      {open && (
        <div className="absolute right-0 z-50 mt-2 w-72 overflow-hidden rounded-2xl border border-white/10 bg-[#141417]/95 p-2 shadow-[0_20px_50px_rgba(0,0,0,0.65)] backdrop-blur-2xl">
          <div className="mb-1.5 flex items-center gap-3 rounded-xl bg-white/[0.04] p-3">
            {avatarUrl ? (
              <img
                src={avatarUrl}
                alt={displayName}
                className="h-10 w-10 rounded-full object-cover ring-1 ring-white/20"
              />
            ) : (
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-500/20 text-sm font-bold text-emerald-300">
                {displayName.charAt(0).toUpperCase()}
              </div>
            )}
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-white">
                {displayName}
              </p>
              <p className="truncate text-[11px] text-zinc-400">{email}</p>
            </div>
          </div>

          <div className="space-y-0.5 py-1">
            <Link
              href="/my-reports"
              onClick={() => setOpen(false)}
              className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-zinc-200 transition hover:bg-white/[0.07]"
            >
              <FileText className="h-4 w-4 text-cyan-400" />
              {lang === "ka" ? "ჩემი რეპორტები" : "My Reports"}
            </Link>
            <Link
              href="/saved"
              onClick={() => setOpen(false)}
              className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-zinc-200 transition hover:bg-white/[0.07]"
            >
              <Bookmark className="h-4 w-4 text-fuchsia-400" />
              {lang === "ka" ? "შენახული საკითხები" : "Saved Reports"}
            </Link>
            <Link
              href="/city-hub"
              onClick={() => setOpen(false)}
              className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-zinc-200 transition hover:bg-white/[0.07]"
            >
              <Sparkles className="h-4 w-4 text-violet-400" />
              {lang === "ka" ? "ქალაქის ჰაბი და რეიტინგი" : "City Hub & Rank"}
            </Link>
          </div>

          <div className="my-1.5 border-t border-white/[0.07]" />

          <div className="space-y-0.5 py-1">
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                setSettingsOpen(true);
              }}
              className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-zinc-200 transition hover:bg-white/[0.07]"
            >
              <Settings className="h-4 w-4 text-amber-400" />
              {lang === "ka" ? "საიტის პარამეტრები" : "App Settings"}
            </button>

            <button
              type="button"
              onClick={() => {
                setOpen(false);
                openUserProfile();
              }}
              className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-zinc-200 transition hover:bg-white/[0.07]"
            >
              <ShieldCheck className="h-4 w-4 text-emerald-400" />
              {lang === "ka" ? "უსაფრთხოება და პროფილი" : "Account & Security"}
            </button>
          </div>

          <div className="my-1.5 border-t border-white/[0.07]" />

          <button
            type="button"
            onClick={() => signOut({ redirectUrl: "/" })}
            className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-rose-400 transition hover:bg-rose-500/10"
          >
            <LogOut className="h-4 w-4" />
            {lang === "ka" ? "ანგარიშიდან გასვლა" : "Log out"}
          </button>
        </div>
      )}

      {settingsModal}
    </div>
  );
}