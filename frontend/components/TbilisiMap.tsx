"use client";

import React, { useState } from "react";
import { Lang, DISTRICT_LABELS } from "../lib/i18n";

interface IssueSummary {
  id: number;
  title: string;
  district: string;
  status: string;
}

interface TbilisiMapProps {
  lang: Lang;
  issues: IssueSummary[];
  onSelectDistrict: (district: string) => void;
}

const DISTRICT_COORDS: Record<string, { lat: number; lon: number; bbox: string }> = {
  "ყველა უბანი": { lat: 41.7151, lon: 44.8271, bbox: "44.70,41.64,44.93,41.79" },
  "ვაკე": { lat: 41.709, lon: 44.763, bbox: "44.72,41.69,44.79,41.73" },
  "საბურთალო": { lat: 41.725, lon: 44.752, bbox: "44.71,41.71,44.79,41.75" },
  "დიდი დიღომი": { lat: 41.787, lon: 44.749, bbox: "44.71,41.76,44.78,41.81" },
  "გლდანი": { lat: 41.791, lon: 44.819, bbox: "44.78,41.77,44.86,41.82" },
  "ნაძალადევი": { lat: 41.749, lon: 44.805, bbox: "44.77,41.73,44.84,41.78" },
  "ისანი": { lat: 41.690, lon: 44.845, bbox: "44.81,41.67,44.88,41.71" },
  "სამგორი": { lat: 41.685, lon: 44.890, bbox: "44.84,41.66,44.94,41.72" },
  "მთაწმინდა": { lat: 41.694, lon: 44.791, bbox: "44.76,41.68,44.82,41.71" },
  "კრწანისი": { lat: 41.677, lon: 44.815, bbox: "44.79,41.65,44.85,41.69" },
  "ჩუღურეთი": { lat: 41.710, lon: 44.800, bbox: "44.78,41.69,44.83,41.73" },
  "დიდუბე": { lat: 41.742, lon: 44.777, bbox: "44.75,41.72,44.81,41.76" },
};

export default function TbilisiMap({
  lang,
  issues,
  onSelectDistrict,
}: TbilisiMapProps) {
  const [focused, setFocused] = useState("ყველა უბანი");
  const current = DISTRICT_COORDS[focused] || DISTRICT_COORDS["ყველა უბანი"];

  const mapUrl = `https://www.openstreetmap.org/export/embed.html?bbox=${encodeURIComponent(
    current.bbox
  )}&layer=mapnik&marker=${current.lat},${current.lon}`;

  const getDistrictName = (d: string) => DISTRICT_LABELS[d]?.[lang] || d;

  return (
    <div className="space-y-4">
      {/* District Quick-Jump Bar */}
      <div className="rounded-2xl border border-stone-800/90 bg-[#171614]/90 p-4">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-sm font-bold text-[#f7f6f2]">
            {lang === "ka" ? "თბილისის ინტერაქტიული რუკა" : "Interactive Tbilisi Map"}
          </h2>
          <button
            type="button"
            onClick={() => {
              onSelectDistrict(focused);
            }}
            className="rounded-lg bg-emerald-500/15 px-3 py-1.5 text-xs font-semibold text-emerald-300 transition hover:bg-emerald-500/25"
          >
            {lang === "ka"
              ? `ამ უბნის რეპორტები (${
                  focused === "ყველა უბანი"
                    ? issues.length
                    : issues.filter((i) => i.district === focused).length
                })`
              : `View District Reports (${
                  focused === "ყველა უბანი"
                    ? issues.length
                    : issues.filter((i) => i.district === focused).length
                })`}
          </button>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {Object.keys(DISTRICT_COORDS).map((d) => {
            const count =
              d === "ყველა უბანი"
                ? issues.length
                : issues.filter((i) => i.district === d).length;
            return (
              <button
                key={d}
                type="button"
                onClick={() => setFocused(d)}
                className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
                  focused === d
                    ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-200"
                    : "border-stone-800 bg-[#11100f] text-stone-400 hover:text-stone-200"
                }`}
              >
                {getDistrictName(d)} <span className="ml-1 opacity-60">{count}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Embedded Map Container */}
      <div className="overflow-hidden rounded-2xl border border-stone-800/90 bg-[#11100f] shadow-2xl">
        <iframe
          key={focused}
          title="Tbilisi Map"
          src={mapUrl}
          className="h-[520px] w-full border-0 invert-[0.9] hue-rotate-180 contrast-[0.95]"
          loading="lazy"
        />
      </div>
    </div>
  );
}