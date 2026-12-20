"use client";

import React from "react";
import Link from "next/link";
import { ArrowLeft, Shield, MapPin, Users, CheckCircle2 } from "lucide-react";

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-[#0a0a0a] text-gray-100">
      {/* ჰედერი (იგივე სტილში, რაც მთავარ გვერდზეა) */}
      <header className="sticky top-0 z-50 border-b border-white/10 bg-[#0a0a0a]/90 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <Link href="/home" className="flex items-center gap-2.5">
            <span className="w-3 h-3 rounded-full bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.7)]" />
            <span className="font-bold text-lg tracking-tight text-white">
              Tbilisi 360
            </span>
            <span className="text-gray-500 text-sm hidden sm:inline">| About</span>
          </Link>

          <Link
            href="/home"
            className="flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 hover:bg-white/20 text-sm font-medium text-white transition"
          >
            <ArrowLeft className="w-4 h-4" />
            მთავარზე დაბრუნება
          </Link>
        </div>
      </header>

      {/* მთავარი კონტენტი */}
      <main className="max-w-4xl mx-auto px-6 py-16 space-y-12">
        <section className="space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-medium">
            ჩვენს შესახებ
          </div>
          <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-white">
            რატომ შევქმენით <span className="text-emerald-400">Tbilisi 360</span>?
          </h1>
          <p className="text-gray-400 text-lg leading-relaxed">
            Tbilisi 360 არის მოქალაქეების მიერ შექმნილი პლატფორმა, რომლის მთავარი
            მიზანია თბილისში არსებული ინფრასტრუქტურული და ყოველდღიური პრობლემების
            სწრაფი დაფიქსირება, ვიზუალიზაცია და მათი მოგვარების ხელშეწყობა.
          </p>
        </section>

        {/* ბარათები */}
        <section className="grid sm:grid-cols-2 gap-6">
          <div className="p-6 rounded-2xl bg-white/[0.03] border border-white/10 space-y-3">
            <MapPin className="w-6 h-6 text-emerald-400" />
            <h2 className="text-xl font-semibold text-white">ზუსტი ლოკაცია</h2>
            <p className="text-gray-400 text-sm leading-relaxed">
              ნებისმიერი პრობლემის დამატებისას შეგიძლიათ მიუთითოთ ზუსტი მისამართი
              და ნახოთ ქალაქში არსებული ყველა საკითხი ინტერაქტიულ რუკაზე.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-white/[0.03] border border-white/10 space-y-3">
            <Users className="w-6 h-6 text-emerald-400" />
            <h2 className="text-xl font-semibold text-white">საზოგადოების ჩართულობა</h2>
            <p className="text-gray-400 text-sm leading-relaxed">
              მოქალაქეებს შეუძლიათ მხარი დაუჭირონ პრიორიტეტულ პრობლემებს, დაამატონ
              ფოტოები და თვალი ადევნონ მათი მოგვარების სტატუსს.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-white/[0.03] border border-white/10 space-y-3">
            <Shield className="w-6 h-6 text-emerald-400" />
            <h2 className="text-xl font-semibold text-white">უსაფრთხოება და გამჭვირვალობა</h2>
            <p className="text-gray-400 text-sm leading-relaxed">
              ავტორიზაცია ხდება უსაფრთხოდ Google-ის ანგარიშით. ყველა შეტყობინება
              საჯაროა, რათა ქალაქის პრობლემები ყველასთვის ხილული იყოს.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-white/[0.03] border border-white/10 space-y-3">
            <CheckCircle2 className="w-6 h-6 text-emerald-400" />
            <h2 className="text-xl font-semibold text-white">რეალური შედეგი</h2>
            <p className="text-gray-400 text-sm leading-relaxed">
              სტატისტიკისა და სტატუსების სისტემა გვეხმარება ვნახოთ, რამდენი
              პრობლემა მოგვარდა და რომელი უბანი საჭიროებს მეტ ყურადღებას.
            </p>
          </div>
        </section>

        {/* ბოლო ბლოკი */}
        <section className="p-8 rounded-2xl bg-gradient-to-br from-emerald-500/10 to-transparent border border-emerald-500/20 text-center space-y-4">
          <h2 className="text-2xl font-bold text-white">
            გავხადოთ თბილისი უკეთესი ქალაქი ერთად
          </h2>
          <p className="text-gray-400 max-w-xl mx-auto text-sm">
            შენიშნე პრობლემა შენს უბანში? დაამატე შეტყობინება რამდენიმე წამში.
          </p>
          <div className="pt-2">
            <Link
              href="/home"
              className="inline-flex items-center justify-center px-6 py-3 rounded-full bg-white text-black font-semibold text-sm hover:bg-gray-200 transition"
            >
              პორტალზე გადასვლა
            </Link>
          </div>
        </section>
      </main>
    </div>
  );
}