"use client";

import React, { useState } from "react";
import { Lang } from "../lib/i18n";

export interface IssueComment {
  id: string;
  authorName: string;
  authorRole?: string;
  content: string;
  createdAt: string;
}

interface CommentThreadProps {
  lang: Lang;
  comments: IssueComment[];
  onAddComment: (text: string) => Promise<void> | void;
}

export default function CommentThread({ lang, comments, onAddComment }: CommentThreadProps) {
  const [text, setText] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = text.trim();
    if (!trimmed || submitting) return;

    try {
      setSubmitting(true);
      await onAddComment(trimmed);
      setText("");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="rounded-2xl border border-white/10 bg-[#141311]/90 p-4 sm:p-5">
      <div className="mb-4 flex items-center justify-between">
        <h3 className="text-sm font-bold text-white">
          {lang === "ka" ? "კომენტარები" : "Comments"}
        </h3>
        <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-[11px] font-semibold text-stone-300">
          {comments.length}
        </span>
      </div>

      <form onSubmit={handleSubmit} className="mb-4 flex flex-col gap-2 sm:flex-row">
        <input
          type="text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={
            lang === "ka" ? "დაწერე კომენტარი ან განახლება..." : "Write a comment or update..."
          }
          className="flex-1 rounded-xl border border-white/10 bg-black/50 px-3.5 py-2 text-xs text-white placeholder-stone-500 outline-none focus:border-emerald-500/60"
        />
        <button
          type="submit"
          disabled={!text.trim() || submitting}
          className="rounded-xl bg-emerald-500 px-4 py-2 text-xs font-bold text-stone-950 transition hover:bg-emerald-400 disabled:opacity-40"
        >
          {submitting
            ? lang === "ka"
              ? "იგზავნება..."
              : "Sending..."
            : lang === "ka"
            ? "გაგზავნა"
            : "Post"}
        </button>
      </form>

      {comments.length === 0 ? (
        <p className="py-4 text-center text-xs text-stone-500">
          {lang === "ka" ? "კომენტარები ჯერ არ არის" : "No comments yet"}
        </p>
      ) : (
        <div className="max-h-72 space-y-2.5 overflow-y-auto pr-1">
          {comments.map((comment) => (
            <div
              key={comment.id}
              className="rounded-xl border border-white/5 bg-black/35 p-3"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold text-white">
                    {comment.authorName}
                  </span>
                  {comment.authorRole === "ADMIN" && (
                    <span className="rounded-full bg-emerald-500/20 px-2 py-0.5 text-[10px] font-bold text-emerald-300">
                      ADMIN
                    </span>
                  )}
                </div>
                <span className="text-[10px] text-stone-500">{comment.createdAt}</span>
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-stone-300">
                {comment.content}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}