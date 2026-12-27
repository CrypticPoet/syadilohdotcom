import { MONTHS, type ClimateProfile, type PublishedPage } from "./types";

const SHORT_MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

const STHGILF_DESTINATION_SLUGS = new Set(["paris", "rome", "barcelona"]);

export type TravelFaq = { question: string; answer: string };

export function clampDescription(text: string, max = 158): string {
  const normalized = text.replace(/\s+/g, " ").trim();
  if (normalized.length <= max) return normalized;
  const slice = normalized.slice(0, max - 1);
  const lastSpace = slice.lastIndexOf(" ");
  const cut = lastSpace > 90 ? slice.slice(0, lastSpace) : slice;
  return `${cut.replace(/[,;:\s&]+$/, "")}.`;
}

export function getClimateInsights(climate: ClimateProfile | null) {
  if (!climate?.months.length) return null;
  const sortedTemp = [...climate.months].sort(
    (a, b) => b.temperatureC - a.temperatureC,
  );
  const sortedRain = [...climate.months].sort(
    (a, b) => a.precipitationMm - b.precipitationMm,
  );
  const mild = climate.months
    .filter((m) => m.temperatureC >= 15 && m.temperatureC <= 23)
    .map((m) => SHORT_MONTHS[m.month - 1]);
  const warmest = sortedTemp[0];
  const coolest = sortedTemp[sortedTemp.length - 1];
  const driest = sortedRain[0];
  const wettest = sortedRain[sortedRain.length - 1];
  return {
    warmest: { month: MONTHS[warmest.month - 1], temp: warmest.temperatureC },
    coolest: { month: MONTHS[coolest.month - 1], temp: coolest.temperatureC },
    driest: { month: MONTHS[driest.month - 1], mm: driest.precipitationMm },
    wettest: { month: MONTHS[wettest.month - 1], mm: wettest.precipitationMm },
    mildMonths: mild,
  };
}

export function getSchoolHolidayWindows(climate: ClimateProfile | null) {
  if (!climate?.months.length) return [];
  const byMonth = new Map(climate.months.map((m) => [m.month, m]));
  const pick = (label: string, monthNum: number, tip: string) => {
    const m = byMonth.get(monthNum);
    if (!m) return null;
    return {
      window: label,
      month: MONTHS[monthNum - 1],
      temp: `${m.temperatureC.toFixed(1)}°C`,
      rain: `${m.precipitationMm} mm`,
      tip,
    };
  };
  return [
    pick(
      "Easter break",
      4,
      "Comfortable for sightseeing and outdoor walks without peak summer heat.",
    ),
    pick(
      "May half-term",
      5,
      "Longer daylight and warmer afternoons ahead of school-summer crowds.",
    ),
    pick(
      "Summer holidays",
      8,
      "Plan early mornings, shaded lunch breaks and air-conditioned bases.",
    ),
    pick(
      "October half-term",
      10,
      "Quieter landmarks and milder daytime temperatures—pack a light rain layer.",
    ),
  ].filter((x): x is NonNullable<typeof x> => Boolean(x));
}

export function getCouplesQuietWindows(climate: ClimateProfile | null) {
  if (!climate?.months.length) return [];
  // Prioritise shoulder months (Apr–Jun, Sep–Oct) with lower rain and moderate temps.
  const shoulder = climate.months.filter((m) =>
    [4, 5, 6, 9, 10].includes(m.month),
  );
  return shoulder
    .sort((a, b) => a.precipitationMm - b.precipitationMm)
    .slice(0, 3)
    .map((m) => ({
      month: MONTHS[m.month - 1],
      temp: `${m.temperatureC.toFixed(1)}°C`,
      rain: `${m.precipitationMm} mm`,
      cloud: `${m.cloudCoverPercent}%`,
    }));
}

export function getUkFlightGuideUrl(destinationId: string): string | null {
  return STHGILF_DESTINATION_SLUGS.has(destinationId)
    ? `https://www.sthgilf.com/flights/to/${destinationId}`
    : null;
}

export function buildTravelMetadata(page: PublishedPage): {
  title: string;
  description: string;
} {
  const { content } = page;
  const d = content.destination;
  const insights = getClimateInsights(content.climate);

  if (content.type === "country") {
    return {
      title: `${d.name} Holidays 2027: Best Places & UK Guide`,
      description: clampDescription(
        `Compare top ${d.name} holiday destinations for 2027: ${content.children.map((c) => c.name).join(", ")}. Practical pace, where to base yourself and tailored UK trip planning.`,
      ),
    };
  }

  if (content.type === "family") {
    return {
      title: `Family Holidays in ${d.name} (2027): Best Areas & Tips`,
      description: clampDescription(
        `Plan a 2027 family holiday in ${d.name} with UK school-holiday weather, age-band pacing, practical bases and fewer rushed sightseeing days.`,
      ),
    };
  }

  if (content.type === "couples") {
    const quiet = insights?.mildMonths.slice(0, 3).join(", ");
    return {
      title: `${d.name} for Couples (2027): Romantic Areas & Season`,
      description: clampDescription(
        `Unhurried couples holidays in ${d.name}${quiet ? ` — consider ${quiet} for milder weather` : ""}. Quiet neighbourhoods, slow-travel pacing and tailored UK trip ideas.`,
      ),
    };
  }

  if (content.type === "itinerary") {
    const days = content.days || d.days.length;
    return {
      title: `${days} Days in ${d.name} Itinerary (2027): Day-by-Day`,
      description: clampDescription(
        `A realistic ${days}-day ${d.name} itinerary with morning, afternoon and evening structure, pacing notes and practical logistics for UK travellers.`,
      ),
    };
  }

  const climateNote = insights
    ? ` Temps ${insights.coolest.temp.toFixed(0)}–${insights.warmest.temp.toFixed(0)}°C; driest ${insights.driest.month}.`
    : "";
  return {
    title: `${d.name} Holidays 2027: Where to Stay & Best Time`,
    description: clampDescription(
      `${d.name} holidays from the UK: where to stay, top sights & seasonal weather.${climateNote} Tailor your itinerary.`,
    ),
  };
}

export function buildTravelFaqs(page: PublishedPage): TravelFaq[] {
  const { content } = page;
  const d = content.destination;
  const insights = getClimateInsights(content.climate);

  if (content.type === "country") {
    return [
      {
        question: `Which destination in ${d.name} is best for a first UK holiday?`,
        answer: `Compare ${content.children.map((c) => `${c.name} (${c.bestFor.toLowerCase()})`).join("; ")}. Match your base to the pace you want rather than trying to cover too many regions in one trip.`,
      },
      {
        question: `Can Syadiloh help plan a multi-city trip in ${d.name}?`,
        answer: `Yes. Share your departure city, dates and preferred balance of coast, food and culture, and our concierge team will help shape a realistic route across ${d.name} before any booking is made.`,
      },
      {
        question: `Are prices shown on ${d.name} destination guides live quotes?`,
        answer: `No. Our guides cover planning structure, destinations and seasonal climate averages. Availability and GBP costs are confirmed by our travel agents after you send a trip enquiry.`,
      },
    ];
  }

  if (content.type === "family") {
    const win = getSchoolHolidayWindows(content.climate);
    const easter = win.find((w) => w.window === "Easter break");
    const summer = win.find((w) => w.window === "Summer holidays");
    return [
      {
        question: `Is ${d.name} good for a family holiday with children?`,
        answer: `${d.family.intro} Focus on one well-located base to minimise transfers and leave space between morning activities and rest time.`,
      },
      ...(easter && summer
        ? [
            {
              question: `When is the easiest school holiday to visit ${d.name}?`,
              answer: `Easter (${easter.month}: mean ${easter.temp}, ${easter.rain} rain) is generally milder for exploring with younger children, while August (${summer.temp}, ${summer.rain}) suits water-focused breaks with early starts and shaded midday stops.`,
            },
          ]
        : []),
      {
        question: `How many days should families spend in ${d.name}?`,
        answer: `Aim for slower mornings and no more than one major timed attraction per day. Most families benefit from adding at least one unscheduled buffer day compared with an adult-only trip.`,
      },
    ];
  }

  if (content.type === "couples") {
    const quiet = getCouplesQuietWindows(content.climate);
    return [
      {
        question: `When is the best time for a couples trip to ${d.name}?`,
        answer: quiet.length
          ? `Shoulder months often balance pleasant weather with calmer crowds—average conditions include ${quiet.map((q) => `${q.month} (${q.temp}, ${q.rain} rain)`).join(", ")}.`
          : `Shoulder seasons generally give couples easier dinner reservations, milder walking temperatures and quieter sights than peak summer.`,
      },
      {
        question: `What makes ${d.name} special for couples?`,
        answer: d.couples.intro,
      },
      {
        question: `How should couples pick a neighbourhood in ${d.name}?`,
        answer: `Prioritise walkability after dinner, sound insulation at night and easy daytime transport. Compare quiet residential quarters against central landmarks depending on how late you plan to stay out.`,
      },
    ];
  }

  if (content.type === "itinerary") {
    const days = content.days || d.days.length;
    return [
      {
        question: `Is ${days} days enough for ${d.name}?`,
        answer: `${days} days works well for a focused highlights trip with room to eat slowly and wander between neighbourhoods. If you want day trips beyond the main centre, add one or two extra nights.`,
      },
      {
        question: `Can I customise this ${days}-day ${d.name} itinerary?`,
        answer: `Yes—use the request form below to swap museums for food tours, change the daily pace or adjust the length around your UK departure dates and GBP budget.`,
      },
      ...(insights
        ? [
            {
              question: `What weather should I pack for on a ${d.name} trip?`,
              answer: `Historical averages (2001–2020) run from ${insights.coolest.temp.toFixed(1)}°C in ${insights.coolest.month} to ${insights.warmest.temp.toFixed(1)}°C in ${insights.warmest.month}, with ${insights.wettest.month} typically wettest (${insights.wettest.mm} mm).`,
            },
          ]
        : []),
    ];
  }

  return [
    ...(insights
      ? [
          {
            question: `What is the best time of year to visit ${d.name}?`,
            answer: `Conditions vary across the year: ${insights.mildMonths.length ? `${insights.mildMonths.join(", ")} average a comfortable 15–23°C. ` : ""}${insights.warmest.month} is typically warmest (${insights.warmest.temp.toFixed(1)}°C), ${insights.coolest.month} coolest (${insights.coolest.temp.toFixed(1)}°C), and ${insights.driest.month} driest (${insights.driest.mm} mm).`,
          },
        ]
      : []),
    {
      question: `Where is the best area to stay in ${d.name}?`,
      answer: `${d.areas.map((a) => `${a.name} (${a.character.toLowerCase()})`).join("; ")}. Choose based on whether you prioritise evening dining, quieter streets or transit access.`,
    },
    {
      question: `How does Syadiloh plan a ${d.name} holiday from the UK?`,
      answer: `Share your UK departure city, travel dates, group size and approximate GBP budget in the planner below. Our travel agents follow up to refine accommodation, pace and logistics before anything is booked.`,
    },
  ];
}
