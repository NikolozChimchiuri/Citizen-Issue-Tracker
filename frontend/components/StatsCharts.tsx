"use client";
import React, { useMemo } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";

const COLORS = ["#10b981", "#f59e0b", "#38bdf8", "#f43f5e", "#a855f7", "#fb923c"];

export default function StatsCharts({
  issues,
  lang,
}: {
  issues: any[];
  lang: "ka" | "en";
}) {
  const byDistrict = useMemo(() => {
    const map: Record<string, number> = {};
    issues.forEach((i) => {
      map[i.district] = (map[i.district] || 0) + 1;
    });
    return Object.entries(map)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 6);
  }, [issues]);

  const byCategory = useMemo(() => {
    const map: Record<string, number> = {};
    issues.forEach((i) => {
      map[i.category] = (map[i.category] || 0) + 1;
    });
    return Object.entries(map).map(([name, value]) => ({ name, value }));
  }, [issues]);

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
      <div className="rounded-2xl border border-stone-800/90 bg-[#171614]/90 p-5">
        <h3 className="mb-4 text-sm font-bold text-[#f7f6f2]">
          {lang === "ka"
            ? "ტოპ უბნები რეპორტების მიხედვით"
            : "Top Districts by Reports"}
        </h3>
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={byDistrict}>
              <XAxis dataKey="name" stroke="#a8a29e" fontSize={11} />
              <YAxis stroke="#a8a29e" fontSize={11} />
              <Tooltip
                contentStyle={{
                  background: "#181715",
                  border: "1px solid #292524",
                  borderRadius: 12,
                }}
              />
              <Bar dataKey="count" fill="#10b981" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="rounded-2xl border border-stone-800/90 bg-[#171614]/90 p-5">
        <h3 className="mb-4 text-sm font-bold text-[#f7f6f2]">
          {lang === "ka" ? "კატეგორიების გადანაწილება" : "Reports by Category"}
        </h3>
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={byCategory}
                dataKey="value"
                nameKey="name"
                outerRadius={85}
                label
              >
                {byCategory.map((_, index) => (
                  <Cell
                    key={`cell-${index}`}
                    fill={COLORS[index % COLORS.length]}
                  />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  background: "#181715",
                  border: "1px solid #292524",
                  borderRadius: 12,
                }}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}