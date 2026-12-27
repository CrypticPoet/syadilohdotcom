import type { Metadata } from "next";
import Link from "next/link";
import TravelNavigation from "@/components/travel/TravelNavigation";
import Footer from "@/components/common/Footer";
import { EDITORIAL_GUIDES } from "@/lib/travel/editorial-guides";
import { getPageSummaries, SITE_URL } from "@/lib/travel/repository";

export const metadata: Metadata = {
  title: "Travel Guides, Comparisons & Itineraries | Syadiloh",
  description:
    "Browse data-backed destination comparisons, GBP trip budgets, UK school-holiday weather guides and day-by-day city itineraries.",
  alternates: { canonical: `${SITE_URL}/guides` },
};

export default async function GuidesIndex() {
  const itineraries = await getPageSummaries(24, 0, "itinerary");
  return (
    <div className="relative overflow-hidden">
      <TravelNavigation />
      <main className="mx-auto max-w-5xl px-5 pb-16 pt-36 md:px-8 md:pt-44">
        <h1 className="font-heading text-4xl font-semibold md:text-5xl">
          Travel guides &amp; itineraries
        </h1>
        <p className="mt-5 max-w-2xl text-lg leading-relaxed text-grape/75">
          Side-by-side destination comparisons, UK budget breakdowns and
          day-by-day city itineraries backed by verified NASA climate averages.
        </p>

        <section className="mt-12">
          <h2 className="font-heading text-2xl font-semibold">
            Comparison &amp; planning guides
          </h2>
          <div className="mt-6 grid gap-5 sm:grid-cols-2">
            {EDITORIAL_GUIDES.map((g) => (
              <Link
                key={g.slug}
                href={g.path}
                className="rounded-3xl border border-coral/20 bg-white p-6 transition hover:-translate-y-0.5 hover:shadow-md"
              >
                <p className="text-xs font-bold uppercase tracking-widest text-coral">
                  {g.eyebrow}
                </p>
                <h3 className="mt-2 font-heading text-xl font-semibold">
                  {g.title}
                </h3>
                <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-grape/70">
                  {g.summary}
                </p>
              </Link>
            ))}
          </div>
        </section>

        <section className="mt-14">
          <h2 className="font-heading text-2xl font-semibold">
            Day-by-day city itineraries
          </h2>
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {itineraries.map((item) => (
              <Link
                key={item.path}
                href={item.path}
                className="rounded-3xl border border-grape/10 bg-white p-6 transition hover:-translate-y-0.5 hover:shadow-md"
              >
                <p className="text-xs font-bold uppercase tracking-widest text-grape/50">
                  {item.country}
                </p>
                <h3 className="mt-2 font-heading text-xl font-semibold">
                  {item.title.replace(": a relaxed itinerary", "")}
                </h3>
                <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-grape/70">
                  {item.description}
                </p>
              </Link>
            ))}
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
