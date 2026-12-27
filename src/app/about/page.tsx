import type { Metadata } from "next";
import Link from "next/link";
import TravelNavigation from "@/components/travel/TravelNavigation";
import Footer from "@/components/common/Footer";
import { SITE_URL } from "@/lib/travel/repository";

export const metadata: Metadata = {
  title: "About Syadiloh",
  description:
    "Syadiloh ('holidays' backwards) pairs smart trip planning with human travel concierges to shape thoughtful UK holidays and itineraries.",
  alternates: { canonical: `${SITE_URL}/about` },
};

export default function AboutPage() {
  return (
    <div className="relative overflow-hidden">
      <TravelNavigation />
      <main className="mx-auto max-w-3xl px-5 pb-16 pt-36 md:px-8 md:pt-44">
        <h1 className="font-heading text-4xl font-semibold md:text-5xl">
          Holidays, shaped around you.
        </h1>
        <p className="mt-6 text-lg leading-relaxed text-grape/80">
          <strong>Syadiloh</strong> (“holidays” spelled backwards) helps UK
          travellers turn rough trip ideas into realistic, well-paced
          itineraries—combining structured destination research with real human
          travel concierges.
        </p>
        <h2 className="mt-10 font-heading text-2xl font-semibold">
          How our guides are built
        </h2>
        <p className="mt-4 leading-relaxed text-grape/75">
          Every city guide and itinerary uses original editorial advice
          paired with verified public datasets—Wikidata coordinates and NASA
          POWER 2001–2020 regional climate averages—so seasonal planning relies
          on real numbers rather than vague blurbs.
        </p>
        <p className="mt-4 leading-relaxed text-grape/75">
          For UK flight planning guides—routes, distances, airports and flight
          times—visit our sister site{" "}
          <a
            href="https://www.sthgilf.com"
            className="font-semibold text-coral underline underline-offset-4"
          >
            sthgilf.com
          </a>{" "}
          (“flights” backwards).
        </p>
        <h2 className="mt-10 font-heading text-2xl font-semibold">
          Ready to start?
        </h2>
        <p className="mt-4 leading-relaxed text-grape/75">
          Explore our{" "}
          <Link href="/holidays" className="underline underline-offset-4">
            destination guides
          </Link>{" "}
          or reach out via our{" "}
          <Link href="/contact" className="underline underline-offset-4">
            contact page
          </Link>
          .
        </p>
      </main>
      <Footer />
    </div>
  );
}
