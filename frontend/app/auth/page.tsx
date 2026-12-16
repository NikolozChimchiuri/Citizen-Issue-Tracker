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
  const [lang, setLang] = useState<Lang>("ka");
  const [mode, setMode] = useState<"register" | "login">("register");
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
    <div className="fixed inset-0 z-50 min-h-screen w-full overflow-y-auto bg-[#090d16] text-white selection:bg-blue-500 selection:text-white">
      {/* Ambient Dark Blur Orbs */}
      <div className="pointer-events-none fixed -left-40 -top-40 h-[520px] w-[520px] rounded-full bg-blue-600/20 blur-[140px]" />
      <div className="pointer-events-none fixed right-0 top-1/4 h-[480px] w-[480px] rounded-full bg-indigo-600/20 blur-[140px]" />
      <div className="pointer-events-none fixed -bottom-40 left-1/3 h-[450px] w-[450px] rounded-full bg-slate-700/20 blur-[140px]" />

      {/* Top Navbar */}
      <nav className="relative z-10 flex w-full items-center justify-between px-6 py-6 lg:px-14">
        <div className="flex items-center gap-3">
          <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
          <div>
            <span className="text-base font-bold tracking-tight text-white">
              {t.hubTitle}
            </span>
            <p className="text-xs text-slate-400">{t.hubSubtitle}</p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <span className="hidden rounded-full border border-white/10 bg-white/[0.04] px-3.5 py-1.5 text-xs font-medium text-slate-300 sm:inline-block">
            {t.systemActive}
          </span>

          <button
            type="button"
            onClick={toggleLanguage}
            className="rounded-lg border border-white/15 bg-white/[0.05] px-3.5 py-1.5 text-xs font-semibold text-slate-200 transition hover:border-white/30 hover:bg-white/10"
          >
            <span className={lang === "ka" ? "text-white" : "text-slate-500"}>
              ქარ
            </span>
            <span className="mx-1.5 text-slate-600">/</span>
            <span className={lang === "en" ? "text-white" : "text-slate-500"}>
              ENG
            </span>
          </button>
        </div>
      </nav>

      {/* Main Split Content */}
      <div className="relative z-10 mx-auto grid max-w-7xl items-center gap-12 px-6 pb-24 pt-6 lg:grid-cols-12 lg:px-14">
        {/* Left Section */}
        <div className="space-y-8 lg:col-span-7">
          <div className="inline-block rounded-full border border-blue-400/25 bg-blue-500/10 px-4 py-1.5 text-xs font-medium text-blue-300">
            {t.heroBadge}
          </div>

          <h1 className="text-4xl font-bold leading-tight tracking-tight sm:text-5xl">
            {t.heroTitle1}{" "}
            <span className="text-blue-400">{t.heroTitleHighlight}</span>{" "}
            {t.heroTitle2}
          </h1>

          <p className="max-w-xl text-base leading-relaxed text-slate-300">
            {t.heroDesc}
          </p>

          {/* Feature Cards Grid (Clean Text Only, No Icons) */}
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="rounded-2xl border border-white/[0.08] bg-white/[0.03] p-5 backdrop-blur-xl transition hover:border-white/20">
              <span className="text-xs font-bold text-blue-400">01</span>
              <h3 className="mt-2 text-sm font-bold text-white">{t.feat1Title}</h3>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
                {t.feat1Desc}
              </p>
            </div>

            <div className="rounded-2xl border border-white/[0.08] bg-white/[0.03] p-5 backdrop-blur-xl transition hover:border-white/20">
              <span className="text-xs font-bold text-blue-400">02</span>
              <h3 className="mt-2 text-sm font-bold text-white">{t.feat2Title}</h3>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
                {t.feat2Desc}
              </p>
            </div>

            <div className="rounded-2xl border border-white/[0.08] bg-white/[0.03] p-5 backdrop-blur-xl transition hover:border-white/20">
              <span className="text-xs font-bold text-blue-400">03</span>
              <h3 className="mt-2 text-sm font-bold text-white">{t.feat3Title}</h3>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
                {t.feat3Desc}
              </p>
            </div>
          </div>
        </div>

        {/* Right Form Card */}
        <div className="lg:col-span-5">
          <div className="rounded-2xl border border-white/15 bg-white p-8 text-slate-900 shadow-2xl">
            <div className="mb-6">
              <h2 className="text-2xl font-bold tracking-tight text-slate-900">
                {mode === "register" ? t.regHeading : t.loginHeading}
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                {mode === "register" ? t.regSub : t.loginSub}
              </p>
            </div>

            <div className="mb-6 grid grid-cols-2 rounded-xl bg-slate-100 p-1">
              <button
                type="button"
                onClick={() => {
                  setMode("register");
                  setError("");
                }}
                className={`rounded-lg py-2.5 text-sm font-semibold transition ${
                  mode === "register"
                    ? "bg-white text-slate-900 shadow-sm"
                    : "text-slate-500 hover:text-slate-800"
                }`}
              >
                {t.newAccountTab}
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode("login");
                  setError("");
                }}
                className={`rounded-lg py-2.5 text-sm font-semibold transition ${
                  mode === "login"
                    ? "bg-white text-slate-900 shadow-sm"
                    : "text-slate-500 hover:text-slate-800"
                }`}
              >
                {t.loginTab}
              </button>
            </div>

            {error && (
              <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-600">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              {mode === "register" && (
                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600">
                    {t.fullNameLabel}
                  </label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder={t.fullNamePlaceholder}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-blue-600 focus:bg-white focus:ring-4 focus:ring-blue-600/10"
                  />
                </div>
              )}

              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600">
                  {t.emailLabel}
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-blue-600 focus:bg-white focus:ring-4 focus:ring-blue-600/10"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600">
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
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 pr-16 text-sm text-slate-900 outline-none transition focus:border-blue-600 focus:bg-white focus:ring-4 focus:ring-blue-600/10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg px-2 py-1 text-xs font-semibold text-slate-500 hover:bg-slate-200/70 hover:text-slate-800"
                  >
                    {showPassword ? t.hidePass : t.showPass}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="mt-2 w-full rounded-xl bg-blue-600 py-3.5 text-sm font-semibold text-white transition hover:bg-blue-500 disabled:opacity-60"
              >
                {loading
                  ? t.loadingText
                  : mode === "register"
                  ? t.regSubmitBtn
                  : t.loginSubmitBtn}
              </button>
            </form>
          </div>
        </div>
      </div>

      <CookieBanner lang={lang} />
    </div>
  );
}