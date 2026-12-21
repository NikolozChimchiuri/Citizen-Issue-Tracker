import type { Metadata } from "next";
import { Outfit, Noto_Sans_Georgian } from "next/font/google";
import { ClerkProvider } from "@clerk/nextjs";
import { Toaster } from "sonner";
import { Analytics } from "@vercel/analytics/react";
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
  title: "Tbilisi 360 | თბილისი 360",
  description: "Tbilisi urban environment, cleanup, and citizen issue tracking portal",
  icons: {
    icon: [
      { url: "/logo.jpg", type: "image/jpeg" },
    ],
    shortcut: "/logo.jpg",
    apple: "/logo.jpg",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ClerkProvider>
      <html lang="en" className={`${outfit.variable} ${notoGeorgian.variable}`}>
        <head>
          <link rel="icon" href="/logo.jpg" type="image/jpeg" />
          <link rel="apple-touch-icon" href="/logo.jpg" />
        </head>
        <body className="min-h-screen w-full bg-[#121110] text-[#f3f2ee] antialiased">
          {children}
          <Toaster position="bottom-right" richColors theme="dark" />
          <Analytics />
        </body>
      </html>
    </ClerkProvider>
  );
}