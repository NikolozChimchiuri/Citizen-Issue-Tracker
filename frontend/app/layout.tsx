import type { Metadata } from "next";
import { Plus_Jakarta_Sans, Noto_Sans_Georgian } from "next/font/google";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-jakarta",
  display: "swap",
});

const notoGeorgian = Noto_Sans_Georgian({
  subsets: ["georgian"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-georgian",
  display: "swap",
});

export const metadata: Metadata = {
  title: "თბილისის პორტალი | Tbilisi Citizen Portal",
  description: "თბილისის ინფრასტრუქტურისა და მოქალაქეთა განცხადებების პორტალი",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ka" className={`${jakarta.variable} ${notoGeorgian.variable}`}>
      <body className="min-h-screen w-full bg-[#090d16] text-slate-100 antialiased">
        {children}
      </body>
    </html>
  );
}