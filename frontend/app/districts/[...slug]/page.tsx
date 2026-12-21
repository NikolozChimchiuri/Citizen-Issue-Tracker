"use client";

import React, { Suspense, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { MapPin, ExternalLink, ThumbsUp } from "lucide-react";
import BreadcrumbBar from "../../../components/BreadcrumbBar";
import { DISTRICT_SLUGS } from "../../../lib/routes";
import { Lang, getSavedLang } from "../../../lib/i18n";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL ||
  "https://citizen-issue-tracker.onrender.com";

interface Issue {
  id: number;
  title: string;
  description: string;
  district: string;
  category: string;
  status: string;
  upvotes: number;
}

function DistrictContent() {
  const params = useParams();
  const slugArray = Array.isArray(params?.slug) ? params.slug : [];
  const districtSlug = slugArray[0] || "saburtalo";
  const statusFilter = (slugArray[1] || "ALL").toUpperCase();
  const districtKa = DISTRICT_SLUGS[districtSlug] || districtSlug;

  const [lang, setLang] = useState<Lang>("ka");
  const [issues, setIssues] = useState<Issue[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLang(getSavedLang());
    setLoading(true);
    fetch(`${API_URL}/api/issues?district=${encodeURIComponent(districtKa)}`)
      .then((res) => (res.ok ? res.json() : []))
      .then((data: Issue[]) => {
        const list = Array.isArray(data) ? data : [];
        setIssues(
          statusFilter === "ALL"
            ? list
            : list.filter((i) => i.status === statusFilter)
        );
      })
      .finally(() => setLoading(false));
  }, [districtKa, statusFilter]);

  return (
    <div className="min-h-screen w-full bg-[#070707] px-4 py-8 text-[#f3f2ee] sm:px-6 lg:px-10">
      <div className="w-full space-y-6">
        <BreadcrumbBar
          items={[
            { label: lang === "ka" ? "კატალოგი" : "Explore", href: "/explore" },
            { label: districtKa, href: `/districts/${districtSlug}` },
            ...(statusFilter !== "ALL" ? [{ label: statusFilter }] : []),
          ]}
        />

        <div className="flex flex-col gap-4 rounded-3xl border border-white/10 bg-black/50 p-6 backdrop-blur-xl sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-400">
              <MapPin className="h-3.5 w-3.5" />
              /districts/{districtSlug}
              {statusFilter !== "ALL" ? `/${statusFilter.toLowerCase()}` : ""}
            </div>
            <h1 className="mt-1 text-2xl font-bold text-white">{districtKa}</h1>
          </div>

          <div className="flex flex-wrap gap-2">
            {["ALL", "OPEN", "IN_PROGRESS", "RESOLVED"].map((st) => (
              <Link
                key={st}
                href={
                  st === "ALL"
                    ? `/districts/${districtSlug}`
                    : `/districts/${districtSlug}/${st.toLowerCase()}`
                }
                className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                  statusFilter === st
                    ? "bg-emerald-500 text-black"
                    : "border border-white/10 bg-white/5 text-zinc-300 hover:bg-white/10"
                }`}
              >
                {st}
              </Link>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="rounded-2xl border border-white/10 bg-black/40 p-10 text-center text-sm text-zinc-400">
            {lang === "ka" ? "იტვირთება..." : "Loading..."}
          </div>
        ) : issues.length === 0 ? (
          <div className="rounded-2xl border border-white/10 bg-black/40 p-10 text-center text-sm text-zinc-400">
            {lang === "ka"
              ? "ამ ფილტრით რეპორტები არ მოიძებნა."
              : "No reports found for this filter."}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {issues.map((issue) => (
              <div
                key={issue.id}
                className="rounded-2xl border border-white/10 bg-black/45 p-5 backdrop-blur-md transition hover:border-white/25"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-md bg-white/10 px-2.5 py-1 text-[11px] font-medium text-emerald-300">
                    {issue.status}
                  </span>
                  <div className="flex items-center gap-2">
                    <span className="inline-flex items-center gap-1 text-xs text-zinc-300">
                      <ThumbsUp className="h-3.5 w-3.5" />
                      {issue.upvotes || 0}
                    </span>
                    <Link
                      href={`/issues/${issue.id}`}
                      className="rounded-lg border border-white/10 p-1.5 text-zinc-300 hover:text-white"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
                <h3 className="mt-3 text-base font-bold text-white">
                  {issue.title}
                </h3>
                <p className="mt-1 line-clamp-2 text-xs text-zinc-400">
                  {issue.description}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default function DistrictDynamicPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen w-full items-center justify-center bg-[#070707] text-sm text-zinc-400">
          იტვირთება...
        </div>
      }
    >
      <DistrictContent />
    </Suspense>
  );
}