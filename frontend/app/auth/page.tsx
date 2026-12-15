"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "https://citizen-issue-tracker.onrender.com";

export default function AuthPage() {
  const router = useRouter();
  const [mode, setMode] = useState<"register" | "login">("register");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const savedToken = localStorage.getItem("token");
    const savedUser = localStorage.getItem("user");
    if (savedToken && savedUser) {
      router.replace("/");
    }
  }, [router]);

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
        setError(data.message || "დაფიქსირდა შეცდომა");
        setLoading(false);
        return;
      }

      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));
      router.push("/");
    } catch {
      setError("სერვერთან დაკავშირება ვერ მოხერხდა");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 min-h-screen overflow-y-auto bg-slate-950 text-white selection:bg-blue-500 selection:text-white">
      {/* Decorative Mesh / Glowing Orbs */}
      <div className="pointer-events-none absolute -left-40 -top-40 h-[500px] w-[500px] rounded-full bg-blue-600/30 blur-[120px]" />
      <div className="pointer-events-none absolute right-0 top-1/4 h-[450px] w-[450px] rounded-full bg-indigo-600/25 blur-[120px]" />
      <div className="pointer-events-none absolute -bottom-40 left-1/3 h-[450px] w-[450px] rounded-full bg-cyan-500/20 blur-[120px]" />

      {/* Subtle Grid Overlay */}
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.04]"
        style={{
          backgroundImage:
            "linear-gradient(to right, #ffffff 1px, transparent 1px), linear-gradient(to bottom, #ffffff 1px, transparent 1px)",
          backgroundSize: "48px 48px",
        }}
      />

      {/* Top Mini Navbar */}
      <nav className="relative z-10 mx-auto flex max-w-6xl items-center justify-between px-6 py-6">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-500 via-indigo-500 to-cyan-400 text-lg font-extrabold text-white shadow-lg shadow-blue-500/30">
            თბ
          </div>
          <div>
            <span className="text-base font-bold tracking-tight text-white">
              Tbilisi Citizen Hub
            </span>
            <p className="text-xs text-slate-400">მოქალაქეთა ციფრული პორტალი</p>
          </div>
        </div>

        <span className="hidden rounded-full border border-emerald-400/30 bg-emerald-500/10 px-3.5 py-1.5 text-xs font-medium text-emerald-300 sm:inline-flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
          სისტემა აქტიურია • 24/7
        </span>
      </nav>

      {/* Main Split Content */}
      <div className="relative z-10 mx-auto grid max-w-6xl items-center gap-12 px-6 pb-16 pt-4 lg:grid-cols-12">
        {/* Left Visual & Storytelling Section (7 cols) */}
        <div className="space-y-8 lg:col-span-7">
          <div className="inline-flex items-center gap-2 rounded-full border border-blue-400/25 bg-blue-500/10 px-4 py-1.5 text-xs font-semibold text-blue-300">
            ✨ ერთად შევცვალოთ ქალაქის გარემო უკეთესობისკენ
          </div>

          <h1 className="text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl">
            დააფიქსირე პრობლემა,{" "}
            <span className="bg-gradient-to-r from-blue-400 via-cyan-300 to-indigo-400 bg-clip-text text-transparent">
              აკონტროლე შედეგი
            </span>{" "}
            რეალურ დროში.
          </h1>

          <p className="max-w-xl text-base leading-relaxed text-slate-300">
            შემოუერთდი თბილისის მოქალაქეთა პლატფორმას. გაიარე სწრაფი რეგისტრაცია,
            მონიშნე ინფრასტრუქტურული ხარვეზები უბნების მიხედვით, მიეცი ხმა
            პრიორიტეტულ საკითხებს და მიიღე განახლებები შესრულების სტატუსზე.
          </p>

          {/* Feature Cards Grid */}
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur-md transition hover:border-blue-400/40 hover:bg-white/10">
              <div className="mb-2 flex h-9 w-9 items-center justify-center rounded-xl bg-blue-500/20 text-lg">
                📍
              </div>
              <h3 className="text-sm font-bold text-white">11+ უბანი</h3>
              <p className="mt-1 text-xs text-slate-400">
                ზუსტი ფილტრაცია თბილისის ყველა რაიონის მიხედვით
              </p>
            </div>

            <div className="rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur-md transition hover:border-cyan-400/40 hover:bg-white/10">
              <div className="mb-2 flex h-9 w-9 items-center justify-center rounded-xl bg-cyan-500/20 text-lg">
                ▲
              </div>
              <h3 className="text-sm font-bold text-white">ხმის მიცემა</h3>
              <p className="mt-1 text-xs text-slate-400">
                მხარი დაუჭირე მნიშვნელოვან განცხადებებს ერთი კლიკით
              </p>
            </div>

            <div className="rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur-md transition hover:border-indigo-400/40 hover:bg-white/10">
              <div className="mb-2 flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-500/20 text-lg">
                ⚡
              </div>
              <h3 className="text-sm font-bold text-white">ლაივ სტატუსი</h3>
              <p className="mt-1 text-xs text-slate-400">
                თვალი ადევნე განხილვისა და მოგვარების პროცესს
              </p>
            </div>
          </div>

          {/* Bottom Trust / Live Preview Strip */}
          <div className="flex flex-wrap items-center gap-6 border-t border-white/10 pt-6 text-xs text-slate-400">
            <div className="flex items-center gap-2">
              <span className="text-base font-bold text-white">100%</span>
              <span>დაცული JWT ავტორიზაცია</span>
            </div>
            <div className="h-4 w-px bg-white/15" />
            <div className="flex items-center gap-2">
              <span className="text-base font-bold text-cyan-400">30 წმ</span>
              <span>რეგისტრაციის დრო</span>
            </div>
            <div className="h-4 w-px bg-white/15" />
            <div className="flex items-center gap-2">
              <span className="text-base font-bold text-emerald-400">უფასო</span>
              <span>ყველა მოქალაქისთვის</span>
            </div>
          </div>
        </div>

        {/* Right Registration / Login Card (5 cols) */}
        <div className="lg:col-span-5">
          <div className="relative overflow-hidden rounded-3xl border border-white/15 bg-white p-8 text-slate-900 shadow-2xl shadow-blue-950/50">
            <div className="absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-blue-600 via-cyan-500 to-indigo-600" />

            <div className="mb-6">
              <h2 className="text-2xl font-extrabold tracking-tight text-slate-900">
                {mode === "register" ? "რეგისტრაცია" : "ავტორიზაცია"}
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                {mode === "register"
                  ? "შეავსე მონაცემები პორტალზე შესასვლელად"
                  : "შეიყვანე შენი ელ-ფოსტა და პაროლი"}
              </p>
            </div>

            {/* Mode Switcher */}
            <div className="mb-6 grid grid-cols-2 rounded-2xl bg-slate-100 p-1.5">
              <button
                type="button"
                onClick={() => {
                  setMode("register");
                  setError("");
                }}
                className={`rounded-xl py-2.5 text-sm font-bold transition ${
                  mode === "register"
                    ? "bg-white text-blue-600 shadow-sm"
                    : "text-slate-500 hover:text-slate-800"
                }`}
              >
                ახალი ანგარიში
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode("login");
                  setError("");
                }}
                className={`rounded-xl py-2.5 text-sm font-bold transition ${
                  mode === "login"
                    ? "bg-white text-blue-600 shadow-sm"
                    : "text-slate-500 hover:text-slate-800"
                }`}
              >
                შესვლა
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
                  <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-600">
                    სახელი და გვარი
                  </label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="მაგ: ნიკოლოზ ჩიმჩიური"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-blue-600 focus:bg-white focus:ring-4 focus:ring-blue-600/10"
                  />
                </div>
              )}

              <div>
                <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-600">
                  ელ-ფოსტა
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
                <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-600">
                  პაროლი
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="მინიმუმ 6 სიმბოლო"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 pr-16 text-sm text-slate-900 outline-none transition focus:border-blue-600 focus:bg-white focus:ring-4 focus:ring-blue-600/10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg px-2 py-1 text-xs font-semibold text-slate-500 hover:bg-slate-200/70 hover:text-slate-800"
                  >
                    {showPassword ? "დამალვა" : "ჩვენება"}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="mt-2 w-full rounded-xl bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-700 py-3.5 text-sm font-bold text-white shadow-lg shadow-blue-600/30 transition hover:brightness-110 disabled:opacity-60"
              >
                {loading
                  ? "იტვირთება..."
                  : mode === "register"
                  ? "რეგისტრაცია და პორტალზე შესვლა →"
                  : "შესვლა პორტალზე →"}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}