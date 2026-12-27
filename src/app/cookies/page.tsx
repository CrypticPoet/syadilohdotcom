import type { Metadata } from "next";
import TravelNavigation from "@/components/travel/TravelNavigation";
import Footer from "@/components/common/Footer";
import { SITE_URL } from "@/lib/travel/repository";

export const metadata: Metadata = {
  title: "Cookie Policy",
  description:
    "How Syadiloh uses essential browser storage and cookies to operate the trip planner and website reliably.",
  alternates: { canonical: `${SITE_URL}/cookies` },
};

export default function CookiesPage() {
  return (
    <div className="relative overflow-hidden">
      <TravelNavigation />
      <main className="mx-auto max-w-3xl px-5 pb-16 pt-36 md:px-8 md:pt-44">
        <h1 className="font-heading text-4xl font-semibold md:text-5xl">
          Cookie Policy
        </h1>
        <p className="mt-4 text-sm text-grape/60">
          Last updated: 27 December 2026
        </p>
        <p className="mt-6 leading-relaxed text-grape/75">
          Syadiloh uses strictly necessary cookies and session storage solely
          to keep the site and trip planner functioning
          securely. We do not currently run third-party advertising trackers.
        </p>
        <p className="mt-4 leading-relaxed text-grape/75">
          You can clear or block cookies through your browser settings at any
          time. Blocking essential cookies may affect interactive forms or
          sign-in flows.
        </p>
      </main>
      <Footer />
    </div>
  );
}
