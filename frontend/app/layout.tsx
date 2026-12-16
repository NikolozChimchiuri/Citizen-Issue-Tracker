import type { Metadata } from "next";
import { Outfit, Noto_Sans_Georgian } from "next/font/google";
import "./globals.css";

const outfit = Outfit({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-outfit",
  display: "swap",
});

const notoGeorgian = Noto_Sans_Georgian({
  subsets: ["georgian"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-georgian",
  display: "swap",
});

export const metadata: Metadata = {
  title: "იზრუნე თბილისზე | Care Tbilisi",
  description: "თბილისის ეკოლოგიის, დასუფთავებისა და ურბანული გარემოს მონიტორინგის პორტალი",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ka" className={`${outfit.variable} ${notoGeorgian.variable}`}>
      <body className="min-h-screen w-full bg-[#121110] text-[#f3f2ee] antialiased">
        {children}
      </body>
    </html>
  );
}