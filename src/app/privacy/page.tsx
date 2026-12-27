import type { Metadata } from "next";
import TravelNavigation from "@/components/travel/TravelNavigation";
import Footer from "@/components/common/Footer";
import { SITE_URL } from "@/lib/travel/repository";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "How Syadiloh collects, stores and uses personal information submitted through trip planners and itinerary enquiries.",
  alternates: { canonical: `${SITE_URL}/privacy` },
};

export default function PrivacyPage() {
  return (
    <div className="relative overflow-hidden">
      <TravelNavigation />
      <main className="mx-auto max-w-3xl px-5 pb-16 pt-36 md:px-8 md:pt-44">
        <h1 className="font-heading text-4xl font-semibold md:text-5xl">
          Privacy Policy
        </h1>
        <p className="mt-4 text-sm text-grape/60">
          Last updated: 27 December 2026
        </p>
        <h2 className="mt-10 font-heading text-2xl font-semibold">
          Information we collect
        </h2>
        <p className="mt-3 leading-relaxed text-grape/75">
          When you use the trip planner or submit an itinerary enquiry, we
          collect the details you choose to share—destination, departure city,
          dates, group type, budget, notes and email address—so our travel
          agents can follow up on your request.
        </p>
        <h2 className="mt-8 font-heading text-2xl font-semibold">
          How we use your data
        </h2>
        <p className="mt-3 leading-relaxed text-grape/75">
          Enquiry details are used solely to respond to and refine your holiday
          request. We do not sell personal data to third parties.
        </p>
        <h2 className="mt-8 font-heading text-2xl font-semibold">
          Your rights
        </h2>
        <p className="mt-3 leading-relaxed text-grape/75">
          You may request access to or deletion of your enquiry details at any
          time via our contact page.
        </p>
      </main>
      <Footer />
    </div>
  );
}
