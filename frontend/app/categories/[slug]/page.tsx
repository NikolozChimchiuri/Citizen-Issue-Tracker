"use client";

import React, { Suspense, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { Layers, ExternalLink } from "lucide-react";
import BreadcrumbBar from "../../../components/BreadcrumbBar";
import { CATEGORY_SLUGS } from "../../../lib/routes";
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

function CategoryContent() {
  const params = useParams();
  const slug = String(params?.slug || "roads");
  const categoryName = CATEGORY_SLUGS[slug] || slug;

  const [lang, setLang] = useState<Lang>("ka");
  const [issues, setIssues] = useState<Issue[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLang(getSavedLang());
    fetch(`${API_URL}/api/issues`)
      .then((r) => (r.ok ? r.json() : []))
      .then((data: Issue[]) => {
        const list = Array.isArray(data) ? data : [];
        setIssues(list.filter((i) => i.category === categoryName));
      })
      .finally(() => setLoading(false));
  }, [categoryName]);

  return (
    <div className="min-h-screen w-full bg-[#070707] px-4 py-8 text-[#f3f2ee] sm:px-6 lg:px-10">
      <div className="w-full space-y-6">
        <BreadcrumbBar
          items={[
            { label: lang === "ka" ? "კატალოგი" : "Explore", href: "/explore" },
            { label: categoryName },
          ]}
        />

        <div className="rounded-3xl border border-white/10 bg-black/50 p-6 backdrop-blur-xl">
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-cyan-400">
            <Layers className="h-4 w-4" />
            /categories/{slug}
          </div>
          <h1 className="mt-1 text-2xl font-bold text-white">{categoryName}</h1>
        </div>

        {loading ? (
          <p className="text-sm text-zinc-400">
            {lang === "ka" ? "იტვირთება..." : "Loading..."}
          </p>
        ) : issues.length === 0 ? (
          <p className="text-sm text-zinc-400">
            {lang === "ka"
              ? "ამ კატეგორიაში რეპორტები არ არის."
              : "No reports in this category yet."}
          </p>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {issues.map((issue) => (
              <Link
                key={issue.id}
                href={`/issues/${issue.id}`}
                className="rounded-2xl border border-white/10 bg-black/45 p-5 transition hover:border-cyan-400/40"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs text-zinc-400">{issue.district}</span>
                  <ExternalLink className="h-3.5 w-3.5 text-zinc-500" />
                </div>
                <h3 className="mt-2 text-sm font-bold text-white">
                  {issue.title}
                </h3>
                <p className="mt-1 line-clamp-2 text-xs text-zinc-400">
                  {issue.description}
                </p>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default function CategoryPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen w-full items-center justify-center bg-[#070707] text-sm text-zinc-400">
          იტვირთება...
        </div>
      }
    >
      <CategoryContent />
    </Suspense>
  );
}