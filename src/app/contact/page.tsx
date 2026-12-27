import type { Metadata } from "next";
import Link from "next/link";
import TravelNavigation from "@/components/travel/TravelNavigation";
import Footer from "@/components/common/Footer";
import { SITE_URL } from "@/lib/travel/repository";

export const metadata: Metadata = {
  title: "Contact Syadiloh",
  description:
    "Get in touch with the Syadiloh team about bespoke UK holiday itineraries, guide corrections or travel planning enquiries.",
  alternates: { canonical: `${SITE_URL}/contact` },
};

export default function ContactPage() {
  return (
    <div className="relative overflow-hidden">
      <TravelNavigation />
      <main className="mx-auto max-w-3xl px-5 pb-16 pt-36 md:px-8 md:pt-44">
        <h1 className="font-heading text-4xl font-semibold md:text-5xl">
          Contact Syadiloh
        </h1>
        <p className="mt-6 text-lg leading-relaxed text-grape/80">
          Planning a holiday from the UK or spotted something in a guide that
          needs updating? Send us an itinerary enquiry from any destination
          page, or message the team on WhatsApp.
        </p>
        <div className="mt-8 rounded-3xl border border-grape/10 bg-white p-6">
          <h2 className="font-heading text-xl font-semibold">WhatsApp</h2>
          <p className="mt-2 text-grape/75">
            Speak directly with our travel planning desk:
          </p>
          <a
            href="https://wa.me/447511111951"
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 inline-flex items-center rounded-full bg-coral px-6 py-3 font-semibold text-white hover:bg-salmon"
          >
            Chat on WhatsApp
          </a>
        </div>
        <p className="mt-8 leading-relaxed text-grape/75">
          Prefer to browse first? Start at our{" "}
          <Link href="/holidays" className="underline underline-offset-4">
            holidays directory
          </Link>{" "}
          or check{" "}
          <a
            href="https://www.sthgilf.com/flights"
            className="underline underline-offset-4"
          >
            UK flight guides on sthgilf.com
          </a>
          .
        </p>
      </main>
      <Footer />
    </div>
  );
}
