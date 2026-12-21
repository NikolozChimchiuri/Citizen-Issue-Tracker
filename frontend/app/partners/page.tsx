"use client";

import React, { useEffect, useState } from "react";
import { Megaphone, CheckCircle2 } from "lucide-react";
import BreadcrumbBar from "../../components/BreadcrumbBar";
import { Lang, getSavedLang } from "../../lib/i18n";

const PLANS = [
  {
    nameKa: "უბნის სპონსორი",
    nameEn: "District Sponsor",
    price: "150₾ / თვე",
    perksKa: ["ბანერი 1 არჩეულ უბანში", "ბრენდის ლოგო და ბმული", "თვიური სტატისტიკა"],
    perksEn: ["Placement in 1 district", "Logo & direct link", "Monthly views report"],
  },
  {
    nameKa: "ქალაქის პარტნიორი",
    nameEn: "City Partner",
    price: "450₾ / თვე",
    perksKa: ["გამოჩენა ყველა უბანში", "Explore და Home გვერდებზე", "პრიორიტეტული მხარდაჭერა"],
    perksEn: ["All districts placement", "Home & Explore visibility", "Priority support"],
  },
];

export default function PartnersPage() {
  const [lang, setLang] = useState<Lang>("ka");

  useEffect(() => {
    setLang(getSavedLang());
  }, []);

  return (
    <div className="min-h-screen w-full bg-[#070707] px-4 py-8 text-[#f3f2ee] sm:px-6 lg:px-10">
      <div className="w-full space-y-6">
        <BreadcrumbBar
          items={[{ label: lang === "ka" ? "პარტნიორობა" : "Partners" }]}
        />
        <div className="rounded-3xl border border-amber-400/20 bg-gradient-to-r from-amber-500/10 to-black/50 p-6">
          <div className="inline-flex items-center gap-2 text-xs font-bold text-amber-300">
            <Megaphone className="h-4 w-4" />
            {lang === "ka" ? "ბიზნესისთვის" : "For Businesses"}
          </div>
          <h1 className="mt-2 text-2xl font-bold text-white">
            {lang === "ka"
              ? "განათავსე შენი ბრენდი Tbilisi 360-ზე"
              : "Sponsor Tbilisi 360"}
          </h1>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {PLANS.map((plan) => (
            <div
              key={plan.nameEn}
              className="rounded-2xl border border-white/10 bg-black/45 p-6 backdrop-blur-md"
            >
              <h2 className="text-lg font-bold text-white">
                {lang === "ka" ? plan.nameKa : plan.nameEn}
              </h2>
              <p className="mt-2 text-2xl font-bold text-amber-300">
                {plan.price}
              </p>
              <ul className="mt-4 space-y-2 text-xs text-zinc-300">
                {(lang === "ka" ? plan.perksKa : plan.perksEn).map((p) => (
                  <li key={p} className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                    {p}
                  </li>
                ))}
              </ul>
              <a
                href="mailto:contact@tbilisi360.ge?subject=Partnership"
                className="mt-6 inline-flex w-full items-center justify-center rounded-xl bg-white py-2.5 text-xs font-semibold text-black hover:bg-zinc-200"
              >
                {lang === "ka" ? "დაგვიკავშირდი" : "Get Started"}
              </a>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}