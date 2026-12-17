"use client";

import React, { useState, useEffect, useMemo } from "react";
import { Lang, DISTRICT_LABELS } from "../lib/i18n";

interface IssueSummary {
  id: number;
  district: string;
  status: string;
  upvotes: number;
}

interface PollOption {
  id: string;
  ka: string;
  en: string;
  votes: number;
}

interface PollItem {
  id: string;
  titleKa: string;
  titleEn: string;
  options: PollOption[];
}

interface CommunityHubProps {
  lang: Lang;
  issues: IssueSummary[];
  userName: string;
  myReportCount: number;
}

const DEFAULT_POLLS: PollItem[] = [
  {
    id: "poll-1",
    titleKa: "რომელი პრობლემაა თქვენს უბანში ახლა ყველაზე პრიორიტეტული?",
    titleEn: "Which issue is the highest priority in your district right now?",
    options: [
      { id: "a", ka: "გამწვანება და სკვერები", en: "Parks & greenery", votes: 42 },
      { id: "b", ka: "გარე განათება", en: "Street lighting", votes: 31 },
      { id: "c", ka: "გზების და ტროტუარების შეკეთება", en: "Road & sidewalk repair", votes: 54 },
      { id: "d", ka: "დასუფთავება / ნარჩენები", en: "Waste management", votes: 28 },
    ],
  },
  {
    id: "poll-2",
    titleKa: "რომელი ახალი ფუნქცია გსურთ თბილისი 360-ში?",
    titleEn: "Which new feature would you like next in Tbilisi 360?",
    options: [
      { id: "a", ka: "მობილური აპლიკაცია (PWA)", en: "Mobile app (PWA)", votes: 37 },
      { id: "b", ka: "Before & After ფოტო-გალერეა", en: "Before & After photo gallery", votes: 49 },
      { id: "c", ka: "საჯარო აქციების კალენდარი", en: "Volunteer cleanup calendar", votes: 22 },
    ],
  },
];

const HOTLINES = [
  {
    number: "112",
    ka: "გადაუდებელი დახმარება",
    en: "Emergency Services",
    descKa: "სასწრაფო, პოლიცია, სახანძრო",
    descEn: "Ambulance, Police, Fire",
  },
  {
    number: "2 72 22 22",
    ka: "თბილისის მერიის ცხელი ხაზი",
    en: "Tbilisi City Hall Hotline",
    descKa: "ზოგადი მუნიციპალური საკითხები",
    descEn: "General municipal inquiries",
  },
  {
    number: "2 93 11 11",
    ka: "GWP (წყალმომარაგება)",
    en: "GWP (Water Supply)",
    descKa: "ავარიები და წყლის გათიშვა",
    descEn: "Leaks and outages",
  },
  {
    number: "2 61 90 50",
    ka: "თბილსერვის ჯგუფი",
    en: "Tbilservice Group",
    descKa: "დასუფთავება და გარე განათება",
    descEn: "Cleaning & street lighting",
  },
];

export default function CommunityHub({
  lang,
  issues,
  userName,
  myReportCount,
}: CommunityHubProps) {
  const [polls, setPolls] = useState<PollItem[]>(DEFAULT_POLLS);
  const [votedMap, setVotedMap] = useState<Record<string, string>>({});
  const [copiedNum, setCopiedNum] = useState<string | null>(null);

  useEffect(() => {
    const savedPolls = localStorage.getItem("tbilisi_polls_v1");
    const savedVotes = localStorage.getItem("tbilisi_poll_votes_v1");
    if (savedPolls) setPolls(JSON.parse(savedPolls));
    if (savedVotes) setVotedMap(JSON.parse(savedVotes));
  }, []);

  const handleVote = (pollId: string, optionId: string) => {
    if (votedMap[pollId]) return;
    const updatedPolls = polls.map((p) => {
      if (p.id !== pollId) return p;
      return {
        ...p,
        options: p.options.map((o) =>
          o.id === optionId ? { ...o, votes: o.votes + 1 } : o
        ),
      };
    });
    const updatedVotes = { ...votedMap, [pollId]: optionId };
    setPolls(updatedPolls);
    setVotedMap(updatedVotes);
    localStorage.setItem("tbilisi_polls_v1", JSON.stringify(updatedPolls));
    localStorage.setItem("tbilisi_poll_votes_v1", JSON.stringify(updatedVotes));
  };

  const copyPhone = (num: string) => {
    navigator.clipboard.writeText(num.replace(/\s+/g, "")).then(() => {
      setCopiedNum(num);
      setTimeout(() => setCopiedNum(null), 1500);
    });
  };

  const getDistrictName = (d: string) => DISTRICT_LABELS[d]?.[lang] || d;

  // District Activity Ranking from real issues
  const districtRanking = useMemo(() => {
    const map: Record<string, { total: number; resolved: number; upvotes: number }> = {};
    issues.forEach((i) => {
      if (!map[i.district]) map[i.district] = { total: 0, resolved: 0, upvotes: 0 };
      map[i.district].total += 1;
      if (i.status === "RESOLVED") map[i.district].resolved += 1;
      map[i.district].upvotes += i.upvotes || 0;
    });
    return Object.entries(map)
      .sort((a, b) => b[1].total - a[1].total)
      .slice(0, 6);
  }, [issues]);

  return (
    <div className="space-y-6">
      {/* Polls Section */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        {polls.map((poll) => {
          const totalVotes = poll.options.reduce((sum, o) => sum + o.votes, 0);
          const userChoice = votedMap[poll.id];

          return (
            <div
              key={poll.id}
              className="rounded-2xl border border-stone-800/90 bg-[#171614]/90 p-6 backdrop-blur-xl"
            >
              <div className="mb-4 flex items-center justify-between gap-2">
                <h3 className="text-sm font-bold text-[#f7f6f2]">
                  {lang === "ka" ? poll.titleKa : poll.titleEn}
                </h3>
                <span className="shrink-0 rounded-md border border-stone-800 bg-[#11100f] px-2 py-0.5 text-[11px] text-stone-400">
                  {totalVotes} {lang === "ka" ? "ხმა" : "votes"}
                </span>
              </div>

              <div className="space-y-2.5">
                {poll.options.map((opt) => {
                  const pct = totalVotes > 0 ? Math.round((opt.votes / totalVotes) * 100) : 0;
                  const isPicked = userChoice === opt.id;

                  return (
                    <button
                      key={opt.id}
                      type="button"
                      disabled={Boolean(userChoice)}
                      onClick={() => handleVote(poll.id, opt.id)}
                      className={`relative w-full overflow-hidden rounded-xl border px-4 py-2.5 text-left text-xs transition ${
                        isPicked
                          ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-200"
                          : "border-stone-800 bg-[#11100f] text-stone-300 hover:border-stone-700"
                      }`}
                    >
                      {userChoice && (
                        <div
                          className="pointer-events-none absolute inset-y-0 left-0 bg-emerald-500/10 transition-all"
                          style={{ width: `${pct}%` }}
                        />
                      )}
                      <div className="relative flex items-center justify-between">
                        <span className="font-medium">
                          {lang === "ka" ? opt.ka : opt.en}
                        </span>
                        {userChoice && (
                          <span className="font-semibold text-stone-300">{pct}%</span>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      {/* Leaderboard + Hotlines Grid */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
        {/* District Activity Ranking */}
        <div className="rounded-2xl border border-stone-800/90 bg-[#171614]/90 p-6 backdrop-blur-xl xl:col-span-6">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-sm font-bold text-[#f7f6f2]">
              {lang === "ka" ? "უბნების აქტივობის რეიტინგი" : "District Activity Ranking"}
            </h3>
            <span className="text-xs text-emerald-400">
              {userName} · {myReportCount} {lang === "ka" ? "რეპორტი" : "reports"}
            </span>
          </div>

          {districtRanking.length === 0 ? (
            <p className="text-xs text-stone-500">
              {lang === "ka" ? "მონაცემები ჯერ არ არის" : "No district data yet"}
            </p>
          ) : (
            <div className="space-y-2.5">
              {districtRanking.map(([dist, data], idx) => (
                <div
                  key={dist}
                  className="flex items-center justify-between rounded-xl border border-stone-800/70 bg-[#121110] px-4 py-3 text-xs"
                >
                  <div className="flex items-center gap-3">
                    <span className="w-5 text-stone-500">0{idx + 1}</span>
                    <span className="font-semibold text-stone-200">
                      {getDistrictName(dist)}
                    </span>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="text-stone-400">
                      {data.total} {lang === "ka" ? "სულ" : "total"}
                    </span>
                    <span className="text-emerald-400">
                      {data.resolved} {lang === "ka" ? "მოგვარდა" : "resolved"}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Tbilisi Hotlines */}
        <div className="rounded-2xl border border-stone-800/90 bg-[#171614]/90 p-6 backdrop-blur-xl xl:col-span-6">
          <h3 className="mb-4 text-sm font-bold text-[#f7f6f2]">
            {lang === "ka" ? "თბილისის ცხელი ხაზები" : "Tbilisi Hotlines & Services"}
          </h3>

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {HOTLINES.map((h) => (
              <div
                key={h.number}
                className="flex flex-col justify-between rounded-xl border border-stone-800/70 bg-[#121110] p-3.5"
              >
                <div>
                  <p className="text-xs font-semibold text-stone-200">
                    {lang === "ka" ? h.ka : h.en}
                  </p>
                  <p className="mt-0.5 text-[11px] text-stone-500">
                    {lang === "ka" ? h.descKa : h.descEn}
                  </p>
                </div>
                <div className="mt-3 flex items-center justify-between">
                  <span className="text-sm font-bold text-emerald-400">{h.number}</span>
                  <button
                    type="button"
                    onClick={() => copyPhone(h.number)}
                    className="rounded-lg border border-stone-800 bg-[#181715] px-2.5 py-1 text-[11px] font-medium text-stone-300 transition hover:text-white"
                  >
                    {copiedNum === h.number
                      ? lang === "ka"
                        ? "დაკოპირდა"
                        : "Copied"
                      : lang === "ka"
                      ? "კოპირება"
                      : "Copy"}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}