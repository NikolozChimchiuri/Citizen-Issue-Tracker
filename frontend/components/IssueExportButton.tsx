"use client";

import React from "react";
import { Lang } from "../lib/i18n";

interface ExportableIssue {
  id: string | number;
  title?: string;
  description?: string;
  district?: string;
  category?: string;
  status?: string;
  priority?: string;
  createdAt?: string;
}

interface IssueExportButtonProps {
  issues: ExportableIssue[];
  lang: Lang;
  filename?: string;
}

export default function IssueExportButton({
  issues,
  lang,
  filename = "tbilisi-360-issues.csv",
}: IssueExportButtonProps) {
  const escapeCsv = (value: unknown) => {
    const str = String(value ?? "").replace(/\r?\n/g, " ");
    return `"${str.replace(/"/g, '""')}"`;
  };

  const handleExport = () => {
    if (!issues.length) return;

    const headers = [
      "ID",
      "Title",
      "District",
      "Category",
      "Status",
      "Priority",
      "Description",
      "Created At",
    ];

    const rows = issues.map((item) =>
      [
        item.id,
        item.title,
        item.district,
        item.category,
        item.status,
        item.priority,
        item.description,
        item.createdAt,
      ]
        .map(escapeCsv)
        .join(",")
    );

    const csvContent = "\uFEFF" + [headers.join(","), ...rows].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", filename);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <button
      type="button"
      onClick={handleExport}
      disabled={issues.length === 0}
      className="inline-flex items-center gap-2 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-4 py-1.5 text-xs font-semibold text-emerald-300 transition hover:bg-emerald-500/20 disabled:cursor-not-allowed disabled:opacity-40"
    >
      <span>↓</span>
      <span>{lang === "ka" ? "CSV ექსპორტი" : "Export CSV"}</span>
    </button>
  );
}