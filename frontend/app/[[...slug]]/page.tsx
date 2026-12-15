"use client";

import { useState, useEffect, useCallback, Suspense } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  Issue,
  IssueStatus,
  IssuePriority,
  DISTRICTS,
  CATEGORIES,
  STATUS_CONFIG,
  PRIORITY_CONFIG,
  API_URL,
} from "@/lib/constants";

function PortalContent() {
  const params = useParams<{ slug?: string[] }>();
  const router = useRouter();
  const slug = params?.slug || [];
  const route = slug[0] || "home";
  const subId = slug[1];

  const [issues, setIssues] = useState<Issue[]>([]);
  const [loading, setLoading] = useState(true);
  const [savedIds, setSavedIds] = useState<number[]>([]);
  const [copiedId, setCopiedId] = useState<number | null>(null);
  const [seeding, setSeeding] = useState(false);

  const [selectedDistrict, setSelectedDistrict] = useState("ALL");
  const [selectedCategory, setSelectedCategory] = useState("ALL");
  const [homeSearch, setHomeSearch] = useState("");
  const [sortBy, setSortBy] = useState<"NEWEST" | "VOTES" | "CRITICAL">("NEWEST");

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [district, setDistrict] = useState(DISTRICTS[0]);
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [priority, setPriority] = useState<IssuePriority>("MEDIUM");
  const [imageUrl, setImageUrl] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const [commentAuthor, setCommentAuthor] = useState("");
  const [commentText, setCommentText] = useState("");
  const [commenting, setCommenting] = useState(false);

  useEffect(() => {
    const raw = localStorage.getItem("saved_issue_ids");
    if (raw) {
      try {
        setSavedIds(JSON.parse(raw));
      } catch {
        setSavedIds([]);
      }
    }
  }, []);

  const toggleSave = (id: number) => {
    setSavedIds((prev) => {
      const updated = prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id];
      localStorage.setItem("saved_issue_ids", JSON.stringify(updated));
      return updated;
    });
  };

  const handleCopyLink = (id: number) => {
    const url = `${window.location.origin}/issues/${id}`;
    navigator.clipboard.writeText(url);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const loadIssues = useCallback(async () => {
    setLoading(true);
    try {
      const response = await fetch(API_URL);
      if (response.ok) {
        setIssues(await response.json());
      }
    } catch {
      console.warn("Backend server is offline");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadIssues();
  }, [loadIssues]);

  const handleSeedDemo = async () => {
    setSeeding(true);
    try {
      const response = await fetch(`${API_URL}/seed`, { method: "POST" });
      if (response.ok) {
        setIssues(await response.json());
      } else {
        alert("ბექენდი არ პასუხობს. დარწმუნდით, რომ სერვერი ჩართულია.");
      }
    } catch {
      alert("სერვერთან კავშირი ვერ დამყარდა (ჩართეთ Java ბექენდი IntelliJ-ში ან მიუთითეთ ლაივ API_URL).");
    } finally {
      setSeeding(false);
    }
  };

  const handleUpvote = async (id: number) => {
    const response = await fetch(`${API_URL}/${id}/upvote`, { method: "POST" });
    if (response.ok) {
      const updated: Issue = await response.json();
      setIssues((prev) => prev.map((item) => (item.id === id ? updated : item)));
    }
  };

  const handleStatusUpdate = async (id: number, newStatus: IssueStatus) => {
    const response = await fetch(`${API_URL}/${id}/status`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: newStatus }),
    });

    if (response.ok) {
      setIssues((prev) =>
        prev.map((item) => (item.id === id ? { ...item, status: newStatus } : item))
      );
    }
  };

  const handleDelete = async (id: number, redirectHome = false) => {
    const response = await fetch(`${API_URL}/${id}`, { method: "DELETE" });
    if (response.ok) {
      setIssues((prev) => prev.filter((item) => item.id !== id));
      if (redirectHome) router.push("/");
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    setSubmitting(true);
    try {
      const response = await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          description,
          district,
          category,
          priority,
          imageUrl: imageUrl.trim() || null,
        }),
      });
      if (response.ok) {
        setTitle("");
        setDescription("");
        setImageUrl("");
        setPriority("MEDIUM");
        await loadIssues();
        router.push("/");
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleAddComment = async (e: React.FormEvent, issueId: number) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    setCommenting(true);
    try {
      const response = await fetch(`${API_URL}/${issueId}/comments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          author: commentAuthor.trim() || "მოქალაქე",
          text: commentText.trim(),
        }),
      });
      if (response.ok) {
        const updatedIssue: Issue = await response.json();
        setIssues((prev) => prev.map((item) => (item.id === issueId ? updatedIssue : item)));
        setCommentText("");
      }
    } finally {
      setCommenting(false);
    }
  };

  const staticRoutes = ["report", "faq", "about", "announcements"];
  if (loading && !staticRoutes.includes(route)) {
    return (
      <div className="text-center py-20 space-y-2">
        <div className="text-sm font-medium text-stone-700">მონაცემები იტვირთება...</div>
        <div className="text-xs text-stone-400">სერვერთან კავშირის დამყარება (პირველ ჩატვირთვას შესაძლოა რამდენიმე წამი დასჭირდეს)</div>
      </div>
    );
  }

  if (route === "about") {
    return (
      <div className="max-w-4xl mx-auto space-y-8">
        <div className="bg-white p-6 sm:p-10 rounded-2xl border border-stone-200 space-y-4">
          <span className="text-xs font-semibold uppercase tracking-wider text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full">
            Full-Stack Portfolio Project
          </span>
          <h1 className="text-2xl sm:text-3xl font-bold text-stone-900">
            მოქალაქეთა განცხადებების პორტალი — სისტემის არქიტექტურა
          </h1>
          <p className="text-sm text-stone-600 leading-relaxed">
            ეს პლატფორმა შექმნილია ქალაქის მუნიციპალური და ინფრასტრუქტურული პრობლემების გამჭვირვალე აღრიცხვისთვის. მოქალაქეებს შეუძლიათ პრობლემის დაფიქსირება, პრიორიტეტის მინიჭება, მხარდაჭერა (Upvoting) და რეალურ დროში შესრულების მონიტორინგი.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white p-6 rounded-xl border border-stone-200 space-y-2">
            <div className="text-xs font-bold uppercase text-stone-400">Frontend</div>
            <h2 className="text-base font-bold text-stone-900">Next.js 16 + TypeScript</h2>
            <p className="text-xs text-stone-600 leading-relaxed">
              App Router, დინამიური Catch-all როუტინგი, Tailwind CSS დიზაინ-სისტემა და LocalStorage სინქრონიზაცია.
            </p>
          </div>

          <div className="bg-white p-6 rounded-xl border border-stone-200 space-y-2">
            <div className="text-xs font-bold uppercase text-stone-400">Backend</div>
            <h2 className="text-base font-bold text-stone-900">Java + Spring Boot</h2>
            <p className="text-xs text-stone-600 leading-relaxed">
              RESTful API არქიტექტურა, Spring Data JPA, Hibernate ORM და რელაციური One-to-Many მოდელები.
            </p>
          </div>

          <div className="bg-white p-6 rounded-xl border border-stone-200 space-y-2">
            <div className="text-xs font-bold uppercase text-stone-400">Database</div>
            <h2 className="text-base font-bold text-stone-900">PostgreSQL</h2>
            <p className="text-xs text-stone-600 leading-relaxed">
              მონაცემთა მდგრადი შენახვა, ინდექსირებული ძიება უბნების მიხედვით და კომენტარების კასკადური მართვა.
            </p>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl border border-stone-200 space-y-4">
          <h2 className="text-base font-bold text-stone-900">REST API ენდპოინტები</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-stone-200 text-stone-500">
                  <th className="py-2.5 px-3">მეთოდი</th>
                  <th className="py-2.5 px-3">მისამართი</th>
                  <th className="py-2.5 px-3">აღწერა</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100 font-mono">
                <tr>
                  <td className="py-2.5 px-3 text-emerald-700 font-bold">GET</td>
                  <td className="py-2.5 px-3">/api/issues</td>
                  <td className="py-2.5 px-3 font-sans text-stone-600">ყველა განცხადების და კომენტარის წამოღება</td>
                </tr>
                <tr>
                  <td className="py-2.5 px-3 text-sky-700 font-bold">POST</td>
                  <td className="py-2.5 px-3">/api/issues</td>
                  <td className="py-2.5 px-3 font-sans text-stone-600">ახალი განცხადების რეგისტრაცია</td>
                </tr>
                <tr>
                  <td className="py-2.5 px-3 text-sky-700 font-bold">POST</td>
                  <td className="py-2.5 px-3">/api/issues/&#123;id&#125;/upvote</td>
                  <td className="py-2.5 px-3 font-sans text-stone-600">მხარდაჭერის ხმის დამატება</td>
                </tr>
                <tr>
                  <td className="py-2.5 px-3 text-sky-700 font-bold">POST</td>
                  <td className="py-2.5 px-3">/api/issues/&#123;id&#125;/comments</td>
                  <td className="py-2.5 px-3 font-sans text-stone-600">კომენტარის მიბმა განცხადებაზე</td>
                </tr>
                <tr>
                  <td className="py-2.5 px-3 text-amber-700 font-bold">PATCH</td>
                  <td className="py-2.5 px-3">/api/issues/&#123;id&#125;/status</td>
                  <td className="py-2.5 px-3 font-sans text-stone-600">სტატუსის განახლება (OPEN / IN_PROGRESS / RESOLVED)</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <div className="bg-stone-900 text-[#FAF9F6] p-6 sm:p-8 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="text-xs text-stone-400">ავტორი და დეველოპერი</div>
            <div className="text-lg font-bold">Nikoloz Chimchiuri</div>
            <p className="text-xs text-stone-300">Full-Stack Web Development • Java Spring Boot & Next.js</p>
          </div>
          <a
            href="https://github.com/NikolozChimchiuri/Citizen-Issue-Tracker"
            target="_blank"
            rel="noreferrer"
            className="bg-white text-stone-900 hover:bg-stone-100 text-xs font-bold px-5 py-2.5 rounded-lg text-center"
          >
            GitHub რეპოზიტორიის ნახვა ↗
          </a>
        </div>
      </div>
    );
  }

  if (route === "announcements") {
    const notices = [
      {
        id: 1,
        date: "15 დეკემბერი, 2026",
        district: "დიდი დიღომი",
        tag: "საგზაო სამუშაოები",
        title: "პეტრიწისა და ფარნავაზ მეფის კვეთაზე ასფალტის საფარის განახლება",
        body: "16 დეკემბერს 10:00-დან 18:00 საათამდე საავტომობილო მოძრაობა ნაწილობრივ შეიზღუდება სარეაბილიტაციო სამუშაოების გამო.",
      },
      {
        id: 2,
        date: "14 დეკემბერი, 2026",
        district: "საბურთალო",
        tag: "გარე განათება",
        title: "LED ენერგოეფექტური განათების მონტაჟი საბურთალოს რაიონში",
        body: "მიმდინარე კვირაში დასრულდება 120 ახალი სანათის მონტაჟი შიდა კვარტალურ გზებზე.",
      },
      {
        id: 3,
        date: "12 დეკემბერი, 2026",
        district: "ვაკე • მთაწმინდა",
        tag: "გამწვანება",
        title: "ზამთრის სეზონის სანიტარული გასხვლის გეგმიური სამუშაოები",
        body: "მუნიციპალური სერვისების სააგენტო ატარებს ხე-მცენარეების მოვლის სამუშაოებს ცენტრალურ პარკებში.",
      },
    ];

    return (
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="bg-white p-6 rounded-xl border border-stone-200 flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-stone-900">მუნიციპალური სიახლეები</h1>
            <p className="text-sm text-stone-500 mt-1">ოფიციალური შეტყობინებები და დაგეგმილი სამუშაოების განრიგი</p>
          </div>
          <span className="text-xs font-semibold bg-sky-50 text-sky-800 border border-sky-200 px-3 py-1 rounded-full">
            განახლებადი
          </span>
        </div>

        <div className="space-y-4">
          {notices.map((n) => (
            <div key={n.id} className="bg-white p-6 rounded-xl border border-stone-200 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-2">
                  <span className="bg-stone-100 text-stone-800 font-semibold px-2.5 py-0.5 rounded">{n.district}</span>
                  <span className="text-emerald-700 font-medium">{n.tag}</span>
                </div>
                <span className="text-stone-400">{n.date}</span>
              </div>
              <h2 className="text-base font-bold text-stone-900">{n.title}</h2>
              <p className="text-sm text-stone-600 leading-relaxed">{n.body}</p>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (route === "leaderboard") {
    const rankedDistricts = DISTRICTS.map((d) => {
      const list = issues.filter((i) => i.district === d);
      const resolved = list.filter((i) => i.status === "RESOLVED").length;
      const totalVotes = list.reduce((sum, item) => sum + (item.upvotes || 0), 0);
      const rate = list.length > 0 ? Math.round((resolved / list.length) * 100) : 0;
      return { name: d, total: list.length, resolved, totalVotes, rate };
    }).sort((a, b) => b.totalVotes - a.totalVotes || b.total - a.total);

    return (
      <div className="space-y-6">
        <div className="bg-white p-6 rounded-xl border border-stone-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-xl font-bold text-stone-900">უბნების აქტივობის რეიტინგი</h1>
            <p className="text-sm text-stone-500 mt-1">მოქალაქეთა ჩართულობისა და პრობლემების მოგვარების ინდექსი</p>
          </div>
          <Link href="/districts" className="text-xs font-semibold text-stone-700 underline">
            დეტალური უბნები →
          </Link>
        </div>

        <div className="bg-white rounded-xl border border-stone-200 overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-stone-200 bg-stone-50 text-xs text-stone-500 uppercase">
                <th className="py-3.5 px-4 font-semibold">ადგილი</th>
                <th className="py-3.5 px-4 font-semibold">უბანი</th>
                <th className="py-3.5 px-4 font-semibold">განცხადებები</th>
                <th className="py-3.5 px-4 font-semibold">მხარდაჭერის ხმები</th>
                <th className="py-3.5 px-4 font-semibold">მოგვარებული</th>
                <th className="py-3.5 px-4 font-semibold">ეფექტურობა</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {rankedDistricts.map((row, idx) => (
                <tr key={row.name} className="hover:bg-stone-50/60">
                  <td className="py-3.5 px-4 font-bold text-stone-400">#{idx + 1}</td>
                  <td className="py-3.5 px-4 font-bold text-stone-900">{row.name}</td>
                  <td className="py-3.5 px-4 text-stone-600">{row.total}</td>
                  <td className="py-3.5 px-4 font-semibold text-stone-800">▲ {row.totalVotes}</td>
                  <td className="py-3.5 px-4 text-emerald-700 font-semibold">{row.resolved}</td>
                  <td className="py-3.5 px-4">
                    <div className="flex items-center gap-2">
                      <div className="w-20 bg-stone-100 h-2 rounded-full overflow-hidden">
                        <div className="bg-emerald-600 h-full rounded-full" style={{ width: `${row.rate}%` }} />
                      </div>
                      <span className="text-xs font-semibold text-stone-700">{row.rate}%</span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  if (route === "report") {
    return (
      <div className="max-w-xl mx-auto bg-white p-6 sm:p-8 rounded-xl border border-stone-200 shadow-xs space-y-6">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-emerald-700">ახალი შეტყობინება</span>
          <h1 className="text-2xl font-bold text-stone-900 mt-1">პრობლემის დაფიქსირება</h1>
          <p className="text-sm text-stone-500 mt-1">
            აირჩიეთ კატეგორია, უბანი, სასწრაფოობის დონე და დეტალურად აღწერეთ არსებული ხარვეზი.
          </p>
        </div>

        <form onSubmit={handleCreate} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-stone-700 mb-1.5">პრობლემის სათაური *</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="მაგ: დაზიანებული გარე განათების ბოძი"
              className="w-full px-3.5 py-2.5 text-sm border border-stone-300 rounded-lg focus:outline-none focus:border-stone-900"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1.5">კატეგორია</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3 py-2.5 text-sm border border-stone-300 rounded-lg bg-white"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1.5">უბანი</label>
              <select
                value={district}
                onChange={(e) => setDistrict(e.target.value)}
                className="w-full px-3 py-2.5 text-sm border border-stone-300 rounded-lg bg-white"
              >
                {DISTRICTS.map((d) => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1.5">პრიორიტეტი</label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as IssuePriority)}
                className="w-full px-3 py-2.5 text-sm border border-stone-300 rounded-lg bg-white"
              >
                <option value="LOW">დაბალი</option>
                <option value="MEDIUM">საშუალო</option>
                <option value="CRITICAL">კრიტიკული 🔥</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-stone-700 mb-1.5">ფოტოს ბმული (სურვილისამებრ)</label>
            <input
              type="url"
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              placeholder="https://example.com/photo.jpg"
              className="w-full px-3.5 py-2.5 text-sm border border-stone-300 rounded-lg focus:outline-none focus:border-stone-900"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-stone-700 mb-1.5">ზუსტი მისამართი და აღწერა</label>
            <textarea
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="მიუთითეთ ქუჩა, კორპუსის ნომერი და დამატებითი დეტალები..."
              className="w-full px-3.5 py-2.5 text-sm border border-stone-300 rounded-lg focus:outline-none focus:border-stone-900"
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-stone-100">
            <button type="button" onClick={() => router.back()} className="px-4 py-2 text-sm text-stone-600 hover:text-stone-900">
              გაუქმება
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="bg-stone-900 hover:bg-stone-800 text-[#FAF9F6] text-sm font-medium px-6 py-2.5 rounded-lg"
            >
              {submitting ? "იგზავნება..." : "განცხადების გაგზავნა"}
            </button>
          </div>
        </form>
      </div>
    );
  }

  if (route === "saved") {
    const savedList = issues.filter((item) => savedIds.includes(item.id));
    return (
      <div className="space-y-6">
        <div className="bg-white p-6 rounded-xl border border-stone-200 flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-stone-900">ჩემი შენახული განცხადებები</h1>
            <p className="text-sm text-stone-500 mt-1">სანიშნით მონიშნული საქმეები სწრაფი მონიტორინგისთვის</p>
          </div>
          <span className="text-xs font-semibold bg-stone-100 text-stone-800 px-3 py-1.5 rounded-full">
            შენახული: {savedList.length}
          </span>
        </div>

        {savedList.length === 0 ? (
          <div className="bg-white border border-stone-200 rounded-xl p-12 text-center space-y-3">
            <p className="text-sm text-stone-500">შენახული განცხადებები ჯერ არ გაქვთ. დააჭირეთ ვარსკვლავს (☆) ნებისმიერ ბარათზე.</p>
            <Link href="/" className="inline-block text-sm font-semibold text-stone-900 underline">
              განცხადებების ნახვა
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {savedList.map((issue) => (
              <div key={issue.id} className="bg-white p-5 rounded-xl border border-stone-200 flex flex-col justify-between gap-4">
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold bg-stone-100 text-stone-800 px-2.5 py-0.5 rounded-md">
                      {issue.district}
                    </span>
                    <button
                      onClick={() => toggleSave(issue.id)}
                      className="text-amber-500 text-base cursor-pointer"
                      title="შენახულებიდან ამოშლა"
                    >
                      ★
                    </button>
                  </div>
                  <Link href={`/issues/${issue.id}`} className="block text-base font-bold text-stone-900 hover:underline">
                    {issue.title}
                  </Link>
                  <p className="text-xs text-stone-500">სტატუსი: {STATUS_CONFIG[issue.status]?.label}</p>
                </div>
                <Link href={`/issues/${issue.id}`} className="text-xs font-semibold text-stone-700 hover:text-stone-950">
                  დეტალურად →
                </Link>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  if (route === "hot") {
    const sortedByVotes = [...issues].sort((a, b) => (b.upvotes || 0) - (a.upvotes || 0));
    return (
      <div className="space-y-6">
        <div className="bg-white p-6 rounded-xl border border-stone-200 flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-stone-900">ყველაზე აქტუალური პრობლემები</h1>
            <p className="text-sm text-stone-500 mt-1">მოქალაქეების მიერ ყველაზე მეტად მხარდაჭერილი განცხადებები</p>
          </div>
          <span className="text-xs font-semibold bg-amber-50 text-amber-800 border border-amber-200 px-3 py-1.5 rounded-full">
            TOP პრიორიტეტი
          </span>
        </div>

        <div className="space-y-3">
          {sortedByVotes.map((issue, index) => (
            <div key={issue.id} className="bg-white p-5 rounded-xl border border-stone-200 flex items-center justify-between gap-4">
              <div className="flex items-start gap-4">
                <span className="text-lg font-bold text-stone-300 w-6 pt-0.5">#{index + 1}</span>
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="bg-stone-100 text-stone-700 px-2.5 py-0.5 rounded-md font-medium">{issue.district}</span>
                    <span className="text-stone-500">{issue.category || "ინფრასტრუქტურა"}</span>
                    {issue.priority === "CRITICAL" && (
                      <span className="bg-rose-50 text-rose-700 border border-rose-200 px-2 py-0.5 rounded font-semibold">
                        კრიტიკული
                      </span>
                    )}
                  </div>
                  <Link href={`/issues/${issue.id}`} className="block text-base font-semibold text-stone-900 hover:underline">
                    {issue.title}
                  </Link>
                </div>
              </div>

              <button
                onClick={() => handleUpvote(issue.id)}
                className="flex items-center gap-2 px-3.5 py-2 rounded-lg border border-stone-200 hover:border-stone-900 bg-stone-50 text-xs font-semibold text-stone-800 transition-colors shrink-0 cursor-pointer"
              >
                <span>▲ მხარდაჭერა</span>
                <span className="bg-stone-900 text-white px-2 py-0.5 rounded-md">{issue.upvotes || 0}</span>
              </button>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (route === "map") {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-xl font-bold text-stone-900">ქალაქის სექტორული რუკა</h1>
          <p className="text-sm text-stone-500">აირჩიეთ რაიონი პრობლემების სიმჭიდროვის სანახავად</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="md:col-span-2 bg-white p-6 rounded-xl border border-stone-200 grid grid-cols-2 sm:grid-cols-4 gap-3">
            {DISTRICTS.map((d) => {
              const count = issues.filter((i) => i.district === d).length;
              const isHigh = count >= 3;
              return (
                <button
                  key={d}
                  onClick={() => {
                    setSelectedDistrict(d);
                    router.push("/");
                  }}
                  className={`p-4 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between h-28 ${
                    isHigh
                      ? "bg-amber-50/70 border-amber-300 hover:border-amber-500"
                      : "bg-stone-50/70 border-stone-200 hover:border-stone-400"
                  }`}
                >
                  <span className="text-xs font-bold text-stone-900">{d}</span>
                  <div>
                    <div className="text-xl font-bold text-stone-900">{count}</div>
                    <div className="text-[11px] text-stone-500">განცხადება</div>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="bg-white p-6 rounded-xl border border-stone-200 space-y-4">
            <h2 className="font-semibold text-stone-900 text-sm">კატეგორიების მიხედვით</h2>
            <div className="space-y-2.5">
              {CATEGORIES.map((cat) => {
                const count = issues.filter((i) => i.category === cat).length;
                return (
                  <div key={cat} className="flex items-center justify-between text-xs py-1.5 border-b border-stone-100 last:border-0">
                    <span className="text-stone-600">{cat}</span>
                    <span className="font-semibold text-stone-900 bg-stone-100 px-2 py-0.5 rounded">{count}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (route === "faq") {
    const faqs = [
      {
        q: "რა ვადაში განიხილება შემოსული განცხადება?",
        a: "სტანდარტული ინფრასტრუქტურული განცხადებები მუშავდება 24-48 საათის განმავლობაში, ხოლო კრიტიკული სტატუსის მქონე ავარიული შემთხვევები გადაეცემა შესაბამის სამსახურს დაუყოვნებლივ.",
      },
      {
        q: "რას ნიშნავს მხარდაჭერის (▲) ღილაკი?",
        a: "თუ ერთსა და იმავე პრობლემას ბევრი მოქალაქე მისცემს ხმას, განცხადება ავტომატურად გადადის 'აქტუალური' გვერდის სათავეში და ენიჭება მაღალი პრიორიტეტი.",
      },
      {
        q: "როგორ შევინახო ჩემთვის საინტერესო განცხადება?",
        a: "ნებისმიერ განცხადებას დააჭირეთ ვარსკვლავის (☆) ხატულაზე და ის დაემატება 'შენახული ★' გვერდზე.",
      },
      {
        q: "ვის დავუკავშირდე გადაუდებელი შემთხვევის დროს?",
        a: "მუნიციპალური ცხელი ხაზი მუშაობს 24/7 რეჟიმში ნომერზე: 2 72 22 22.",
      },
    ];

    return (
      <div className="max-w-3xl mx-auto space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-stone-900">ხშირად დასმული კითხვები</h1>
          <p className="text-sm text-stone-500 mt-1">ინფორმაცია პორტალის მუშაობის წესებისა და ვადების შესახებ</p>
        </div>

        <div className="space-y-3">
          {faqs.map((item, idx) => (
            <div key={idx} className="bg-white p-5 rounded-xl border border-stone-200 space-y-2">
              <h2 className="text-sm font-bold text-stone-900">{item.q}</h2>
              <p className="text-sm text-stone-600 leading-relaxed">{item.a}</p>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (route === "issues" && subId) {
    const issue = issues.find((item) => item.id === Number(subId));
    if (!issue) {
      return (
        <div className="bg-white p-8 rounded-xl border border-stone-200 text-center space-y-3">
          <p className="text-sm text-stone-600">განცხადება ვერ მოიძებნა.</p>
          <Link href="/" className="text-sm font-medium underline">მთავარ გვერდზე დაბრუნება</Link>
        </div>
      );
    }

    const isSaved = savedIds.includes(issue.id);

    return (
      <div className="max-w-2xl mx-auto space-y-6">
        <div className="flex items-center justify-between gap-2">
          <Link href="/" className="text-xs font-medium text-stone-500 hover:text-stone-900">
            ← უკან სიაში დაბრუნება
          </Link>
          <div className="flex items-center gap-2">
            <button
              onClick={() => handleCopyLink(issue.id)}
              className="text-xs font-semibold px-3 py-1.5 rounded-lg border border-stone-200 bg-white hover:bg-stone-50 cursor-pointer"
            >
              {copiedId === issue.id ? "✓ ბმული დაკოპირდა" : "გაზიარება ↗"}
            </button>
            <button
              onClick={() => toggleSave(issue.id)}
              className="text-xs font-semibold px-3 py-1.5 rounded-lg border border-stone-200 bg-white hover:bg-stone-50 cursor-pointer"
            >
              {isSaved ? "★ შენახულია" : "☆ შენახვა"}
            </button>
          </div>
        </div>

        <div className="bg-white p-6 sm:p-8 rounded-xl border border-stone-200 space-y-6">
          <div className="flex items-start justify-between gap-4 border-b border-stone-100 pb-5">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="bg-stone-100 text-stone-800 font-semibold px-2.5 py-1 rounded-md">
                  {issue.district}
                </span>
                <span className="bg-stone-50 text-stone-600 border border-stone-200 px-2.5 py-1 rounded-md">
                  {issue.category || "ინფრასტრუქტურა"}
                </span>
                {issue.priority && (
                  <span className={`px-2.5 py-1 rounded-md border font-semibold ${PRIORITY_CONFIG[issue.priority]?.badge}`}>
                    {PRIORITY_CONFIG[issue.priority]?.label}
                  </span>
                )}
                <span className="text-stone-400">#{issue.id}</span>
              </div>
              <h1 className="text-xl font-bold text-stone-900 pt-1">{issue.title}</h1>
            </div>

            <span className={`text-xs font-semibold px-3 py-1 rounded-full border shrink-0 ${STATUS_CONFIG[issue.status]?.badge}`}>
              {STATUS_CONFIG[issue.status]?.label}
            </span>
          </div>

          {issue.imageUrl && (
            <div className="rounded-xl overflow-hidden border border-stone-200 bg-stone-50">
              <img src={issue.imageUrl} alt={issue.title} className="w-full max-h-80 object-cover" />
            </div>
          )}

          <div className="space-y-2">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-stone-400">პრობლემის აღწერა</h2>
            <p className="text-sm text-stone-700 leading-relaxed whitespace-pre-line">
              {issue.description || "დეტალური აღწერა მითითებული არ არის."}
            </p>
          </div>

          <div className="pt-5 border-t border-stone-100 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <button
                onClick={() => handleUpvote(issue.id)}
                className="flex items-center gap-2 px-3.5 py-1.5 rounded-lg border border-stone-300 hover:bg-stone-50 text-xs font-semibold cursor-pointer"
              >
                <span>▲ მხარდაჭერა</span>
                <span>({issue.upvotes || 0})</span>
              </button>

              <select
                value={issue.status}
                onChange={(e) => handleStatusUpdate(issue.id, e.target.value as IssueStatus)}
                className="border border-stone-300 rounded-lg px-3 py-1.5 text-xs font-medium bg-white"
              >
                <option value="OPEN">ახალი</option>
                <option value="IN_PROGRESS">მუშავდება</option>
                <option value="RESOLVED">მოგვარებული</option>
              </select>
            </div>

            <button
              onClick={() => handleDelete(issue.id, true)}
              className="text-xs text-red-600 hover:text-red-800 font-semibold cursor-pointer"
            >
              განცხადების წაშლა
            </button>
          </div>
        </div>

        <div className="bg-white p-6 sm:p-8 rounded-xl border border-stone-200 space-y-5">
          <h2 className="text-base font-bold text-stone-900">
            კომენტარები და განახლებები ({issue.comments?.length || 0})
          </h2>

          <div className="space-y-3">
            {(!issue.comments || issue.comments.length === 0) ? (
              <p className="text-xs text-stone-500">კომენტარები ჯერ არ არის. დაწერეთ პირველი შეტყობინება.</p>
            ) : (
              issue.comments.map((c) => (
                <div key={c.id} className="p-3.5 rounded-lg bg-stone-50 border border-stone-200/80 space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-stone-800">{c.author}</span>
                    <span className="text-stone-400">#{c.id}</span>
                  </div>
                  <p className="text-sm text-stone-700">{c.text}</p>
                </div>
              ))
            )}
          </div>

          <form onSubmit={(e) => handleAddComment(e, issue.id)} className="space-y-3 pt-3 border-t border-stone-100">
            <input
              type="text"
              value={commentAuthor}
              onChange={(e) => setCommentAuthor(e.target.value)}
              placeholder="თქვენი სახელი (არასავალდებულო)"
              className="w-full px-3.5 py-2 text-xs border border-stone-300 rounded-lg"
            />
            <div className="flex gap-2">
              <input
                type="text"
                required
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                placeholder="დაწერეთ კომენტარი ან სტატუსის განახლება..."
                className="flex-1 px-3.5 py-2 text-sm border border-stone-300 rounded-lg"
              />
              <button
                type="submit"
                disabled={commenting}
                className="bg-stone-900 hover:bg-stone-800 text-[#FAF9F6] text-xs font-semibold px-4 py-2 rounded-lg shrink-0"
              >
                {commenting ? "..." : "გაგზავნა"}
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  }

  if (route === "districts") {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-xl font-bold text-stone-900">რაიონები და უბნები</h1>
          <p className="text-sm text-stone-500">განცხადებების რაოდენობა და შესრულების მაჩვენებელი უბნების მიხედვით</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {DISTRICTS.map((d) => {
            const list = issues.filter((i) => i.district === d);
            const resolved = list.filter((i) => i.status === "RESOLVED").length;
            const rate = list.length > 0 ? Math.round((resolved / list.length) * 100) : 0;

            return (
              <div key={d} className="bg-white p-5 rounded-xl border border-stone-200 space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="font-bold text-stone-900">{d}</h2>
                  <span className="text-xs bg-stone-100 text-stone-700 px-2.5 py-0.5 rounded-md font-semibold">
                    {list.length} სულ
                  </span>
                </div>
                <div className="text-xs text-stone-600 flex justify-between">
                  <span>მოგვარებული:</span>
                  <span className="font-semibold text-emerald-700">{resolved} ({rate}%)</span>
                </div>
                <div className="w-full bg-stone-100 h-2 rounded-full overflow-hidden">
                  <div className="bg-emerald-600 h-full rounded-full" style={{ width: `${rate}%` }} />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  if (route === "resolved") {
    const resolvedList = issues.filter((i) => i.status === "RESOLVED");
    return (
      <div className="space-y-6">
        <div className="bg-white p-5 rounded-xl border border-stone-200 flex items-center justify-between">
          <div>
            <h1 className="text-lg font-bold text-stone-900">მოგვარებული განცხადებების არქივი</h1>
            <p className="text-xs text-stone-500">დასრულებული სამუშაოების რეესტრი</p>
          </div>
          <span className="text-xs font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200 px-3 py-1 rounded-full">
            სულ: {resolvedList.length}
          </span>
        </div>

        {resolvedList.length === 0 ? (
          <div className="bg-white border border-stone-200 rounded-xl p-12 text-center text-sm text-stone-500">
            არქივში ჩანაწერები ჯერ არ არის.
          </div>
        ) : (
          <div className="space-y-3">
            {resolvedList.map((issue) => (
              <div key={issue.id} className="bg-white p-5 rounded-xl border border-stone-200 flex items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2 text-xs">
                    <span className="bg-stone-100 text-stone-700 px-2 py-0.5 rounded font-medium">{issue.district}</span>
                    <span className="text-stone-400">{issue.category}</span>
                  </div>
                  <h2 className="text-base font-semibold text-stone-900 mt-1">{issue.title}</h2>
                </div>
                <Link href={`/issues/${issue.id}`} className="text-xs font-medium border border-stone-200 px-3 py-2 rounded-lg">
                  დეტალები
                </Link>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  if (route === "stats") {
    const total = issues.length;
    const openCount = issues.filter((i) => i.status === "OPEN").length;
    const inProgressCount = issues.filter((i) => i.status === "IN_PROGRESS").length;
    const resolvedCount = issues.filter((i) => i.status === "RESOLVED").length;

    return (
      <div className="space-y-8">
        <div>
          <h1 className="text-xl font-bold text-stone-900">სტატისტიკა და ანალიტიკა</h1>
          <p className="text-sm text-stone-500">განცხადებების განაწილება სტატუსებისა და უბნების მიხედვით</p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-white p-5 rounded-xl border border-stone-200">
            <div className="text-xs text-stone-500">სულ განცხადება</div>
            <div className="text-2xl font-bold text-stone-900 mt-1">{total}</div>
          </div>
          <div className="bg-white p-5 rounded-xl border border-stone-200">
            <div className="text-xs text-amber-700">ახალი</div>
            <div className="text-2xl font-bold text-amber-700 mt-1">{openCount}</div>
          </div>
          <div className="bg-white p-5 rounded-xl border border-stone-200">
            <div className="text-xs text-sky-700">მუშავდება</div>
            <div className="text-2xl font-bold text-sky-700 mt-1">{inProgressCount}</div>
          </div>
          <div className="bg-white p-5 rounded-xl border border-stone-200">
            <div className="text-xs text-emerald-700">მოგვარებული</div>
            <div className="text-2xl font-bold text-emerald-700 mt-1">{resolvedCount}</div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl border border-stone-200 space-y-4">
          <h2 className="text-base font-bold text-stone-900">განაწილება უბნების მიხედვით</h2>
          <div className="space-y-3">
            {DISTRICTS.map((d) => {
              const count = issues.filter((i) => i.district === d).length;
              const pct = total > 0 ? Math.round((count / total) * 100) : 0;
              return (
                <div key={d} className="space-y-1">
                  <div className="flex justify-between text-xs font-medium text-stone-700">
                    <span>{d}</span>
                    <span>{count} ({pct}%)</span>
                  </div>
                  <div className="w-full bg-stone-100 h-2 rounded-full overflow-hidden">
                    <div className="bg-stone-800 h-full rounded-full" style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  if (route === "admin") {
    const adminList = issues.filter((item) => {
      const matchText =
        item.title.toLowerCase().includes(search.toLowerCase()) ||
        item.district.toLowerCase().includes(search.toLowerCase());
      const matchStatus = statusFilter === "ALL" || item.status === statusFilter;
      return matchText && matchStatus;
    });

    return (
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-xl font-bold text-stone-900">ოპერატორის სამართავი პანელი</h1>
            <p className="text-sm text-stone-500">განცხადებების სწრაფი მოდერაცია და მართვა</p>
          </div>
          {issues.length === 0 && (
            <button
              onClick={handleSeedDemo}
              disabled={seeding}
              className="bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold px-4 py-2 rounded-lg cursor-pointer"
            >
              {seeding ? "იტვირთება..." : "+ დემო მონაცემების შევსება"}
            </button>
          )}
        </div>

        <div className="bg-white p-4 rounded-xl border border-stone-200 flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="ძიება სათაურით ან უბნით..."
            className="flex-1 px-3.5 py-2 text-sm border border-stone-300 rounded-lg"
          />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3.5 py-2 text-sm border border-stone-300 rounded-lg bg-white"
          >
            <option value="ALL">ყველა სტატუსი</option>
            <option value="OPEN">ახალი</option>
            <option value="IN_PROGRESS">მუშავდება</option>
            <option value="RESOLVED">მოგვარებული</option>
          </select>
        </div>

        <div className="bg-white rounded-xl border border-stone-200 overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-stone-200 bg-stone-50 text-xs text-stone-500 uppercase">
                <th className="py-3 px-4 font-semibold">ID</th>
                <th className="py-3 px-4 font-semibold">სათაური</th>
                <th className="py-3 px-4 font-semibold">პრიორიტეტი</th>
                <th className="py-3 px-4 font-semibold">უბანი</th>
                <th className="py-3 px-4 font-semibold">ხმები</th>
                <th className="py-3 px-4 font-semibold">სტატუსი</th>
                <th className="py-3 px-4 font-semibold text-right">მოქმედება</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {adminList.map((issue) => (
                <tr key={issue.id} className="hover:bg-stone-50/50">
                  <td className="py-3 px-4 text-stone-500">#{issue.id}</td>
                  <td className="py-3 px-4 font-medium">
                    <Link href={`/issues/${issue.id}`} className="hover:underline">{issue.title}</Link>
                  </td>
                  <td className="py-3 px-4 text-xs">
                    {issue.priority && (
                      <span className={`px-2 py-0.5 rounded border font-semibold ${PRIORITY_CONFIG[issue.priority]?.badge}`}>
                        {PRIORITY_CONFIG[issue.priority]?.label}
                      </span>
                    )}
                  </td>
                  <td className="py-3 px-4 text-stone-600">{issue.district}</td>
                  <td className="py-3 px-4 font-semibold text-stone-700">{issue.upvotes || 0}</td>
                  <td className="py-3 px-4">
                    <select
                      value={issue.status}
                      onChange={(e) => handleStatusUpdate(issue.id, e.target.value as IssueStatus)}
                      className={`text-xs font-semibold px-2.5 py-1 rounded-md border ${STATUS_CONFIG[issue.status]?.badge}`}
                    >
                      <option value="OPEN">ახალი</option>
                      <option value="IN_PROGRESS">მუშავდება</option>
                      <option value="RESOLVED">მოგვარებული</option>
                    </select>
                  </td>
                  <td className="py-3 px-4 text-right">
                    <button
                      onClick={() => handleDelete(issue.id)}
                      className="text-xs text-red-600 hover:text-red-800 font-semibold cursor-pointer"
                    >
                      წაშლა
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  const criticalIssues = issues.filter((i) => i.priority === "CRITICAL" && i.status !== "RESOLVED");

  const visibleIssues = issues
    .filter((item) => {
      const matchDist = selectedDistrict === "ALL" || item.district === selectedDistrict;
      const matchCat = selectedCategory === "ALL" || item.category === selectedCategory;
      const matchQuery =
        !homeSearch.trim() ||
        item.title.toLowerCase().includes(homeSearch.toLowerCase()) ||
        (item.description && item.description.toLowerCase().includes(homeSearch.toLowerCase()));
      return matchDist && matchCat && matchQuery;
    })
    .sort((a, b) => {
      if (sortBy === "VOTES") return (b.upvotes || 0) - (a.upvotes || 0);
      if (sortBy === "CRITICAL") {
        const rank = { CRITICAL: 3, MEDIUM: 2, LOW: 1 };
        return (rank[b.priority] || 2) - (rank[a.priority] || 2);
      }
      return b.id - a.id;
    });

  const resolvedTotal = issues.filter((i) => i.status === "RESOLVED").length;

  return (
    <div className="space-y-6">
      {criticalIssues.length > 0 && (
        <div className="bg-rose-50 border border-rose-200 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 text-xs sm:text-sm text-rose-900">
            <span className="w-2.5 h-2.5 rounded-full bg-rose-600 shrink-0"></span>
            <span>
              <strong>საგანგებო ყურადღება:</strong> დაფიქსირებულია {criticalIssues.length} კრიტიკული პრიორიტეტის პრობლემა ({criticalIssues[0].district} — {criticalIssues[0].title}).
            </span>
          </div>
          <Link
            href={`/issues/${criticalIssues[0].id}`}
            className="text-xs font-bold text-rose-800 hover:underline shrink-0"
          >
            ნახვა →
          </Link>
        </div>
      )}

      <div className="bg-white p-6 sm:p-8 rounded-2xl border border-stone-200 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2 max-w-xl">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-800 bg-emerald-50 px-2.5 py-1 rounded-full">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-600"></span>
            აქტიური მუნიციპალური მონიტორინგი
          </span>
          <h1 className="text-2xl sm:text-3xl font-bold text-stone-900 tracking-tight">
            მოქალაქეთა განცხადებების პორტალი
          </h1>
          <p className="text-sm text-stone-600 leading-relaxed">
            დააფიქსირე ინფრასტრუქტურული პრობლემა შენს უბანში, მხარი დაუჭირე სხვა მოქალაქეების განცხადებებს და აკონტროლე შესრულების პროცესი.
          </p>
        </div>

        <div className="flex items-center gap-4 shrink-0">
          <div className="bg-stone-50 border border-stone-200/80 px-4 py-3 rounded-xl text-center">
            <div className="text-2xl font-bold text-stone-900">{issues.length}</div>
            <div className="text-[11px] text-stone-500">სულ განცხადება</div>
          </div>
          <div className="bg-emerald-50/70 border border-emerald-200/80 px-4 py-3 rounded-xl text-center">
            <div className="text-2xl font-bold text-emerald-800">{resolvedTotal}</div>
            <div className="text-[11px] text-emerald-700">მოგვარებული</div>
          </div>
        </div>
      </div>

      <div className="bg-white p-4 rounded-xl border border-stone-200 space-y-3">
        <div className="flex flex-col sm:flex-row gap-2.5">
          <input
            type="text"
            value={homeSearch}
            onChange={(e) => setHomeSearch(e.target.value)}
            placeholder="სწრაფი ძიება სათაურით ან მისამართით..."
            className="flex-1 text-xs sm:text-sm border border-stone-300 rounded-lg px-3.5 py-2 focus:outline-none focus:border-stone-900"
          />

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as "NEWEST" | "VOTES" | "CRITICAL")}
            className="text-xs sm:text-sm border border-stone-300 rounded-lg px-3 py-2 bg-white"
          >
            <option value="NEWEST">დალაგება: უახლესი</option>
            <option value="VOTES">დალაგება: ყველაზე მეტი ხმით</option>
            <option value="CRITICAL">დალაგება: კრიტიკული პირველი</option>
          </select>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pt-2 border-t border-stone-100">
          <div className="text-xs font-medium text-stone-500">
            ნაჩვენებია <strong className="text-stone-900">{visibleIssues.length}</strong> განცხადება
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="text-xs sm:text-sm border border-stone-300 rounded-lg px-3 py-1.5 bg-white"
            >
              <option value="ALL">ყველა კატეგორია</option>
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>

            <select
              value={selectedDistrict}
              onChange={(e) => setSelectedDistrict(e.target.value)}
              className="text-xs sm:text-sm border border-stone-300 rounded-lg px-3 py-1.5 bg-white"
            >
              <option value="ALL">ყველა უბანი</option>
              {DISTRICTS.map((d) => (
                <option key={d} value={d}>{d}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {visibleIssues.length === 0 ? (
        <div className="bg-white border border-stone-200 rounded-xl p-12 text-center space-y-4">
          <p className="text-sm text-stone-500">
            {issues.length === 0
              ? "მონაცემთა ბაზა ამჟამად ცარიელია. შეგიძლიათ დაამატოთ განცხადება ან შეავსოთ საჩვენებელი მონაცემები."
              : "არჩეული ფილტრით განცხადებები ვერ მოიძებნა."}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <Link href="/report" className="bg-stone-900 text-white text-xs font-semibold px-4 py-2.5 rounded-lg">
              + ახალი განცხადების დამატება
            </Link>
            {issues.length === 0 && (
              <button
                onClick={handleSeedDemo}
                disabled={seeding}
                className="border border-stone-300 bg-stone-50 hover:bg-stone-100 text-stone-800 text-xs font-semibold px-4 py-2.5 rounded-lg cursor-pointer"
              >
                {seeding ? "ივსება..." : "საჩვენებელი (Demo) მონაცემების ჩატვირთვა"}
              </button>
            )}
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {visibleIssues.map((issue) => {
            const isSaved = savedIds.includes(issue.id);
            return (
              <article
                key={issue.id}
                className="bg-white rounded-xl border border-stone-200 hover:border-stone-300 transition-all flex flex-col justify-between overflow-hidden"
              >
                {issue.imageUrl && (
                  <Link href={`/issues/${issue.id}`} className="block h-44 w-full bg-stone-100 overflow-hidden">
                    <img src={issue.imageUrl} alt={issue.title} className="w-full h-full object-cover" />
                  </Link>
                )}

                <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-xs font-semibold text-stone-800 bg-stone-100 px-2.5 py-0.5 rounded-md">
                          {issue.district}
                        </span>
                        {issue.priority === "CRITICAL" && (
                          <span className="text-[11px] font-semibold bg-rose-50 text-rose-700 border border-rose-200 px-2 py-0.5 rounded-md">
                            კრიტიკული
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <span className={`inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-0.5 rounded-full border ${STATUS_CONFIG[issue.status]?.badge}`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${STATUS_CONFIG[issue.status]?.dot}`}></span>
                          {STATUS_CONFIG[issue.status]?.label}
                        </span>
                        <button
                          onClick={() => toggleSave(issue.id)}
                          className={`text-base cursor-pointer ${isSaved ? "text-amber-500" : "text-stone-300 hover:text-stone-600"}`}
                          title="შენახვა"
                        >
                          {isSaved ? "★" : "☆"}
                        </button>
                      </div>
                    </div>

                    <Link href={`/issues/${issue.id}`} className="block text-base font-bold text-stone-900 hover:underline pt-1">
                      {issue.title}
                    </Link>

                    {issue.description && (
                      <p className="text-sm text-stone-600 line-clamp-2">{issue.description}</p>
                    )}
                  </div>

                  <div className="pt-3 border-t border-stone-100 flex items-center justify-between gap-2 text-xs">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleUpvote(issue.id)}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border border-stone-200 hover:border-stone-900 bg-stone-50 font-semibold text-stone-700 cursor-pointer"
                      >
                        <span>▲</span>
                        <span>{issue.upvotes || 0}</span>
                      </button>

                      <Link
                        href={`/issues/${issue.id}`}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-stone-200 bg-white text-stone-600 hover:text-stone-900"
                      >
                        <span>💬</span>
                        <span>{issue.comments?.length || 0}</span>
                      </Link>

                      <select
                        value={issue.status}
                        onChange={(e) => handleStatusUpdate(issue.id, e.target.value as IssueStatus)}
                        className="border border-stone-200 rounded-md px-2 py-1 bg-white text-stone-700"
                      >
                        <option value="OPEN">ახალი</option>
                        <option value="IN_PROGRESS">მუშავდება</option>
                        <option value="RESOLVED">მოგვარებული</option>
                      </select>
                    </div>

                    <Link href={`/issues/${issue.id}`} className="text-stone-700 hover:text-stone-950 font-semibold">
                      დეტალურად →
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default function PortalRouterPage() {
  return (
    <Suspense fallback={<div className="text-center py-16 text-sm text-stone-500">იტვირთება...</div>}>
      <PortalContent />
    </Suspense>
  );
}