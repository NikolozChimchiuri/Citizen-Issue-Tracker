"use client";

import React from "react";
import Link from "next/link";
import { ChevronRight, Home } from "lucide-react";

interface Crumb {
  label: string;
  href?: string;
}

export default function BreadcrumbBar({ items }: { items: Crumb[] }) {
  return (
    <nav className="mb-5 flex flex-wrap items-center gap-1.5 text-xs text-zinc-400">
      <Link
        href="/home"
        className="inline-flex items-center gap-1 rounded-lg px-2 py-1 transition hover:bg-white/10 hover:text-white"
      >
        <Home className="h-3.5 w-3.5 text-emerald-400" />
        <span>Tbilisi 360</span>
      </Link>
      {items.map((item, idx) => (
        <React.Fragment key={idx}>
          <ChevronRight className="h-3.5 w-3.5 text-zinc-600" />
          {item.href ? (
            <Link
              href={item.href}
              className="rounded-lg px-2 py-1 transition hover:bg-white/10 hover:text-white"
            >
              {item.label}
            </Link>
          ) : (
            <span className="rounded-lg bg-white/10 px-2 py-1 font-medium text-white">
              {item.label}
            </span>
          )}
        </React.Fragment>
      ))}
    </nav>
  );
}