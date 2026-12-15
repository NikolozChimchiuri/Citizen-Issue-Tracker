import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "თბილისი • მოქალაქეთა პორტალი",
  description: "მუნიციპალური პრობლემების აღრიცხვისა და მონიტორინგის ერთიანი სისტემა",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ka">
      <body className="min-h-screen flex flex-col bg-[#FAF9F6] text-stone-900 antialiased">
        <nav className="bg-[#FAF9F6]/95 backdrop-blur-md border-b border-stone-200 sticky top-0 z-20">
          <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between gap-4">
            <Link href="/" className="flex items-center gap-2.5 shrink-0">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-600"></span>
              <span className="font-bold text-stone-900 tracking-tight text-base">
                თბილისი <span className="text-stone-400 font-normal">| პორტალი</span>
              </span>
            </Link>

            <div className="flex items-center gap-3.5 text-xs sm:text-sm font-medium overflow-x-auto py-1">
              <Link href="/" className="text-stone-600 hover:text-stone-950 transition-colors whitespace-nowrap">
                ყველა
              </Link>
              <Link href="/hot" className="text-stone-600 hover:text-stone-950 transition-colors whitespace-nowrap">
                აქტუალური
              </Link>
              <Link href="/saved" className="text-stone-600 hover:text-stone-950 transition-colors whitespace-nowrap">
                შენახული
              </Link>
              <Link href="/districts" className="text-stone-600 hover:text-stone-950 transition-colors whitespace-nowrap">
                უბნები
              </Link>
              <Link href="/map" className="text-stone-600 hover:text-stone-950 transition-colors whitespace-nowrap">
                რუკა
              </Link>
              <Link href="/resolved" className="text-stone-600 hover:text-stone-950 transition-colors whitespace-nowrap">
                არქივი
              </Link>
              <Link href="/stats" className="text-stone-600 hover:text-stone-950 transition-colors whitespace-nowrap">
                სტატისტიკა
              </Link>
              <Link href="/faq" className="text-stone-600 hover:text-stone-950 transition-colors whitespace-nowrap">
                კითხვები
              </Link>
              <Link href="/admin" className="text-stone-600 hover:text-stone-950 transition-colors whitespace-nowrap">
                მართვა
              </Link>
              <Link
                href="/report"
                className="bg-stone-900 hover:bg-stone-800 text-[#FAF9F6] px-4 py-2 rounded-lg shadow-xs transition-all whitespace-nowrap"
              >
                + დამატება
              </Link>
            </div>
          </div>
        </nav>

        <main className="max-w-6xl w-full mx-auto px-4 py-8 flex-1">{children}</main>

        <footer className="border-t border-stone-200 bg-white/60 py-6 mt-12">
          <div className="max-w-6xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-stone-500">
            <span>© 2026 მოქალაქეთა განცხადებების პორტალი • თბილისი</span>
            <div className="flex items-center gap-4">
              <Link href="/faq" className="hover:text-stone-900">დახმარება</Link>
              <Link href="/stats" className="hover:text-stone-900">ანალიტიკა</Link>
              <Link href="/admin" className="hover:text-stone-900">ადმინისტრირება</Link>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}