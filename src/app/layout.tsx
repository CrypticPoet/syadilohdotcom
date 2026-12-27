import type { Metadata } from "next";
import { Quicksand, Fredoka } from "next/font/google";
import "./globals.css";

const quicksand = Quicksand({
  variable: "--font-sans",
  subsets: ["latin"],
});

const fredoka = Fredoka({
  variable: "--font-heading",
  subsets: ["latin"],
});

import { SITE_URL } from "@/lib/travel/repository";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Syadiloh | UK Holiday Guides, Itineraries & Smart Trip Planner",
    template: "%s | Syadiloh",
  },
  description:
    "Plan your dream holiday from the UK. Explore destination guides, day-by-day itineraries, verified monthly climate tables and bespoke concierge planning.",
  openGraph: {
    siteName: "Syadiloh",
    locale: "en_GB",
    type: "website",
    title: "Syadiloh | UK Holiday Guides, Itineraries & Smart Trip Planner",
    description:
      "Explore European holiday guides, day-by-day itineraries and tailored UK trip planning powered by smart suggestions and human travel concierges.",
  },
  twitter: {
    card: "summary_large_image",
    title: "Syadiloh | UK Holiday Guides, Itineraries & Smart Trip Planner",
    description:
      "Explore European holiday guides, day-by-day itineraries and tailored UK trip planning.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${quicksand.variable} ${fredoka.variable} antialiased`}
    >
      <body className="font-sans bg-[var(--ivory)] text-[var(--vintage-grape)] min-h-screen">
        {children}
      </body>
    </html>
  );
}
