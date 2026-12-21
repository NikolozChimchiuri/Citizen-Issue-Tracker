"use client";

import React from "react";
import {
  ExternalLink,
  Building2,
  Bus,
  Droplets,
  Zap,
  Leaf,
  Globe,
  PhoneCall,
} from "lucide-react";
import { Lang } from "../lib/i18n";

interface Partner {
  id: string;
  nameKa: string;
  nameEn: string;
  descKa: string;
  descEn: string;
  url: string;
  tagKa: string;
  tagEn: string;
  icon: React.ElementType;
  accent: string;
}

const PARTNERS: Partner[] = [
  {
    id: "tbilisi-gov",
    nameKa: "თბილისის მერია",
    nameEn: "Tbilisi City Hall",
    descKa: "ოფიციალური სიახლეები, ინფრასტრუქტურული პროექტები და მუნიციპალური სერვისები.",
    descEn: "Official news, infrastructure projects, and municipal services.",
    url: "https://tbilisi.gov.ge",
    tagKa: "მუნიციპალიტეტი",
    tagEn: "Municipality",
    icon: Building2,
    accent: "text-emerald-400 bg-emerald-500/10 border-emerald-500/20",
  },
  {
    id: "ttc",
    nameKa: "თბილისის სატრანსპორტო კომპანია",
    nameEn: "Tbilisi Transport Company",
    descKa: "ავტობუსების, მეტროს განრიგი, ცვლილებები და სატრანსპორტო შეზღუდვები.",
    descEn: "Bus and metro schedules, route updates, and service notices.",
    url: "https://ttc.com.ge",
    tagKa: "ტრანსპორტი",
    tagEn: "Transport",
    icon: Bus,
    accent: "text-sky-400 bg-sky-500/10 border-sky-500/20",
  },
  {
    id: "gwp",
    nameKa: "GWP — წყალმომარაგება",
    nameEn: "GWP Water Supply",
    descKa: "წყლის შეწყვეტის გეგმიური და ავარიული განრიგი უბნების მიხედვით.",
    descEn: "Planned and emergency water outage updates by district.",
    url: "https://gwp.ge",
    tagKa: "კომუნალური",
    tagEn: "Utilities",
    icon: Droplets,
    accent: "text-cyan-400 bg-cyan-500/10 border-cyan-500/20",
  },
  {
    id: "telasi",
    nameKa: "თელასი",
    nameEn: "Telasi Electricity",
    descKa: "ელექტროენერგიის მიწოდების შეზღუდვები და აღდგენის ვადები.",
    descEn: "Electricity outage notifications and restoration schedules.",
    url: "https://telasi.ge",
    tagKa: "ენერგეტიკა",
    tagEn: "Energy",
    icon: Zap,
    accent: "text-amber-400 bg-amber-500/10 border-amber-500/20",
  },
  {
    id: "air-gov",
    nameKa: "ჰაერის ხარისხის პორტალი",
    nameEn: "Air Quality Portal",
    descKa: "თბილისში ჰაერის დაბინძურების მონიტორინგი რეალურ დროში.",
    descEn: "Real-time air pollution monitoring across Tbilisi stations.",
    url: "https://air.gov.ge",
    tagKa: "ეკოლოგია",
    tagEn: "Ecology",
    icon: Leaf,
    accent: "text-green-400 bg-green-500/10 border-green-500/20",
  },
  {
    id: "my-gov",
    nameKa: "My.gov.ge — ელ. სერვისები",
    nameEn: "My.gov.ge Portal",
    descKa: "სახელმწიფო სერვისების ერთიანი პორტალი და ონლაინ განცხადებები.",
    descEn: "Unified portal for public services and official applications.",
    url: "https://my.gov.ge",
    tagKa: "სახელმწიფო",
    tagEn: "Public Services",
    icon: Globe,
    accent: "text-violet-400 bg-violet-500/10 border-violet-500/20",
  },
];

export default function PartnerLinks({ lang }: { lang: Lang }) {
  return (
    <section className="space-y-4 border-t border-white/[0.07] pt-8">
      <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
        <div>
          <h2 className="text-sm font-semibold text-white sm:text-base">
            {lang === "ka"
              ? "პარტნიორები და ოფიციალური რესურსები"
              : "Partners & Official Resources"}
          </h2>
          <p className="mt-1 text-xs text-zinc-400">
            {lang === "ka"
              ? "გადაამოწმეთ ქალაქში მიმდინარე სიტუაცია პირდაპირ პარტნიორ პლატფორმებზე."
              : "Verify live city updates directly on official partner platforms."}
          </p>
        </div>

        <a
          href="mailto:collab@tbilisi360.ge?subject=Partnership%20Inquiry"
          className="inline-flex w-fit items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-3.5 py-1.5 text-xs font-medium text-zinc-300 transition hover:border-emerald-400/30 hover:bg-emerald-500/10 hover:text-emerald-300"
        >
          <PhoneCall className="h-3.5 w-3.5" />
          {lang === "ka" ? "კოლაბორაციის შემოთავაზება" : "Become a Partner"}
        </a>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {PARTNERS.map((p) => {
          const Icon = p.icon;
          return (
            <a
              key={p.id}
              href={p.url}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex flex-col justify-between gap-4 rounded-2xl border border-white/[0.08] bg-white/[0.03] p-4 backdrop-blur-xl transition-all duration-300 hover:-translate-y-1 hover:border-white/20 hover:bg-white/[0.06]"
            >
              <div className="flex items-start justify-between gap-3">
                <div className={`rounded-xl border p-2.5 ${p.accent}`}>
                  <Icon className="h-4 w-4" />
                </div>
                <span className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-0.5 text-[10px] font-medium text-zinc-400">
                  {lang === "ka" ? p.tagKa : p.tagEn}
                </span>
              </div>

              <div>
                <h3 className="flex items-center gap-1.5 text-sm font-semibold text-white group-hover:text-emerald-300">
                  {lang === "ka" ? p.nameKa : p.nameEn}
                  <ExternalLink className="h-3.5 w-3.5 text-zinc-500 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-emerald-300" />
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-zinc-400">
                  {lang === "ka" ? p.descKa : p.descEn}
                </p>
              </div>
            </a>
          );
        })}
      </div>
    </section>
  );
}