"use client";

import React, { useEffect, useState } from "react";
import { PhoneCall } from "lucide-react";
import BreadcrumbBar from "../../components/BreadcrumbBar";
import { Lang, getSavedLang } from "../../lib/i18n";

const HOTLINES = [
  { nameKa: "გადაუდებელი დახმარება", nameEn: "Emergency (112)", number: "112" },
  { nameKa: "თბილისის მერიის ცხელი ხაზი", nameEn: "Tbilisi City Hall", number: "2 72 22 22" },
  { nameKa: "თბილსერვის ჯგუფი (დასუფთავება)", nameEn: "Tbilservice Group", number: "2 61 90 50" },
  { nameKa: "ჯორჯიან უოთერ ენდ ფაუერი (GWP)", nameEn: "GWP Water Supply", number: "2 93 11 11" },
  { nameKa: "თელასი (ელექტრომომარაგება)", nameEn: "Telasi Electricity", number: "2 77 99 99" },
  { nameKa: "თბილისი ენერჯი (გაზი)", nameEn: "Tbilisi Energy (Gas)", number: "2 40 40 04" },
];

export default function ServicesPage() {
  const [lang, setLang] = useState<Lang>("ka");

  useEffect(() => {
    setLang(getSavedLang());
  }, []);

  return (
    <div className="min-h-screen w-full bg-[#070707] px-4 py-8 text-[#f3f2ee] sm:px-6 lg:px-10">
      <div className="w-full space-y-6">
        <BreadcrumbBar
          items={[{ label: lang === "ka" ? "სერვისები" : "City Services" }]}
        />
        <h1 className="text-2xl font-bold text-white">
          {lang === "ka"
            ? "თბილისის ცხელი ხაზები და სერვისები"
            : "Tbilisi Hotlines & Municipal Services"}
        </h1>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {HOTLINES.map((h) => (
            <a
              key={h.number}
              href={`tel:${h.number.replace(/\s+/g, "")}`}
              className="flex items-center justify-between rounded-2xl border border-white/10 bg-black/45 p-5 backdrop-blur-md transition hover:border-emerald-400/40"
            >
              <div>
                <p className="text-sm font-bold text-white">
                  {lang === "ka" ? h.nameKa : h.nameEn}
                </p>
                <p className="mt-1 text-xs font-mono text-emerald-400">
                  {h.number}
                </p>
              </div>
              <PhoneCall className="h-5 w-5 text-emerald-400" />
            </a>
          ))}
        </div>
      </div>
    </div>
  );
}