"use client";

import React from "react";
import Link from "next/link";

interface BrandLogoProps {
  showText?: boolean;
  size?: number;
  href?: string;
}

export default function BrandLogo({
  showText = true,
  size = 46,
  href = "/home",
}: BrandLogoProps) {
  const content = (
    <div className="inline-flex items-center gap-3 select-none">
      <div
        style={{ width: Math.round(size * 1.45), height: size }}
        className="relative shrink-0 overflow-hidden rounded-lg bg-[#050505]"
      >
        <img
          src="/logo.jpg"
          alt="Tbilisi 360 Logo"
          className="h-full w-full object-cover object-[50%_38%] mix-blend-screen"
        />
      </div>

      {showText && (
        <div className="flex flex-col leading-none">
          <span className="text-base font-extrabold tracking-wide text-white">
            TBILISI <span className="text-emerald-400">360</span>
          </span>
          <span className="mt-1 text-[9px] font-semibold tracking-[0.2em] text-zinc-400">
            CITY ISSUE TRACKER
          </span>
        </div>
      )}
    </div>
  );

  if (!href) return content;

  return (
    <Link href={href} className="transition hover:opacity-90">
      {content}
    </Link>
  );
}