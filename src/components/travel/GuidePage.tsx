import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Calendar,
  ChevronRight,
  Compass,
  Footprints,
  Heart,
  MapPin,
  Plane,
  Users,
} from "lucide-react";
import type { PublishedPage, PageSummary } from "@/lib/travel/types";
import { SITE_URL } from "@/lib/travel/repository";
import { DESTINATION_DEPTH } from "@/lib/travel/depth";
import {
  buildTravelFaqs,
  buildTravelMetadata,
  getClimateInsights,
  getCouplesQuietWindows,
  getSchoolHolidayWindows,
  getUkFlightGuideUrl,
} from "@/lib/travel/seo";
import TravelNavigation from "./TravelNavigation";
import ClimateTable from "./ClimateTable";
import HolidayChat from "./HolidayChat";
import TravelCard from "./TravelCard";
import Footer from "@/components/common/Footer";

export default function GuidePage({
  page,
  related,
  variants,
}: {
  page: PublishedPage;
  related: PageSummary[];
  variants: PageSummary[];
}) {
  const { content: p } = page;
  const d = p.destination;
  const countryName = d.country.charAt(0).toUpperCase() + d.country.slice(1);
  const base = d.kind === "country" ? `/holidays/${d.id}` : `/holidays/${d.country}/${d.id}`;
  const isFamily = p.type === "family";
  const isCouples = p.type === "couples";
  const isItinerary = p.type === "itinerary";
  const isCountry = p.type === "country";
  const isCity = p.type === "destination";

  const seo = buildTravelMetadata(page);
  const faqs = buildTravelFaqs(page);
  const insights = getClimateInsights(p.climate);
  const schoolWindows = getSchoolHolidayWindows(p.climate);
  const quietWindows = getCouplesQuietWindows(p.climate);
  const depth = DESTINATION_DEPTH[d.id];
  const flightGuideUrl = getUkFlightGuideUrl(d.id);
  const itineraryVariant = variants.find((v) => v.type === "itinerary");
  const baseVariant = variants.find((v) => v.type === "destination" || v.type === "country");

  const Icon = isFamily ? Users : isCouples ? Heart : Compass;
  const breadcrumbs = [
    { name: "Holidays", path: "/holidays" },
    { name: countryName, path: `/holidays/${d.country}` },
    ...(d.kind === "country" ? [] : [{ name: d.name, path: base }]),
  ];

  const jsonLd: Record<string, unknown>[] = [
    {
      "@context": "https://schema.org",
      "@type": isItinerary ? "Article" : "WebPage",
      ...(isItinerary ? { headline: seo.title } : { name: seo.title }),
      description: seo.description,
      url: `${SITE_URL}${page.path}`,
      dateModified: page.updatedAt,
      inLanguage: "en-GB",
      image: d.image.url,
      publisher: { "@type": "Organization", name: "Syadiloh", url: SITE_URL },
      about: {
        "@type": "Place",
        name: d.name,
        sameAs: p.geography.source.url,
      },
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: breadcrumbs.map((b, i) => ({
        "@type": "ListItem",
        position: i + 1,
        name: b.name,
        item: `${SITE_URL}${b.path}`,
      })),
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: faqs.map((faq) => ({
        "@type": "Question",
        name: faq.question,
        acceptedAnswer: { "@type": "Answer", text: faq.answer },
      })),
    },
  ];

  if (isItinerary) {
    const tripDays = d.days.slice(0, p.days || d.days.length);
    jsonLd.push({
      "@context": "https://schema.org",
      "@type": "ItemList",
      name: `${tripDays.length}-day ${d.name} itinerary`,
      itemListElement: tripDays.map((day, idx) => ({
        "@type": "ListItem",
        position: idx + 1,
        name: `Day ${idx + 1}: ${day.title}`,
        description: `${day.morning} ${day.afternoon} ${day.evening}`,
      })),
    });
  }

  const tocLinks: [string, string][] = isCountry
    ? [
        ["#explore", "Compare destinations"],
        ["#where-to-stay", "Choosing your base"],
        ["#faqs", "FAQs"],
        ["#sources", "Sources"],
      ]
    : isFamily
      ? [
          ["#family-tips", "Family planning tips"],
          ["#age-guide", "Pacing by age"],
          ...(schoolWindows.length ? [["#school-holidays", "School-holiday weather"] as [string, string]] : []),
          ["#faqs", "Family FAQs"],
        ]
      : isCouples
        ? [
            ["#couples-tips", "For the two of you"],
            ...(quietWindows.length ? [["#quiet-months", "Quieter shoulder months"] as [string, string]] : []),
            ["#evening-pace", "Stays & evening rhythm"],
            ["#faqs", "Couples FAQs"],
          ]
        : isItinerary
          ? [
              ["#itinerary", `${p.days || d.days.length}-day schedule`],
              ["#logistics", "Pacing & logistics"],
              ["#faqs", "Itinerary FAQs"],
            ]
          : [
              ["#explore", "Top experiences"],
              ["#where-to-stay", "Where to stay"],
              ["#climate", "Best time to visit"],
              ["#faqs", "FAQs"],
            ];

  const heroSubtitle = isItinerary
    ? `Day-by-day route and practical pacing for UK travellers.`
    : isFamily
      ? `Child-friendly pacing, practical bases and school-holiday planning.`
      : isCouples
        ? `Unhurried neighbourhoods, quieter months and slow-travel ideas.`
        : isCountry
          ? `Compare regions, seasonal timing and holiday styles across ${d.name}.`
          : `Where to stay, when to go and practical UK planning advice.`;

  const heroTitle = isItinerary
    ? `${p.days || d.days.length} days in ${d.name} itinerary`
    : isFamily
      ? `Family holidays in ${d.name}`
      : isCouples
        ? `${d.name} holidays for couples`
        : `${d.name} holidays`;

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <div className="relative overflow-hidden">
        <TravelNavigation />
        <header className="relative mx-auto grid max-w-7xl gap-8 px-5 pb-12 pt-32 md:px-8 md:pt-40 lg:grid-cols-[1.05fr_0.95fr] lg:gap-12 lg:pb-20">
          <div className="flex flex-col justify-center">
            <nav
              aria-label="Breadcrumb"
              className="mb-8 flex flex-wrap items-center gap-2 text-xs font-semibold text-grape/55"
            >
              {breadcrumbs.map((b, i) => (
                <span key={b.path} className="inline-flex items-center gap-2">
                  {i ? <ChevronRight size={12} /> : null}
                  <Link href={b.path} className="hover:text-coral">
                    {b.name}
                  </Link>
                </span>
              ))}
              {isFamily || isCouples || isItinerary ? (
                <span className="inline-flex items-center gap-2">
                  <ChevronRight size={12} />
                  {isItinerary
                    ? `${p.days} days`
                    : isFamily
                      ? "Family"
                      : "Couples"}
                </span>
              ) : null}
            </nav>

            <span className="mb-5 inline-flex items-center gap-2 self-start rounded-full border border-periwinkle/30 bg-periwinkle/15 px-4 py-2 text-xs font-bold uppercase tracking-[0.13em]">
              <Icon size={15} />
              {isItinerary
                ? "Day-by-day route · 2027"
                : isFamily
                  ? "Family travel guide · 2027"
                  : isCouples
                    ? "Couples escape guide · 2027"
                    : "UK destination guide · 2027"}
            </span>

            <h1 className="max-w-2xl font-heading text-5xl font-semibold leading-[1.07] tracking-tight md:text-6xl">
              {heroTitle}
            </h1>
            <p className="mt-3 font-heading text-xl font-medium text-coral md:text-2xl">
              {heroSubtitle}
            </p>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-grape/75 md:text-lg">
              {isFamily
                ? d.family.intro
                : isCouples
                  ? d.couples.intro
                  : isItinerary
                    ? `A balanced ${p.days || d.days.length}-day structure for ${d.name} designed to group sights logically and keep evenings relaxed.`
                    : d.summary}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <a
                href="#request-itinerary"
                className="inline-flex items-center gap-2 rounded-full bg-coral px-6 py-3.5 font-bold text-white shadow-sm transition hover:bg-salmon"
              >
                Plan my {d.name} trip
                <ArrowUpRight size={18} />
              </a>
              {flightGuideUrl ? (
                <a
                  href={flightGuideUrl}
                  className="inline-flex items-center gap-2 text-sm font-semibold underline decoration-periwinkle underline-offset-4 hover:text-coral"
                >
                  <Plane size={16} />
                  UK flights to {d.name}
                </a>
              ) : (
                <a
                  href={tocLinks[0][0]}
                  className="inline-flex items-center gap-2 text-sm font-semibold"
                >
                  {tocLinks[0][1]}
                  <ArrowRight size={16} />
                </a>
              )}
            </div>
          </div>

          <figure className="relative min-h-80 overflow-hidden rounded-[2.5rem] bg-periwinkle/20 shadow-sm md:min-h-[490px]">
            <Image
              src={d.image.url}
              alt={`${d.name}${d.kind !== "country" ? `, ${countryName}` : ""} holiday destination`}
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-grape/60 via-transparent to-transparent" />
            <figcaption className="absolute bottom-5 left-5 right-5 flex items-center justify-between gap-4 text-xs text-white">
              <span className="flex items-center gap-1.5 font-semibold">
                <MapPin size={14} />
                {d.name}
                {d.kind !== "country" ? `, ${countryName}` : ""}
              </span>
              <a
                href={d.image.creditUrl}
                className="max-w-[55%] text-right text-white/85 underline decoration-white/40 underline-offset-4"
              >
                {d.image.credit} · {d.image.licence}
              </a>
            </figcaption>
          </figure>
        </header>

        <main className="mx-auto max-w-7xl px-5 md:px-8">
          <div className="grid gap-4 rounded-3xl border border-white bg-white/65 p-6 md:grid-cols-3 md:p-8">
            <div className="flex gap-3">
              <Compass className="mt-1 shrink-0 text-coral" size={20} />
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-grape/50">
                  {isFamily ? "Best family style" : isCouples ? "Couple vibe" : "A lovely fit for"}
                </p>
                <p className="mt-2 text-sm font-semibold leading-relaxed">
                  {isFamily
                    ? `Unhurried ${d.name} breaks suited to mixed-age days and flexible dining.`
                    : isCouples
                      ? `Walkable evenings, local food and calmer shoulder-season stays in ${d.name}.`
                      : d.bestFor}
                </p>
              </div>
            </div>
            <div className="flex gap-3">
              <Footprints className="mt-1 shrink-0 text-coral" size={20} />
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-grape/50">
                  The right pace
                </p>
                <p className="mt-2 text-sm font-semibold leading-relaxed">
                  {isItinerary
                    ? `${p.days || d.days.length} structured days with built-in buffer time.`
                    : d.pace}
                </p>
              </div>
            </div>
            <div className="flex gap-3">
              <Calendar className="mt-1 shrink-0 text-coral" size={20} />
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-grape/50">
                  Quick climate snapshot
                </p>
                <p className="mt-2 text-sm font-semibold leading-relaxed">
                  {insights
                    ? `${insights.coolest.temp.toFixed(0)}°C (${insights.coolest.month}) to ${insights.warmest.temp.toFixed(0)}°C (${insights.warmest.month}) · driest ${insights.driest.month}`
                    : `Regional climates vary—compare individual ${d.name} destinations below.`}
                </p>
              </div>
            </div>
          </div>

          <div className="grid gap-12 py-14 lg:grid-cols-[1fr_260px] lg:gap-14">
            <div className="min-w-0 space-y-14">
              {isCountry && (
                <>
                  <section id="explore">
                    <p className="text-xs font-bold uppercase tracking-widest text-grape/50">
                      Compare regions side by side
                    </p>
                    <h2 className="mt-2 font-heading text-3xl font-semibold">
                      Find your corner of {d.name}
                    </h2>
                    <div className="mt-6 grid gap-4 sm:grid-cols-2">
                      {p.children.map((child) => (
                        <Link
                          key={child.id}
                          href={`/holidays/${child.country}/${child.id}`}
                          className="group rounded-3xl border border-grape/5 bg-white p-6"
                        >
                          <h3 className="flex items-center justify-between gap-4 font-heading text-2xl font-semibold">
                            {child.name}
                            <ArrowUpRight size={18} className="text-coral" />
                          </h3>
                          <p className="mt-3 text-sm font-semibold">
                            {child.bestFor}
                          </p>
                          <p className="mt-3 text-sm leading-relaxed text-grape/70">
                            {child.summary}
                          </p>
                        </Link>
                      ))}
                    </div>
                  </section>

                  <section id="where-to-stay">
                    <h2 className="font-heading text-3xl font-semibold">
                      Which part of {d.name} matches your holiday?
                    </h2>
                    <p className="mt-4 leading-relaxed text-grape/75">
                      {d.gettingAround}
                    </p>
                    <div className="mt-6 overflow-x-auto rounded-3xl border border-grape/10 bg-white">
                      <table className="w-full min-w-[500px] text-left text-sm">
                        <caption className="sr-only">
                          Destination comparison for {d.name}
                        </caption>
                        <thead className="bg-periwinkle/15">
                          <tr>
                            <th scope="col" className="p-4">Destination</th>
                            <th scope="col" className="p-4">The feel</th>
                            <th scope="col" className="p-4">Keep in mind</th>
                          </tr>
                        </thead>
                        <tbody>
                          {d.areas.map((a) => (
                            <tr key={a.name} className="border-t border-grape/5">
                              <th scope="row" className="p-4 font-semibold">{a.name}</th>
                              <td className="p-4 text-grape/75">{a.character}</td>
                              <td className="p-4 text-grape/75">{a.consider}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </section>
                </>
              )}

              {isCity && (
                <>
                  <section id="explore">
                    <p className="text-xs font-bold uppercase tracking-widest text-grape/50">
                      Highlights worth slowing down for
                    </p>
                    <h2 className="mt-2 font-heading text-3xl font-semibold">
                      What makes {d.name} special
                    </h2>
                    <div className="mt-6 grid gap-4 sm:grid-cols-2">
                      {d.experiences.map((e, i) => (
                        <article
                          key={e.name}
                          className="rounded-3xl border border-grape/5 bg-white p-6"
                        >
                          <p className="font-heading text-3xl text-periwinkle">
                            0{i + 1}
                          </p>
                          <h3 className="mt-3 font-heading text-xl font-semibold">
                            {e.name}
                          </h3>
                          <p className="mt-3 text-sm leading-relaxed text-grape/75">
                            {e.description}
                          </p>
                        </article>
                      ))}
                    </div>
                  </section>

                  <section id="where-to-stay">
                    <h2 className="font-heading text-3xl font-semibold">
                      Where to stay in {d.name}
                    </h2>
                    <p className="mt-4 leading-relaxed text-grape/75">
                      {d.gettingAround}
                    </p>
                    <div className="mt-6 overflow-x-auto rounded-3xl border border-grape/10 bg-white">
                      <table className="w-full min-w-[500px] text-left text-sm">
                        <caption className="sr-only">
                          Neighbourhood comparison for {d.name}
                        </caption>
                        <thead className="bg-periwinkle/15">
                          <tr>
                            <th scope="col" className="p-4">Area</th>
                            <th scope="col" className="p-4">Atmosphere</th>
                            <th scope="col" className="p-4">Plan ahead for</th>
                          </tr>
                        </thead>
                        <tbody>
                          {d.areas.map((a) => (
                            <tr key={a.name} className="border-t border-grape/5">
                              <th scope="row" className="p-4 font-semibold">{a.name}</th>
                              <td className="p-4 text-grape/75">{a.character}</td>
                              <td className="p-4 text-grape/75">{a.consider}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </section>

                  {p.climate ? <ClimateTable climate={p.climate} name={d.name} /> : null}

                  {depth && (
                    <section id="uk-practicalities" className="space-y-6">
                      <h2 className="font-heading text-3xl font-semibold">
                        Getting to {d.name} &amp; indicative 2027 budget
                      </h2>
                      <div className="grid gap-4 md:grid-cols-2">
                        <div className="rounded-3xl border border-grape/10 bg-white p-6">
                          <h3 className="flex items-center gap-2 font-heading text-xl font-semibold">
                            <Plane size={18} className="text-coral" />
                            Getting there from the UK
                          </h3>
                          <p className="mt-3 text-sm font-semibold text-grape">
                            {depth.gettingThere.flightTime}
                          </p>
                          <p className="mt-2 text-sm leading-relaxed text-grape/75">
                            {depth.gettingThere.airports}
                          </p>
                          <p className="mt-2 text-sm leading-relaxed text-grape/75">
                            {depth.gettingThere.transfer}
                          </p>
                          {depth.gettingThere.alternative ? (
                            <p className="mt-2 text-sm leading-relaxed text-grape/75">
                              {depth.gettingThere.alternative}
                            </p>
                          ) : null}
                        </div>
                        <div className="rounded-3xl border border-grape/10 bg-white p-6">
                          <h3 className="font-heading text-xl font-semibold">
                            Typical daily budget (GBP)
                          </h3>
                          <dl className="mt-4 space-y-2 text-sm">
                            <div className="flex justify-between gap-4 border-b border-grape/5 pb-2">
                              <dt className="text-grape/70">Budget</dt>
                              <dd className="font-semibold">{depth.indicativeBudgetGbp.budget}</dd>
                            </div>
                            <div className="flex justify-between gap-4 border-b border-grape/5 pb-2">
                              <dt className="text-grape/70">Mid-range</dt>
                              <dd className="font-semibold">{depth.indicativeBudgetGbp.midRange}</dd>
                            </div>
                            <div className="flex justify-between gap-4">
                              <dt className="text-grape/70">Comfort</dt>
                              <dd className="font-semibold">{depth.indicativeBudgetGbp.comfort}</dd>
                            </div>
                          </dl>
                          <p className="mt-3 text-xs leading-relaxed text-grape/60">
                            {depth.indicativeBudgetGbp.note}
                          </p>
                        </div>
                      </div>
                      <div className="grid gap-4 md:grid-cols-2">
                        <div className="rounded-3xl border border-grape/10 bg-white p-6">
                          <h3 className="font-heading text-xl font-semibold">
                            Seasonal highlights
                          </h3>
                          <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-relaxed text-grape/75">
                            {depth.seasonalMoments.map((m) => (
                              <li key={m}>{m}</li>
                            ))}
                          </ul>
                        </div>
                        <div className="rounded-3xl border border-grape/10 bg-white p-6">
                          <h3 className="font-heading text-xl font-semibold">
                            Rainy-day backup ideas
                          </h3>
                          <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-relaxed text-grape/75">
                            {depth.rainyDayIdeas.map((r) => (
                              <li key={r}>{r}</li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    </section>
                  )}

                  <section className="rounded-3xl border border-periwinkle/30 bg-white p-7">
                    <h2 className="font-heading text-2xl font-semibold">
                      Plan your timing &amp; route in {d.name}
                    </h2>
                    <p className="mt-3 text-sm leading-relaxed text-grape/75">
                      {d.timing}
                    </p>
                    {itineraryVariant ? (
                      <Link
                        href={itineraryVariant.path}
                        className="mt-5 inline-flex items-center gap-2 rounded-full bg-periwinkle/20 px-5 py-3 text-sm font-bold hover:bg-coral hover:text-white transition-colors"
                      >
                        Read our full {itineraryVariant.title.replace(": a relaxed itinerary", "")}
                        <ArrowRight size={16} />
                      </Link>
                    ) : null}
                  </section>
                </>
              )}

              {isFamily && (
                <>
                  <section id="family-tips">
                    <p className="text-xs font-bold uppercase tracking-widest text-grape/50">
                      Practical family advice
                    </p>
                    <h2 className="mt-2 font-heading text-3xl font-semibold">
                      Smoother days with children in {d.name}
                    </h2>
                    <div className="mt-6 space-y-3">
                      {d.family.tips.map((tip, i) => (
                        <div
                          key={tip}
                          className="flex gap-4 rounded-2xl bg-white p-5"
                        >
                          <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-periwinkle/20 font-heading font-semibold text-grape">
                            {i + 1}
                          </span>
                          <p className="text-sm leading-relaxed text-grape/80">
                            {tip}
                          </p>
                        </div>
                      ))}
                    </div>
                  </section>

                  <section id="age-guide">
                    <h2 className="font-heading text-3xl font-semibold">
                      Pacing {d.name} by age group
                    </h2>
                    <div className="mt-6 grid gap-4 md:grid-cols-3">
                      {[
                        {
                          title: "Toddlers & under-5s",
                          body: `Pick ground-floor or lift-equipped stays in ${d.name} close to shade, cafés and short taxi hops so midday naps stay easy.`,
                        },
                        {
                          title: "Ages 6–11",
                          body: "Pair one headline morning sight with an active outdoor afternoon—beaches, parks, boat rides or hands-on food stops keep energy high.",
                        },
                        {
                          title: "Teens",
                          body: "Give older kids neighbourhood autonomy, later dinners and one flexible free afternoon for markets, viewpoints or water sports.",
                        },
                      ].map((band) => (
                        <article
                          key={band.title}
                          className="rounded-3xl border border-grape/10 bg-white p-6"
                        >
                          <h3 className="font-heading text-xl font-semibold">
                            {band.title}
                          </h3>
                          <p className="mt-3 text-sm leading-relaxed text-grape/75">
                            {band.body}
                          </p>
                        </article>
                      ))}
                    </div>
                  </section>

                  {schoolWindows.length > 0 && (
                    <section id="school-holidays">
                      <h2 className="font-heading text-3xl font-semibold">
                        UK school-holiday weather in {d.name}
                      </h2>
                      <p className="mt-3 text-sm leading-relaxed text-grape/75">
                        Typical NASA POWER 2001–2020 averages across the main UK
                        school breaks:
                      </p>
                      <div className="mt-5 overflow-x-auto rounded-3xl border border-grape/10 bg-white">
                        <table className="w-full min-w-[500px] text-left text-sm">
                          <thead className="bg-periwinkle/15">
                            <tr>
                              <th scope="col" className="p-4">School break</th>
                              <th scope="col" className="p-4">Typical temp</th>
                              <th scope="col" className="p-4">Rain / month</th>
                              <th scope="col" className="p-4">Planning tip</th>
                            </tr>
                          </thead>
                          <tbody>
                            {schoolWindows.map((w) => (
                              <tr key={w.window} className="border-t border-grape/5">
                                <th scope="row" className="p-4 font-semibold">
                                  {w.window} ({w.month})
                                </th>
                                <td className="p-4">{w.temp}</td>
                                <td className="p-4">{w.rain}</td>
                                <td className="p-4 text-grape/75">{w.tip}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </section>
                  )}

                  {d.kind === "country" && p.children.length > 0 && (
                    <section>
                      <h2 className="font-heading text-3xl font-semibold">
                        Family-friendly corners of {d.name}
                      </h2>
                      <ul className="mt-5 grid gap-4 sm:grid-cols-2">
                        {p.children.map((c) => (
                          <li key={c.id}>
                            <Link
                              href={`/holidays/${c.country}/${c.id}`}
                              className="block rounded-2xl border border-grape/10 bg-white p-5 hover:border-coral"
                            >
                              <span className="font-heading text-xl font-semibold">
                                {c.name}
                              </span>
                              <p className="mt-1 text-sm text-grape/70">
                                {c.bestFor}
                              </p>
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </section>
                  )}

                  {baseVariant && (
                    <p className="text-sm text-grape/75">
                      Want the complete neighbourhood and weather overview? See
                      our{" "}
                      <Link
                        href={baseVariant.path}
                        className="font-semibold underline underline-offset-4 hover:text-coral"
                      >
                        full {d.name} holiday guide
                      </Link>
                      .
                    </p>
                  )}
                </>
              )}

              {isCouples && (
                <>
                  <section id="couples-tips">
                    <p className="text-xs font-bold uppercase tracking-widest text-grape/50">
                      Slow travel for two
                    </p>
                    <h2 className="mt-2 font-heading text-3xl font-semibold">
                      Make room for an unhurried {d.name} escape
                    </h2>
                    <div className="mt-6 space-y-3">
                      {d.couples.tips.map((tip, i) => (
                        <div
                          key={tip}
                          className="flex gap-4 rounded-2xl bg-white p-5"
                        >
                          <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-coral/15 font-heading font-semibold text-grape">
                            {i + 1}
                          </span>
                          <p className="text-sm leading-relaxed text-grape/80">
                            {tip}
                          </p>
                        </div>
                      ))}
                    </div>
                  </section>

                  {quietWindows.length > 0 && (
                    <section id="quiet-months">
                      <h2 className="font-heading text-3xl font-semibold">
                        Quieter shoulder months for couples in {d.name}
                      </h2>
                      <p className="mt-3 text-sm leading-relaxed text-grape/75">
                        Travelling outside peak summer makes dinner bookings,
                        scenic walks and boutique stays noticeably calmer.
                        Driest shoulder months (2001–2020 averages):
                      </p>
                      <div className="mt-5 grid gap-4 sm:grid-cols-3">
                        {quietWindows.map((q) => (
                          <div
                            key={q.month}
                            className="rounded-3xl border border-grape/10 bg-white p-5"
                          >
                            <p className="font-heading text-xl font-semibold">
                              {q.month}
                            </p>
                            <p className="mt-2 text-2xl font-semibold text-coral">
                              {q.temp}
                            </p>
                            <p className="mt-1 text-xs text-grape/60">
                              Avg rain {q.rain} · Cloud cover {q.cloud}
                            </p>
                          </div>
                        ))}
                      </div>
                    </section>
                  )}

                  <section id="evening-pace">
                    <h2 className="font-heading text-3xl font-semibold">
                      Picking a stay &amp; evening rhythm
                    </h2>
                    <div className="mt-5 grid gap-4 sm:grid-cols-2">
                      <div className="rounded-3xl border border-grape/10 bg-white p-6">
                        <h3 className="font-heading text-xl font-semibold">
                          Walkable nights over checklist sights
                        </h3>
                        <p className="mt-2 text-sm leading-relaxed text-grape/75">
                          Base yourselves where dinner, late cafés and morning
                          coffee are all within a 15-minute stroll so you spend
                          less time in taxis or queues.
                        </p>
                      </div>
                      <div className="rounded-3xl border border-grape/10 bg-white p-6">
                        <h3 className="font-heading text-xl font-semibold">
                          Protect one open day
                        </h3>
                        <p className="mt-2 text-sm leading-relaxed text-grape/75">
                          Book key restaurants ahead, leave at least one day
                          completely unscheduled, and pick a room with balcony
                          or quiet-courtyard orientation.
                        </p>
                      </div>
                    </div>
                  </section>

                  {baseVariant && (
                    <p className="text-sm text-grape/75">
                      Comparing all areas and full monthly climate data? Explore
                      the{" "}
                      <Link
                        href={baseVariant.path}
                        className="font-semibold underline underline-offset-4 hover:text-coral"
                      >
                        complete {d.name} guide
                      </Link>
                      .
                    </p>
                  )}
                </>
              )}

              {isItinerary && (
                <>
                  <section id="itinerary">
                    <p className="text-xs font-bold uppercase tracking-widest text-grape/50">
                      Step-by-step schedule
                    </p>
                    <h2 className="mt-2 font-heading text-3xl font-semibold">
                      Your {p.days || d.days.length}-day {d.name} itinerary
                    </h2>
                    <ol className="mt-7 space-y-4">
                      {d.days.slice(0, p.days || d.days.length).map((day, i) => (
                        <li
                          key={day.title}
                          className="rounded-3xl border border-grape/5 bg-white p-6"
                        >
                          <div className="flex items-center gap-4">
                            <span className="rounded-full bg-coral/10 px-3 py-2 text-xs font-bold text-grape">
                              Day {i + 1}
                            </span>
                            <h3 className="font-heading text-xl font-semibold">
                              {day.title}
                            </h3>
                          </div>
                          <dl className="mt-5 grid gap-4 text-sm sm:grid-cols-3">
                            {[
                              ["Morning", day.morning],
                              ["Afternoon", day.afternoon],
                              ["Evening", day.evening],
                            ].map(([label, text]) => (
                              <div key={label}>
                                <dt className="font-semibold text-grape/55">
                                  {label}
                                </dt>
                                <dd className="mt-2 leading-relaxed text-grape/80">
                                  {text}
                                </dd>
                              </div>
                            ))}
                          </dl>
                        </li>
                      ))}
                    </ol>
                  </section>

                  <section id="logistics" className="rounded-3xl border border-grape/10 bg-white p-7">
                    <h2 className="font-heading text-2xl font-semibold">
                      Practical route logistics &amp; booking timing
                    </h2>
                    <ul className="mt-4 list-disc space-y-2 pl-5 text-sm leading-relaxed text-grape/75">
                      {(depth?.bookingLeadTimes ?? [
                        "Book timed headline tickets before flying from the UK to avoid losing morning energy in queues.",
                      ]).map((tip) => (
                        <li key={tip}>{tip}</li>
                      ))}
                      <li>
                        Swap outdoor afternoons for indoor galleries or covered
                        markets if rain rolls through—especially in{" "}
                        {insights?.wettest.month ?? "wetter months"}.
                      </li>
                      <li>
                        {d.name} best pacing note: {d.pace}
                      </li>
                    </ul>
                    {depth?.lengthComparison.length ? (
                      <div className="mt-6 overflow-x-auto rounded-2xl border border-grape/10">
                        <table className="w-full min-w-[440px] text-left text-sm">
                          <thead className="bg-periwinkle/15">
                            <tr>
                              <th scope="col" className="p-3.5">Trip length</th>
                              <th scope="col" className="p-3.5">What fits best</th>
                            </tr>
                          </thead>
                          <tbody>
                            {depth.lengthComparison.map((row) => (
                              <tr key={row.length} className="border-t border-grape/5">
                                <th scope="row" className="p-3.5 font-semibold whitespace-nowrap">{row.length}</th>
                                <td className="p-3.5 text-grape/75">{row.bestFor}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    ) : null}
                    {baseVariant && (
                      <p className="mt-5 text-sm">
                        Still deciding where to stay or which month to go? Read
                        our{" "}
                        <Link
                          href={baseVariant.path}
                          className="font-semibold underline underline-offset-4 hover:text-coral"
                        >
                          {d.name} destination &amp; neighbourhood guide
                        </Link>
                        .
                      </p>
                    )}
                  </section>
                </>
              )}

              {depth?.relatedGuides.length ? (
                <section className="rounded-3xl border border-coral/20 bg-coral/5 p-6">
                  <p className="text-xs font-bold uppercase tracking-widest text-coral">
                    Deep-dive comparisons
                  </p>
                  <div className="mt-3 flex flex-wrap gap-3">
                    {depth.relatedGuides.map((g) => (
                      <Link
                        key={g.slug}
                        href={`/guides/${g.slug}`}
                        className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-semibold shadow-sm hover:bg-coral hover:text-white transition-colors"
                      >
                        {g.title}
                        <ArrowUpRight size={15} />
                      </Link>
                    ))}
                  </div>
                </section>
              ) : null}

              <section id="faqs" className="space-y-4">
                <p className="text-xs font-bold uppercase tracking-widest text-grape/50">
                  Quick answers
                </p>
                <h2 className="font-heading text-3xl font-semibold">
                  Frequently asked questions
                </h2>
                <div className="space-y-3">
                  {faqs.map((faq) => (
                    <details
                      key={faq.question}
                      className="rounded-2xl border border-grape/10 bg-white p-5"
                    >
                      <summary className="cursor-pointer font-semibold">
                        {faq.question}
                      </summary>
                      <p className="mt-3 text-sm leading-relaxed text-grape/75">
                        {faq.answer}
                      </p>
                    </details>
                  ))}
                </div>
              </section>

              <section
                id="sources"
                className="rounded-3xl border border-grape/10 bg-white/55 p-6"
              >
                <h2 className="font-heading text-xl font-semibold">
                  Sources &amp; editorial note
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-grape/70">
                  Planning advice is original editorial guidance informed by the
                  public datasets below. Confirm current opening hours, local
                  taxes and entry requirements before travelling.
                </p>
                <ul className="mt-4 space-y-2 text-sm">
                  {[
                    ...d.sources,
                    p.geography.source,
                    ...(p.climate ? [p.climate.source] : []),
                  ].map((s) => (
                    <li key={s.url}>
                      <a
                        href={s.url}
                        className="inline-flex items-center gap-1.5 font-semibold underline decoration-periwinkle underline-offset-4"
                      >
                        {s.name}
                        <ArrowUpRight size={13} />
                      </a>
                    </li>
                  ))}
                </ul>
                <p className="mt-4 text-xs text-grape/55">
                  Updated{" "}
                  {new Date(page.updatedAt).toLocaleDateString("en-GB", {
                    day: "numeric",
                    month: "long",
                    year: "numeric",
                    timeZone: "UTC",
                  })}
                  . Geography: Wikidata (CC0). Photography: {d.image.credit},{" "}
                  {d.image.licence}.
                </p>
              </section>
            </div>

            <aside className="hidden lg:block">
              <div className="sticky top-8 rounded-3xl border border-grape/10 bg-white/75 p-6">
                <p className="text-xs font-bold uppercase tracking-widest text-grape/50">
                  On this page
                </p>
                <nav aria-label="On this page" className="mt-5 space-y-4 text-sm font-semibold">
                  {tocLinks.map(([href, label]) => (
                    <a
                      key={href}
                      href={href}
                      className="block transition hover:text-coral"
                    >
                      {label}
                    </a>
                  ))}
                </nav>
                <a
                  href="#request-itinerary"
                  className="mt-7 flex items-center justify-between rounded-2xl bg-periwinkle/15 p-4 text-sm font-bold"
                >
                  Make it yours
                  <ArrowUpRight size={17} />
                </a>
              </div>
            </aside>
          </div>

          {variants.length ? (
            <nav
              aria-label={`More ways to plan ${d.name}`}
              className="mb-10 rounded-3xl bg-white p-6"
            >
              <h2 className="font-heading text-2xl font-semibold">
                More ways to plan {d.name}
              </h2>
              <div className="mt-4 flex flex-wrap gap-3">
                {variants.map((v) => (
                  <Link
                    key={v.path}
                    href={v.path}
                    className="inline-flex items-center gap-2 rounded-full border border-grape/10 px-5 py-3 text-sm font-semibold hover:bg-periwinkle/15"
                  >
                    {v.type === "family"
                      ? `Family holidays in ${d.name}`
                      : v.type === "couples"
                        ? `Couples holidays in ${d.name}`
                        : v.type === "itinerary"
                          ? v.title.replace(": a relaxed itinerary", "")
                          : `${d.name} destination guide`}
                    <ArrowUpRight size={16} />
                  </Link>
                ))}
              </div>
            </nav>
          ) : null}

          <HolidayChat
            sourcePath={page.path}
            destination={d.name}
            pageType={p.type}
            duration={p.days}
          />

          {related.length ? (
            <section className="py-14">
              <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
                <div>
                  <p className="text-xs font-bold uppercase tracking-widest text-grape/50">
                    Keep the inspiration going
                  </p>
                  <h2 className="mt-2 font-heading text-3xl font-semibold">
                    Another way to see {countryName}
                  </h2>
                </div>
                <Link
                  href="/holidays"
                  className="inline-flex items-center gap-2 text-sm font-semibold"
                >
                  All destinations
                  <ArrowRight size={16} />
                </Link>
              </div>
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {related.map((r) => (
                  <TravelCard key={r.path} page={r} />
                ))}
              </div>
            </section>
          ) : null}
        </main>
      </div>
      <Footer />
    </>
  );
}
