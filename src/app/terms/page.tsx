import type { Metadata } from "next";
import TravelNavigation from "@/components/travel/TravelNavigation";
import Footer from "@/components/common/Footer";
import { SITE_URL } from "@/lib/travel/repository";

export const metadata: Metadata = {
  title: "Terms of Service",
  description:
    "Terms governing destination guides, sample itineraries and bespoke travel enquiry requests on Syadiloh.",
  alternates: { canonical: `${SITE_URL}/terms` },
};

export default function TermsPage() {
  return (
    <div className="relative overflow-hidden">
      <TravelNavigation />
      <main className="mx-auto max-w-3xl px-5 pb-16 pt-36 md:px-8 md:pt-44">
        <h1 className="font-heading text-4xl font-semibold md:text-5xl">
          Terms of Service
        </h1>
        <p className="mt-4 text-sm text-grape/60">
          Last updated: 27 December 2026
        </p>
        <h2 className="mt-10 font-heading text-2xl font-semibold">
          Planning inspiration, not confirmed bookings
        </h2>
        <p className="mt-3 leading-relaxed text-grape/75">
          Destination guides, climate averages and sample itineraries on
          Syadiloh are editorial planning aids. Submitting an enquiry requests
          a follow-up from our team and does not create a reservation or take
          payment.
        </p>
        <h2 className="mt-8 font-heading text-2xl font-semibold">
          Verify travel details
        </h2>
        <p className="mt-3 leading-relaxed text-grape/75">
          Opening hours, entry requirements, local taxes and transport schedules
          can change. Always confirm current details with official sources and
          your travel agent before committing to a booking.
        </p>
      </main>
      <Footer />
    </div>
  );
}
