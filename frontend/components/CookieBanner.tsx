"use client";

import React, { useState, useEffect } from "react";
import { getCookiePreferences, saveCookiePreferences } from "../lib/cookies";
import { Lang, translations } from "../lib/i18n";

interface CookieBannerProps {
  lang?: Lang;
}

export default function CookieBanner({ lang = "ka" }: CookieBannerProps) {
  const [visible, setVisible] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [analytics, setAnalytics] = useState(true);
  const [functional, setFunctional] = useState(true);

  const t = translations[lang];

  useEffect(() => {
    const existing = getCookiePreferences();
    if (!existing) {
      setVisible(true);
    }
  }, []);

  if (!visible) return null;

  const handleAcceptAll = () => {
    saveCookiePreferences({
      necessary: true,
      analytics: true,
      functional: true,
    });
    setVisible(false);
  };

  const handleRejectOptional = () => {
    saveCookiePreferences({
      necessary: true,
      analytics: false,
      functional: false,
    });
    setVisible(false);
  };

  const handleSaveCustom = () => {
    saveCookiePreferences({
      necessary: true,
      analytics,
      functional,
    });
    setVisible(false);
  };

  return (
    <div className="fixed inset-x-0 bottom-0 z-[60] p-4 sm:p-6">
      <div className="mx-auto max-w-4xl overflow-hidden rounded-2xl border border-white/15 bg-[#0e1422]/95 p-6 text-white shadow-2xl backdrop-blur-xl">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-1.5">
            <h3 className="text-base font-bold tracking-tight text-white">
              {t.cookieTitle}
            </h3>
            <p className="max-w-2xl text-xs leading-relaxed text-slate-300 sm:text-sm">
              {t.cookieDesc}
            </p>
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => setShowSettings(!showSettings)}
              className="rounded-xl border border-white/15 px-3.5 py-2.5 text-xs font-semibold text-slate-200 transition hover:bg-white/10"
            >
              {showSettings ? t.hideSettings : t.settings}
            </button>
            <button
              type="button"
              onClick={handleRejectOptional}
              className="rounded-xl border border-white/15 bg-white/5 px-3.5 py-2.5 text-xs font-semibold text-slate-200 transition hover:bg-white/10"
            >
              {t.necessaryOnly}
            </button>
            <button
              type="button"
              onClick={handleAcceptAll}
              className="rounded-xl bg-blue-600 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-blue-500"
            >
              {t.acceptAll}
            </button>
          </div>
        </div>

        {showSettings && (
          <div className="mt-5 border-t border-white/10 pt-5">
            <div className="grid gap-3 sm:grid-cols-3">
              <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-white">
                    {t.necessaryTitle}
                  </span>
                  <span className="rounded-md bg-emerald-500/15 px-2 py-0.5 text-[10px] font-semibold text-emerald-300">
                    {t.alwaysOn}
                  </span>
                </div>
                <p className="mt-1.5 text-[11px] text-slate-400">
                  {t.necessaryDesc}
                </p>
              </div>

              <label className="cursor-pointer rounded-xl border border-white/10 bg-white/[0.03] p-3.5 transition hover:border-white/20">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-white">
                    {t.functionalTitle}
                  </span>
                  <input
                    type="checkbox"
                    checked={functional}
                    onChange={(e) => setFunctional(e.target.checked)}
                    className="h-4 w-4 accent-blue-600"
                  />
                </div>
                <p className="mt-1.5 text-[11px] text-slate-400">
                  {t.functionalDesc}
                </p>
              </label>

              <label className="cursor-pointer rounded-xl border border-white/10 bg-white/[0.03] p-3.5 transition hover:border-white/20">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-white">
                    {t.analyticsTitle}
                  </span>
                  <input
                    type="checkbox"
                    checked={analytics}
                    onChange={(e) => setAnalytics(e.target.checked)}
                    className="h-4 w-4 accent-blue-600"
                  />
                </div>
                <p className="mt-1.5 text-[11px] text-slate-400">
                  {t.analyticsDesc}
                </p>
              </label>
            </div>

            <div className="mt-4 flex justify-end">
              <button
                type="button"
                onClick={handleSaveCustom}
                className="rounded-xl bg-white px-4 py-2 text-xs font-bold text-slate-900 transition hover:bg-slate-200"
              >
                {t.saveChoice}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}