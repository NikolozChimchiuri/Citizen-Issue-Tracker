"use client";
import React, { useState } from "react";

export default function BeforeAfterSlider({
  beforeImg,
  afterImg,
}: {
  beforeImg: string;
  afterImg: string;
}) {
  const [pos, setPos] = useState(50);
  return (
    <div className="relative h-56 w-full overflow-hidden rounded-xl border border-stone-800">
      <img
        src={afterImg}
        alt="After"
        className="absolute inset-0 h-full w-full object-cover"
      />
      <div
        className="absolute inset-0 overflow-hidden"
        style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}
      >
        <img
          src={beforeImg}
          alt="Before"
          className="h-full w-full object-cover"
        />
      </div>
      <input
        type="range"
        min={0}
        max={100}
        value={pos}
        onChange={(e) => setPos(Number(e.target.value))}
        className="absolute inset-0 h-full w-full cursor-ew-resize opacity-0"
      />
      <div
        className="pointer-events-none absolute bottom-0 top-0 w-0.5 bg-emerald-400"
        style={{ left: `${pos}%` }}
      />
      <span className="absolute left-2 top-2 rounded bg-black/70 px-2 py-0.5 text-[10px] font-bold">
        BEFORE
      </span>
      <span className="absolute right-2 top-2 rounded bg-emerald-600/80 px-2 py-0.5 text-[10px] font-bold">
        AFTER
      </span>
    </div>
  );
}