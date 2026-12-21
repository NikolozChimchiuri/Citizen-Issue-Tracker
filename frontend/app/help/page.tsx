"use client";

import React, { useEffect, useState } from "react";
import BreadcrumbBar from "../../components/BreadcrumbBar";
import { Lang, getSavedLang } from "../../lib/i18n";

const FAQS = [
  {
    qKa: "როგორ დავამატო ახალი პრობლემა?",
    aKa: "დააჭირე + Report ღილაკს ჰედერში, აირჩიე უბანი, კატეგორია და გამოაქვეყნე.",
    qEn: "How do I submit a new report?",
    aEn: "Click the + Report button in the header, choose district and category, and publish.",
  },
  {
    qKa: "შემიძლია ანონიმურად გამოქვეყნება?",
    aKa: "დიახ, შექმნის ფორმაში ან Settings → Privacy-ში ჩართე ანონიმური რეჟიმი.",
    qEn: "Can I post anonymously?",
    aEn: "Yes, enable anonymous posting inside the report form or under Settings → Privacy.",
  },
];

export default function HelpPage() {
  const [lang, setLang] = useState<Lang>("ka");
  useEffect(() => {
    setLang(getSavedLang());
  }, []);

  return (
    <div className="min-h-screen w-full bg-[#070707] px-4 py-8 text-[#f3f2ee] sm:px-6 lg:px-10">
      <div className="w-full space-y-6">
        <BreadcrumbBar items={[{ label: lang === "ka" ? "დახმარება" : "Help" }]} />
        <h1 className="text-2xl font-bold text-white">
          {lang === "ka" ? "ხშირად დასმული კითხვები" : "Help Center & FAQ"}
        </h1>
        <div className="space-y-3">
          {FAQS.map((f, i) => (
            <div
              key={i}
              className="rounded-2xl border border-white/10 bg-black/45 p-5"
            >
              <h3 className="text-sm font-bold text-white">
                {lang === "ka" ? f.qKa : f.qEn}
              </h3>
              <p className="mt-1.5 text-xs text-zinc-400">
                {lang === "ka" ? f.aKa : f.aEn}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}