"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { SignIn, SignUp, useAuth } from "@clerk/nextjs";
import CookieBanner from "../../components/CookieBanner";
import { Lang, getSavedLang, saveLang, translations } from "../../lib/i18n";

export default function AuthPage() {
  const router = useRouter();
  const { isSignedIn, isLoaded } = useAuth();
  const [lang, setLang] = useState<Lang>("en");
  const [mode, setMode] = useState<"login" | "signin">("signin");

  const t = translations[lang];

  useEffect(() => {
    setLang(getSavedLang());
  }, []);

  useEffect(() => {
    if (isLoaded && isSignedIn) {
      router.replace("/");
    }
  }, [isLoaded, isSignedIn, router]);

  const toggleLanguage = () => {
    const next: Lang = lang === "ka" ? "en" : "ka";
    setLang(next);
    saveLang(next);
  };

  // გასწორებული, მკაფიო ფერები Clerk-ისთვის
  const clerkAppearance = {
    variables: {
      colorPrimary: "#10b981", // emerald-500
      colorBackground: "#181715",
      colorText: "#f3f2ee",
      colorTextSecondary: "#a8a29e",
      colorTextOnPrimaryBackground: "#121110",
      colorInputBackground: "#11100f",
      colorInputText: "#f3f2ee",
      colorNeutral: "#f3f2ee",
      colorDanger: "#f43f5e",
      borderRadius: "0.75rem",
    },
    elements: {
      rootBox: "w-full",
      cardBox: "w-full shadow-none border-0 bg-transparent",
      card: "w-full shadow-none border-0 bg-transparent p-0 gap-4",
      headerTitle: "hidden",
      headerSubtitle: "hidden",
      socialButtonsBlockButton:
        "w-full rounded-xl border border-stone-700 bg-[#22201d] py-3 text-sm font-medium text-[#f3f2ee] hover:bg-[#2c2a26] hover:border-stone-600 transition",
      socialButtonsBlockButtonText: "!text-[#f3f2ee] font-medium",
      dividerLine: "bg-stone-700",
      dividerText: "!text-stone-400 text-xs",
      formFieldLabel: "!text-stone-300 text-xs font-medium",
      formFieldInput:
        "w-full rounded-xl border border-stone-700 bg-[#11100f] px-4 py-3 text-sm !text-[#f3f2ee] placeholder:!text-stone-500 focus:border-emerald-500 outline-none",
      formButtonPrimary:
        "w-full rounded-xl bg-[#f3f2ee] py-3 text-sm font-semibold !text-[#121110] hover:bg-white transition",
      footer: "hidden",
    },
  };

  return (
    <div className="fixed inset-0 z-50 min-h-screen w-full overflow-y-auto bg-[#121110] text-[#f3f2ee] selection:bg-emerald-500 selection:text-stone-950">
      {/* Soft Warm Ambient Glow */}
      <div className="pointer-events-none fixed -left-40 -top-40 h-[520px] w-[520px] rounded-full bg-stone-700/15 blur-[150px]" />
      <div className="pointer-events-none fixed right-0 top-1/4 h-[480px] w-[480px] rounded-full bg-emerald-800/12 blur-[150px]" />
      <div className="pointer-events-none fixed -bottom-40 left-1/3 h-[440px] w-[440px] rounded-full bg-amber-900/10 blur-[140px]" />

      {/* Subtle Architectural Grid */}
      <div
        className="pointer-events-none fixed inset-0 opacity-[0.025]"
        style={{
          backgroundImage:
            "linear-gradient(to right, #f5f4f0 1px, transparent 1px), linear-gradient(to bottom, #f5f4f0 1px, transparent 1px)",
          backgroundSize: "64px 64px",
        }}
      />

      {/* Top Navbar */}
      <nav className="relative z-10 flex w-full items-center justify-between border-b border-stone-800/70 px-6 py-5 lg:px-14">
        <button
          type="button"
          onClick={() => router.push("/")}
          className="group flex items-center gap-3 text-left transition hover:opacity-90"
        >
          <span className="h-2.5 w-2.5 rounded-full bg-emerald-400 transition-transform group-hover:scale-125" />
          <div>
            <span className="text-base font-bold tracking-tight text-[#f7f6f2] transition group-hover:text-emerald-300">
              {lang === "ka" ? "თბილისი 360" : "Tbilisi 360"}
            </span>
            <p className="text-xs text-stone-400">{t.hubSubtitle}</p>
          </div>
        </button>

        <div className="flex items-center gap-4">
          <span className="hidden rounded-full border border-stone-800 bg-[#181715] px-3.5 py-1.5 text-xs font-medium text-stone-300 sm:inline-block">
            {t.systemActive}
          </span>

          <button
            type="button"
            onClick={toggleLanguage}
            className="rounded-lg border border-stone-800 bg-[#181715] px-3.5 py-1.5 text-xs font-semibold text-stone-300 transition hover:border-stone-700 hover:text-white"
          >
            <span className={lang === "ka" ? "text-emerald-400" : "text-stone-500"}>
              ქარ
            </span>
            <span className="mx-1.5 text-stone-700">/</span>
            <span className={lang === "en" ? "text-emerald-400" : "text-stone-500"}>
              ENG
            </span>
          </button>
        </div>
      </nav>

      {/* Main Split Content */}
      <div className="relative z-10 mx-auto grid max-w-7xl items-center gap-12 px-6 pb-24 pt-10 lg:grid-cols-12 lg:px-14">
        <div className="space-y-8 lg:col-span-7">
          <div className="inline-block rounded-full border border-stone-800 bg-[#191816] px-4 py-1.5 text-xs font-medium text-emerald-400">
            {t.heroBadge}
          </div>

          <h1 className="text-4xl font-bold leading-tight tracking-tight text-[#f7f6f2] sm:text-5xl">
            {t.heroTitle1}{" "}
            <span className="text-emerald-400">{t.heroTitleHighlight}</span>{" "}
            {t.heroTitle2}
          </h1>

          <p className="max-w-xl text-base leading-relaxed text-stone-400">
            {t.heroDesc}
          </p>

          <div className="grid gap-4 sm:grid-cols-3">
            <div className="rounded-2xl border border-stone-800/80 bg-[#171614]/80 p-5 backdrop-blur-xl transition hover:border-stone-700">
              <span className="text-xs font-semibold text-emerald-400">01</span>
              <h3 className="mt-2 text-sm font-bold text-[#f7f6f2]">{t.feat1Title}</h3>
              <p className="mt-1.5 text-xs leading-relaxed text-stone-400">
                {t.feat1Desc}
              </p>
            </div>

            <div className="rounded-2xl border border-stone-800/80 bg-[#171614]/80 p-5 backdrop-blur-xl transition hover:border-stone-700">
              <span className="text-xs font-semibold text-emerald-400">02</span>
              <h3 className="mt-2 text-sm font-bold text-[#f7f6f2]">{t.feat2Title}</h3>
              <p className="mt-1.5 text-xs leading-relaxed text-stone-400">
                {t.feat2Desc}
              </p>
            </div>

            <div className="rounded-2xl border border-stone-800/80 bg-[#171614]/80 p-5 backdrop-blur-xl transition hover:border-stone-700">
              <span className="text-xs font-semibold text-emerald-400">03</span>
              <h3 className="mt-2 text-sm font-bold text-[#f7f6f2]">{t.feat3Title}</h3>
              <p className="mt-1.5 text-xs leading-relaxed text-stone-400">
                {t.feat3Desc}
              </p>
            </div>
          </div>
        </div>

        {/* Auth Card */}
        <div className="lg:col-span-5">
          <div className="rounded-2xl border border-stone-800 bg-[#181715]/95 p-8 text-[#f3f2ee] shadow-2xl backdrop-blur-xl">
            <div className="mb-6">
              <h2 className="text-2xl font-bold tracking-tight text-[#f7f6f2]">
                {mode === "login"
                  ? lang === "ka"
                    ? "შესვლა"
                    : "Log in"
                  : lang === "ka"
                  ? "Sign in / ანგარიშის შექმნა"
                  : "Sign in"}
              </h2>
              <p className="mt-1 text-sm text-stone-400">
                {mode === "login" ? t.loginSub : t.regSub}
              </p>
            </div>

            {/* Log in | Sign in */}
            <div className="mb-6 grid grid-cols-2 rounded-xl border border-stone-800 bg-[#11100f] p-1">
              <button
                type="button"
                onClick={() => setMode("login")}
                className={`rounded-lg py-2.5 text-sm font-semibold transition ${
                  mode === "login"
                    ? "bg-[#242220] text-[#f7f6f2]"
                    : "text-stone-400 hover:text-stone-200"
                }`}
              >
                {lang === "ka" ? "შესვლა" : "Log in"}
              </button>
              <button
                type="button"
                onClick={() => setMode("signin")}
                className={`rounded-lg py-2.5 text-sm font-semibold transition ${
                  mode === "signin"
                    ? "bg-[#242220] text-[#f7f6f2]"
                    : "text-stone-400 hover:text-stone-200"
                }`}
              >
                Sign in
              </button>
            </div>

            <div className="flex w-full justify-center">
              {mode === "login" ? (
                <SignIn
                  routing="hash"
                  fallbackRedirectUrl="/"
                  appearance={clerkAppearance}
                />
              ) : (
                <SignUp
                  routing="hash"
                  fallbackRedirectUrl="/"
                  appearance={clerkAppearance}
                />
              )}
            </div>
          </div>
        </div>
      </div>

      <CookieBanner lang={lang} />
    </div>
  );
}