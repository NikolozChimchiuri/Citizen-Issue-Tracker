"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import CookieBanner from "../../components/CookieBanner";
import { getCookie, setCookie } from "../../lib/cookies";
import { Lang, getSavedLang, saveLang, translations } from "../../lib/i18n";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "https://citizen-issue-tracker.onrender.com";

export default function AuthPage() {
  const router = useRouter();
  const [lang, setLang] = useState<Lang>("en");
  const [mode, setMode] = useState<"login" | "register">("login");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const t = translations[lang];

  useEffect(() => {
    setLang(getSavedLang());
    const savedToken = getCookie("auth_token") || localStorage.getItem("token");
    const savedUser = getCookie("auth_user") || localStorage.getItem("user");
    if (savedToken && savedUser) {
      router.replace("/");
    }
  }, [router]);

  const toggleLanguage = () => {
    const next: Lang = lang === "ka" ? "en" : "ka";
    setLang(next);
    saveLang(next);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const endpoint =
        mode === "register" ? "/api/auth/register" : "/api/auth/login";
      const payload =
        mode === "register" ? { fullName, email, password } : { email, password };

      const res = await fetch(`${API_URL}${endpoint}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.message || t.genericError);
        setLoading(false);
        return;
      }

      setCookie("auth_token", data.token, 7);
      setCookie("auth_user", JSON.stringify(data.user), 7);
      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));

      router.push("/");
    } catch {
      setError(t.serverError);
    } finally {
      setLoading(false);
    }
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

        {/* Form Card */}
        <div className="lg:col-span-5">
          <div className="rounded-2xl border border-stone-800 bg-[#181715]/95 p-8 text-[#f3f2ee] shadow-2xl backdrop-blur-xl">
            <div className="mb-6">
              <h2 className="text-2xl font-bold tracking-tight text-[#f7f6f2]">
                {mode === "login"
                  ? lang === "ka"
                    ? "შესვლა"
                    : "Log in"
                  : t.regHeading}
              </h2>
              <p className="mt-1 text-sm text-stone-400">
                {mode === "login" ? t.loginSub : t.regSub}
              </p>
            </div>

            {/* Log in first, Register second */}
            <div className="mb-6 grid grid-cols-2 rounded-xl border border-stone-800 bg-[#11100f] p-1">
              <button
                type="button"
                onClick={() => {
                  setMode("login");
                  setError("");
                }}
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
                onClick={() => {
                  setMode("register");
                  setError("");
                }}
                className={`rounded-lg py-2.5 text-sm font-semibold transition ${
                  mode === "register"
                    ? "bg-[#242220] text-[#f7f6f2]"
                    : "text-stone-400 hover:text-stone-200"
                }`}
              >
                {t.newAccountTab}
              </button>
            </div>

            {error && (
              <div className="mb-4 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm font-medium text-rose-200">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              {mode === "register" && (
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-stone-300">
                    {t.fullNameLabel}
                  </label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder={t.fullNamePlaceholder}
                    className="w-full rounded-xl border border-stone-800 bg-[#11100f] px-4 py-3 text-sm text-[#f3f2ee] placeholder-stone-500 outline-none transition focus:border-emerald-500/60"
                  />
                </div>
              )}

              <div>
                <label className="mb-1.5 block text-xs font-medium text-stone-300">
                  {t.emailLabel}
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full rounded-xl border border-stone-800 bg-[#11100f] px-4 py-3 text-sm text-[#f3f2ee] placeholder-stone-500 outline-none transition focus:border-emerald-500/60"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-stone-300">
                  {t.passwordLabel}
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={t.passwordPlaceholder}
                    className="w-full rounded-xl border border-stone-800 bg-[#11100f] px-4 py-3 pr-16 text-sm text-[#f3f2ee] placeholder-stone-500 outline-none transition focus:border-emerald-500/60"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg px-2 py-1 text-xs font-medium text-stone-400 hover:bg-stone-800 hover:text-stone-200"
                  >
                    {showPassword ? t.hidePass : t.showPass}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="mt-2 w-full rounded-xl bg-[#f3f2ee] py-3.5 text-sm font-semibold text-[#121110] transition hover:bg-white disabled:opacity-60"
              >
                {loading
                  ? t.loadingText
                  : mode === "login"
                  ? lang === "ka"
                    ? "შესვლა პორტალზე"
                    : "Log in to Portal"
                  : t.regSubmitBtn}
              </button>
            </form>
          </div>
        </div>
      </div>

      <CookieBanner lang={lang} />
    </div>
  );
}