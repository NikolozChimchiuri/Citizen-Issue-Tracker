"use client";

import React, { useState, useEffect, useMemo } from "react";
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
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Security: Brute-force lockout (5 failed attempts -> 60s lock)
  const [failedAttempts, setFailedAttempts] = useState(0);
  const [lockSeconds, setLockSeconds] = useState(0);

  // Security: Lightweight bot check for registration
  const [captchaNums, setCaptchaNums] = useState<[number, number]>([3, 4]);
  const [captchaInput, setCaptchaInput] = useState("");

  const t = translations[lang];

  useEffect(() => {
    setLang(getSavedLang());
    const savedToken = getCookie("auth_token") || localStorage.getItem("token");
    const savedUser = getCookie("auth_user") || localStorage.getItem("user");
    if (savedToken && savedUser) {
      router.replace("/");
    }

    // Restore lockout if active
    const lockUntil = Number(localStorage.getItem("auth_lock_until") || 0);
    if (lockUntil > Date.now()) {
      setLockSeconds(Math.ceil((lockUntil - Date.now()) / 1000));
    }

    refreshCaptcha();
  }, [router]);

  useEffect(() => {
    if (lockSeconds <= 0) return;
    const timer = setInterval(() => {
      setLockSeconds((prev) => {
        if (prev <= 1) {
          localStorage.removeItem("auth_lock_until");
          setFailedAttempts(0);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [lockSeconds]);

  const refreshCaptcha = () => {
    const a = Math.floor(Math.random() * 8) + 2;
    const b = Math.floor(Math.random() * 8) + 1;
    setCaptchaNums([a, b]);
    setCaptchaInput("");
  };

  const toggleLanguage = () => {
    const next: Lang = lang === "ka" ? "en" : "ka";
    setLang(next);
    saveLang(next);
  };

  // Password Strength Calculation
  const passwordChecks = useMemo(() => {
    return {
      length: password.length >= 8,
      upper: /[A-Z]/.test(password),
      number: /[0-9]/.test(password),
      special: /[^A-Za-z0-9]/.test(password),
    };
  }, [password]);

  const strengthScore = Object.values(passwordChecks).filter(Boolean).length;

  const strengthLabel = useMemo(() => {
    if (!password) return { text: "", color: "bg-stone-800" };
    if (strengthScore <= 1)
      return {
        text: lang === "ka" ? "სუსტი" : "Weak",
        color: "bg-rose-500",
      };
    if (strengthScore === 2 || strengthScore === 3)
      return {
        text: lang === "ka" ? "საშუალო" : "Medium",
        color: "bg-amber-400",
      };
    return {
      text: lang === "ka" ? "ძლიერი" : "Strong",
      color: "bg-emerald-400",
    };
  }, [password, strengthScore, lang]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (lockSeconds > 0) {
      setError(
        lang === "ka"
          ? `ძალიან ბევრი მცდელობა. სცადეთ ${lockSeconds} წამში.`
          : `Too many attempts. Try again in ${lockSeconds}s.`
      );
      return;
    }

    if (mode === "register") {
      if (strengthScore < 3) {
        setError(
          lang === "ka"
            ? "პაროლი სუსტია. გამოიყენეთ მინიმუმ 8 სიმბოლო, დიდი ასო და ციფრი."
            : "Password is too weak. Use at least 8 chars, an uppercase letter, and a number."
        );
        return;
      }
      if (password !== confirmPassword) {
        setError(
          lang === "ka" ? "პაროლები არ ემთხვევა." : "Passwords do not match."
        );
        return;
      }
      if (Number(captchaInput) !== captchaNums[0] + captchaNums[1]) {
        setError(
          lang === "ka"
            ? "უსაფრთხოების კითხვა არასწორია."
            : "Incorrect security verification answer."
        );
        refreshCaptcha();
        return;
      }
    }

    setLoading(true);

    try {
      const endpoint =
        mode === "register" ? "/api/auth/register" : "/api/auth/login";
      const payload =
        mode === "register"
          ? { fullName: fullName.trim(), email: email.trim().toLowerCase(), password }
          : { email: email.trim().toLowerCase(), password };

      const res = await fetch(`${API_URL}${endpoint}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (!res.ok) {
        const nextAttempts = failedAttempts + 1;
        setFailedAttempts(nextAttempts);
        if (nextAttempts >= 5) {
          const until = Date.now() + 60 * 1000;
          localStorage.setItem("auth_lock_until", String(until));
          setLockSeconds(60);
          setError(
            lang === "ka"
              ? "5 არასწორი მცდელობა. ფორმა დაიბლოკა 60 წამით."
              : "5 failed attempts. Locked for 60 seconds."
          );
        } else {
          setError(data.message || t.genericError);
        }
        setLoading(false);
        return;
      }

      // Reset lockout on success
      localStorage.removeItem("auth_lock_until");
      setFailedAttempts(0);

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

        {/* Secured Form Card */}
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
                  refreshCaptcha();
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
                    minLength={mode === "register" ? 8 : 6}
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

                {/* Password Strength Meter (Register mode) */}
                {mode === "register" && password.length > 0 && (
                  <div className="mt-2.5 space-y-2">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="text-stone-400">
                        {lang === "ka" ? "პაროლის სიძლიერე:" : "Password strength:"}
                      </span>
                      <span className="font-semibold text-stone-200">
                        {strengthLabel.text}
                      </span>
                    </div>
                    <div className="grid grid-cols-4 gap-1.5">
                      {[1, 2, 3, 4].map((level) => (
                        <div
                          key={level}
                          className={`h-1.5 rounded-full transition ${
                            strengthScore >= level
                              ? strengthLabel.color
                              : "bg-stone-800"
                          }`}
                        />
                      ))}
                    </div>
                    <div className="flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-stone-500">
                      <span className={passwordChecks.length ? "text-emerald-400" : ""}>
                        • 8+ {lang === "ka" ? "სიმბოლო" : "chars"}
                      </span>
                      <span className={passwordChecks.upper ? "text-emerald-400" : ""}>
                        • A-Z
                      </span>
                      <span className={passwordChecks.number ? "text-emerald-400" : ""}>
                        • 0-9
                      </span>
                      <span className={passwordChecks.special ? "text-emerald-400" : ""}>
                        • !@#$
                      </span>
                    </div>
                  </div>
                )}
              </div>

              {mode === "register" && (
                <>
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-stone-300">
                      {lang === "ka" ? "გაიმეორეთ პაროლი" : "Confirm Password"}
                    </label>
                    <input
                      type={showPassword ? "text" : "password"}
                      required
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full rounded-xl border border-stone-800 bg-[#11100f] px-4 py-3 text-sm text-[#f3f2ee] placeholder-stone-500 outline-none transition focus:border-emerald-500/60"
                    />
                  </div>

                  {/* Simple Anti-Bot Verification */}
                  <div className="rounded-xl border border-stone-800/80 bg-[#121110] p-3">
                    <div className="flex items-center justify-between gap-3">
                      <label className="text-xs font-medium text-stone-300">
                        {lang === "ka" ? "დაცვის კოდი:" : "Security check:"}{" "}
                        <span className="font-bold text-emerald-400">
                          {captchaNums[0]} + {captchaNums[1]} = ?
                        </span>
                      </label>
                      <input
                        type="number"
                        required
                        value={captchaInput}
                        onChange={(e) => setCaptchaInput(e.target.value)}
                        placeholder="?"
                        className="w-20 rounded-lg border border-stone-700 bg-[#181715] px-3 py-1.5 text-center text-sm text-[#f3f2ee] outline-none focus:border-emerald-500"
                      />
                    </div>
                  </div>
                </>
              )}

              <button
                type="submit"
                disabled={loading || lockSeconds > 0}
                className="mt-2 w-full rounded-xl bg-[#f3f2ee] py-3.5 text-sm font-semibold text-[#121110] transition hover:bg-white disabled:opacity-60"
              >
                {lockSeconds > 0
                  ? lang === "ka"
                    ? `დაბლოკილია (${lockSeconds}წმ)`
                    : `Locked (${lockSeconds}s)`
                  : loading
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