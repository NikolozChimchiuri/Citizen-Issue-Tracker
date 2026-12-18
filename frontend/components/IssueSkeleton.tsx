"use client";
import React from "react";

export default function IssueSkeleton() {
  return (
    <div className="space-y-4">
      {[1, 2, 3].map((i) => (
        <div
          key={i}
          className="animate-pulse rounded-2xl border border-stone-800/80 bg-[#171614] p-6"
        >
          <div className="mb-3 flex gap-2">
            <div className="h-5 w-16 rounded-md bg-stone-800" />
            <div className="h-5 w-20 rounded-md bg-stone-800" />
            <div className="h-5 w-24 rounded-md bg-stone-800" />
          </div>
          <div className="mb-2 h-5 w-2/3 rounded bg-stone-800" />
          <div className="h-4 w-full rounded bg-stone-800/60" />
        </div>
      ))}
    </div>
  );
}