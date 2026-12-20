"use client";

import React, { useEffect, useState, Suspense } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "https://citizen-issue-tracker.onrender.com";

interface CommentItem {
  id: number;
  author: string;
  text: string;
  createdAt?: string;
}

interface Issue {
  id: number;
  title: string;
  description: string;
  district: string;
  category: string;
  priority: string;
  status: string;
  upvotes: number;
  createdAt?: string;
  comments?: CommentItem[];
}

function IssueDetailsContent() {
  const params = useParams();
  const router = useRouter();
  const id = params?.id;

  const [issue, setIssue] = useState<Issue | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!id) return;

    const fetchIssue = async () => {
      try {
        const res = await fetch(`${API_URL}/api/issues/${id}`);
        if (!res.ok) {
          setError("რეპორტი ვერ მოიძებნა");
          return;
        }
        const data = await res.json();
        setIssue(data);
      } catch {
        setError("სერვერთან კავშირის შეცდომა");
      } finally {
        setLoading(false);
      }
    };

    fetchIssue();
  }, [id]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#121110] text-sm text-stone-400">
        იტვირთება...
      </div>
    );
  }

  if (error || !issue) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-[#121110] text-stone-300">
        <p className="text-sm">{error || "რეპორტი ვერ მოიძებნა"}</p>
        <button
          onClick={() => router.push("/")}
          className="rounded-xl bg-[#f3f2ee] px-4 py-2 text-xs font-semibold text-[#121110] hover:bg-white"
        >
          მთავარზე დაბრუნება
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#121110] px-6 py-10 text-[#f3f2ee] lg:px-14">
      <div className="mx-auto max-w-3xl space-y-6">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-xs font-medium text-stone-400 transition hover:text-emerald-400"
        >
          <ArrowLeft className="h-4 w-4" />
          უკან დაბრუნება
        </Link>

        <div className="rounded-2xl border border-stone-800 bg-[#171614] p-8 shadow-xl">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="rounded-md border border-stone-700 bg-[#1c1b19] px-2.5 py-1 text-stone-300">
              {issue.district}
            </span>
            <span className="rounded-md border border-stone-700 bg-[#1c1b19] px-2.5 py-1 text-stone-400">
              {issue.category}
            </span>
            <span className="rounded-md border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 text-emerald-300">
              {issue.status}
            </span>
            <span className="rounded-md border border-stone-700 bg-[#1c1b19] px-2.5 py-1 text-stone-300">
              ▲ {issue.upvotes || 0}
            </span>
          </div>

          <h1 className="mt-5 text-2xl font-bold text-[#f7f6f2]">{issue.title}</h1>
          <p className="mt-4 whitespace-pre-line text-sm leading-relaxed text-stone-400">
            {issue.description}
          </p>

          {issue.comments && issue.comments.length > 0 && (
            <div className="mt-8 border-t border-stone-800 pt-6">
              <h2 className="mb-3 text-sm font-bold text-[#f7f6f2]">
                კომენტარები ({issue.comments.length})
              </h2>
              <div className="space-y-3">
                {issue.comments.map((c) => (
                  <div
                    key={c.id}
                    className="rounded-xl border border-stone-800/80 bg-[#121110] p-3 text-xs"
                  >
                    <span className="font-semibold text-emerald-400">{c.author}</span>
                    <p className="mt-1 text-stone-300">{c.text}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function IssueDetailsPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#121110] text-sm text-stone-400">
          იტვირთება...
        </div>
      }
    >
      <IssueDetailsContent />
    </Suspense>
  );
}