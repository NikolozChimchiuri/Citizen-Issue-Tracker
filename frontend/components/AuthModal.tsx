"use client";

import React, { useState } from "react";

export interface UserData {
  id: number;
  fullName: string;
  email: string;
  role: string;
}

interface AuthScreenProps {
  onSuccess: (token: string, user: UserData) => void;
}

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "https://citizen-issue-tracker.onrender.com";

export default function AuthModal({ onSuccess }: AuthScreenProps) {
  const [mode, setMode] = useState<"register" | "login">("register");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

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
      onSuccess(data.token, data.user);
    } catch {
      setError("სერვერთან დაკავშირება ვერ მოხერხდა");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex min-h-screen items-center justify-center overflow-y-auto bg-slate-950 px-4 py-12">
      {/* Background Glow Effects */}
      <div className="pointer-events-none absolute -left-32 -top-32 h-96 w-96 rounded-full bg-blue-600/25 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-32 -right-32 h-96 w-96 rounded-full bg-indigo-600/25 blur-3xl" />

      <div className="relative z-10 grid w-full max-w-4xl overflow-hidden rounded-3xl border border-white/10 bg-white shadow-2xl md:grid-cols-5">
        {/* Left Branding Panel */}
        <div className="flex flex-col justify-between bg-gradient-to-br from-blue-600 via-indigo-600 to-slate-900 p-8 text-white md:col-span-2 md:p-10">
          <div>
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/15 text-xl font-bold backdrop-blur-md">
              თბ
            </div>
            <h1 className="mt-6 text-2xl font-bold leading-snug tracking-tight">
              თბილისის მოქალაქეთა პორტალი
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-blue-100/90">
              შემოუერთდი ქალაქის განვითარებას — დააფიქსირე ინფრასტრუქტურული
              პრობლემები, მიეცი ხმა და აკონტროლე შედეგები რეალურ დროში.
            </p>
          </div>

          <div className="mt-8 space-y-3 border-t border-white/15 pt-6 text-xs text-blue-100">
            <div className="flex items-center gap-2">
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-white/20">
                ✓
              </span>
              <span>სწრაფი რეგისტრაცია 30 წამში</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-white/20">
                ✓
              </span>
              <span>უბნების მიხედვით მონიტორინგი</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-white/20">
                ✓
              </span>
              <span>პირდაპირი უკუკავშირი სტატუსებზე</span>
            </div>
          </div>
        </div>

        {/* Right Form Panel */}
        <div className="p-8 md:col-span-3 md:p-10">
          <div className="mb-6">
            <h2 className="text-2xl font-bold text-slate-900">
              {mode === "register" ? "შექმენი ანგარიში" : "სისტემაში შესვლა"}
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              {mode === "register"
                ? "გაიარე რეგისტრაცია პორტალზე გადასასვლელად"
                : "შეიყვანე შენი ელ-ფოსტა და პაროლი"}
            </p>
          </div>

          {/* Toggle Tabs */}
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
              რეგისტრაცია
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
              შესვლა
            </button>
          </div>

          {error && (
            <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-600">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === "register" && (
              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600">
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
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600">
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
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600">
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
                  className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg px-2 py-1 text-xs font-medium text-slate-500 hover:bg-slate-200/70 hover:text-slate-800"
                >
                  {showPassword ? "დამალვა" : "ჩვენება"}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="mt-2 w-full rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 py-3.5 text-sm font-semibold text-white shadow-lg shadow-blue-600/25 transition hover:from-blue-700 hover:to-indigo-700 disabled:opacity-60"
            >
              {loading
                ? "იტვირთება..."
                : mode === "register"
                ? "რეგისტრაცია და პორტალზე გადასვლა →"
                : "შესვლა და პორტალზე გადასვლა →"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}