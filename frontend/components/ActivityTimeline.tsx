"use client";

import React from "react";
import { Lang } from "../lib/i18n";

export interface TimelineEvent {
  id: string;
  titleKa: string;
  titleEn: string;
  actor: string;
  timestamp: string;
  type: "created" | "progress" | "resolved" | "comment" | "priority";
}

interface ActivityTimelineProps {
  lang: Lang;
  events: TimelineEvent[];
}

export default function ActivityTimeline({ lang, events }: ActivityTimelineProps) {
  const dotColor = (type: TimelineEvent["type"]) => {
    switch (type) {
      case "resolved":
        return "bg-emerald-400 shadow-[0_0_10px_rgba(52,211,153,0.7)]";
      case "progress":
        return "bg-amber-400 shadow-[0_0_10px_rgba(251,191,36,0.6)]";
      case "priority":
        return "bg-rose-400 shadow-[0_0_10px_rgba(251,113,133,0.6)]";
      case "comment":
        return "bg-sky-400";
      default:
        return "bg-stone-300";
    }
  };

  return (
    <div className="rounded-2xl border border-white/10 bg-[#141311]/90 p-4 sm:p-5">
      <h3 className="mb-4 text-sm font-bold text-white">
        {lang === "ka" ? "აქტივობის ისტორია" : "Activity Timeline"}
      </h3>

      {events.length === 0 ? (
        <p className="py-3 text-xs text-stone-500">
          {lang === "ka" ? "ისტორია ცარიელია" : "No activity recorded yet"}
        </p>
      ) : (
        <ol className="relative space-y-4 border-l border-white/10 pl-5">
          {events.map((event) => (
            <li key={event.id} className="relative">
              <span
                className={`absolute -left-[25px] top-1.5 h-2.5 w-2.5 rounded-full ${dotColor(event.type)}`}
              />
              <p className="text-xs font-semibold text-stone-100">
                {lang === "ka" ? event.titleKa : event.titleEn}
              </p>
              <div className="mt-0.5 flex items-center gap-2 text-[11px] text-stone-500">
                <span className="text-stone-400">{event.actor}</span>
                <span>•</span>
                <span>{event.timestamp}</span>
              </div>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}