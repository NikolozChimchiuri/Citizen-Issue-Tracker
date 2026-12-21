"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Compass, MapPin, Layers, ArrowRight } from "lucide-react";
import BreadcrumbBar from "../../components/BreadcrumbBar";
import { APP_ROUTES, DISTRICT_SLUGS, CATEGORY_SLUGS } from "../../lib/routes";
import { Lang, getSavedLang } from "../../lib/i18n";

export default function ExplorePage() {
  const [lang, setLang] = useState<Lang>("ka");

  useEffect(() => {
    setLang(getSavedLang());
  }, []);

  return (
    <div className="min-h-screen w-full bg-[#070707] px-4 py-8 text-[#f3f2ee] sm:px-6 lg:px-10">
      <div className="w-full space-y-8">
        <BreadcrumbBar
          items={[{ label: lang === "ka" ? "კატალოგი" : "Explore" }]}
        />

        <div className="rounded-3xl border border-white/10 bg-black/50 p-6 backdrop-blur-xl sm:p-8">
          <div className="inline-flex items-center gap-2 rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-semibold text-emerald-300">
            <Compass className="h-3.5 w-3.5" />
            {lang === "ka" ? "ყველა სექცია ერთ სივრცეში" : "All Sections"}
          </div>
          <h1 className="mt-3 text-2xl font-bold text-white sm:text-3xl">
            {lang === "ka" ? "აღმოაჩინე Tbilisi 360" : "Explore Tbilisi 360"}
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-zinc-400">
            {lang === "ka"
              ? "გადადი უბნების, კატეგორიების, სასწრაფო სერვისების და ლიდერბორდის ცალკეულ გვერდებზე."
              : "Jump directly to dedicated district pages, category hubs, city services, and rankings."}
          </p>
        </div>

        {/* All App Routes */}
        <section className="space-y-3">
          <h2 className="text-sm font-bold uppercase tracking-wider text-zinc-300">
            {lang === "ka" ? "პლატფორმის გვერდები" : "Platform Pages"}
          </h2>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {APP_ROUTES.map((route) => (
              <Link
                key={route.path}
                href={route.path}
                className="group rounded-2xl border border-white/10 bg-black/45 p-5 backdrop-blur-md transition hover:border-emerald-400/40 hover:bg-white/[0.06]"
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold text-white group-hover:text-emerald-300">
                    {lang === "ka" ? route.ka : route.en}
                  </span>
                  <ArrowRight className="h-4 w-4 text-zinc-500 transition group-hover:translate-x-0.5 group-hover:text-emerald-300" />
                </div>
                <p className="mt-1.5 text-xs text-zinc-400">
                  {lang === "ka" ? route.descriptionKa : route.descriptionEn}
                </p>
                <p className="mt-3 text-[11px] font-mono text-emerald-400/80">
                  {route.path}
                </p>
              </Link>
            ))}
          </div>
        </section>

        {/* Districts */}
        <section className="space-y-3">
          <h2 className="flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-zinc-300">
            <MapPin className="h-4 w-4 text-emerald-400" />
            {lang === "ka" ? "უბნები (დინამიური ფეიჯები)" : "Districts"}
          </h2>
          <div className="flex flex-wrap gap-2">
            {Object.entries(DISTRICT_SLUGS).map(([slug, kaName]) => (
              <Link
                key={slug}
                href={`/districts/${slug}`}
                className="rounded-xl border border-white/10 bg-white/[0.04] px-4 py-2 text-xs font-medium text-zinc-200 transition hover:border-emerald-400/40 hover:bg-emerald-500/10 hover:text-emerald-300"
              >
                {kaName}
              </Link>
            ))}
          </div>
        </section>

        {/* Categories */}
        <section className="space-y-3">
          <h2 className="flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-zinc-300">
            <Layers className="h-4 w-4 text-cyan-400" />
            {lang === "ka" ? "კატეგორიები" : "Categories"}
          </h2>
          <div className="flex flex-wrap gap-2">
            {Object.entries(CATEGORY_SLUGS).map(([slug, kaName]) => (
              <Link
                key={slug}
                href={`/categories/${slug}`}
                className="rounded-xl border border-white/10 bg-white/[0.04] px-4 py-2 text-xs font-medium text-zinc-200 transition hover:border-cyan-400/40 hover:bg-cyan-500/10 hover:text-cyan-300"
              >
                {kaName}
              </Link>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}