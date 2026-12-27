export type EditorialGuideSection = {
  heading: string;
  paragraphs: string[];
  bullets?: string[];
};

export type EditorialGuideTable = {
  caption: string;
  headers: string[];
  rows: string[][];
};

export type EditorialGuide = {
  slug: string;
  path: string;
  eyebrow: string;
  title: string;
  metaTitle: string;
  summary: string;
  updatedAt: string;
  intro: string[];
  table: EditorialGuideTable;
  sections: EditorialGuideSection[];
  verdict: string;
  faqs: { question: string; answer: string }[];
  relatedLinks: { label: string; href: string }[];
  chatDestination: string;
};

export const EDITORIAL_GUIDES: EditorialGuide[] = [
  {
    slug: "lyon-vs-nice-for-couples",
    path: "/guides/lyon-vs-nice-for-couples",
    eyebrow: "FRANCE COMPARISON · 2027",
    title: "Lyon vs Nice: Which French city break is better for couples?",
    metaTitle: "Lyon vs Nice for Couples (2027): Weather, Food & Vibe Compared",
    summary:
      "Compare Lyon and Nice side by side using 2001–2020 NASA climate averages, UK flight times, typical GBP budgets and evening atmosphere to pick the right French escape.",
    updatedAt: "2026-12-27",
    intro: [
      "Both Lyon and Nice make rewarding long weekends from the UK, yet they deliver very different trips. Lyon revolves around rivers, Renaissance alleyways and unhurried dining rooms; Nice is about sea light, pastel old-town lanes and easy Riviera train hops.",
      "Below is an honest side-by-side comparison grounded in historical climate data (2001–2020 NASA POWER regional averages) and realistic UK planning tradeoffs.",
    ],
    table: {
      caption: "Lyon vs Nice at a glance for couples",
      headers: ["Factor", "Lyon", "Nice"],
      rows: [
        ["Core vibe", "Culinary capital, rivers & historic architecture", "Coastal Riviera, sea views & Mediterranean light"],
        ["UK flight access", "Direct from London + Eurostar/TGV option (~1h 40m–2h air)", "Wide UK airport choice (~2h–2h 20m nonstop)"],
        ["July avg weather", "21.7°C · 69 mm rain", "23.9°C · 17 mm rain"],
        ["September avg weather", "16.8°C · 60 mm rain", "21.5°C · 47 mm rain"],
        ["January avg weather", "1.9°C · 62 mm rain", "10.7°C · 55 mm rain"],
        ["Indicative mid-range budget", "£125–£185 / person / day (excl. flights)", "£140–£210 / person / day (excl. flights)"],
        ["Best couple bases", "Vieux Lyon, Presqu'île, Croix-Rousse", "Old Town (Vieux Nice), Promenade area, Central Nice"],
      ],
    },
    sections: [
      {
        heading: "Choose Lyon if food and atmosphere matter most",
        paragraphs: [
          "Lyon excels when your ideal weekend is built around long lunches, local wine bars and walking between two rivers without feeling rushed by a tourist checklist. It feels lived-in rather than resort-oriented, and accommodation is often slightly better value than the Côte d'Azur in peak months.",
          "It also pairs naturally with a scenic train journey: Eurostar to Paris followed by a high-speed TGV puts you straight into central Lyon without airport security queues on the return leg.",
        ],
        bullets: [
          "Stroll Vieux Lyon's traboules in the morning, then linger over dinner in Presqu'île.",
          "Climb or take the funicular to Fourvière at sunset for wide views over the Saône and Rhône.",
          "Note on rain: Lyon averages 60–87 mm per month year-round, so pack a light waterproof layer even in summer.",
        ],
      },
      {
        heading: "Choose Nice if sunshine, sea air and day trips win",
        paragraphs: [
          "Nice stays dramatically milder in winter and drier from May to September. If you are travelling between October and April for a dose of brighter coastal light—or want effortless 15–30 minute TER train rides to Villefranche-sur-Mer, Èze or Antibes—Nice is hard to beat.",
          "The trade-off is higher summer hotel pricing and busier Old Town evenings between June and August.",
        ],
        bullets: [
          "Walk the Promenade des Anglais early before day-trippers fill the Old Town lanes.",
          "Pick September (avg 21.5°C, 47 mm) or May–June (17.4–21.3°C) for warm evenings without peak August prices.",
          "Avoid relying solely on outdoor plans in October–November, which average 88–123 mm rain per month.",
        ],
      },
    ],
    verdict:
      "Pick Lyon for autumn food-led weekends, quieter city character and Eurostar/TGV convenience. Pick Nice for winter sun escapes, May–September coastal warmth and easy Riviera day trips.",
    faqs: [
      {
        question: "Is Lyon or Nice warmer in spring and autumn?",
        answer:
          "Nice is noticeably warmer and sunnier across the shoulder seasons—averaging 14.2°C in April and 18.2°C in October, versus 10.7°C and 12.3°C in Lyon.",
      },
      {
        question: "Which is cheaper for a UK couples weekend?",
        answer:
          "Lyon is typically slightly cheaper day-to-day for boutique hotels and dining, especially between June and September when Côte d'Azur seafront rates peak.",
      },
      {
        question: "Can you combine Lyon and Nice on one trip?",
        answer:
          "Yes—with 6–7 nights, direct TGV trains link Lyon and Nice in roughly 4.5 to 5 hours, making an easy city-plus-coast pairing.",
      },
    ],
    relatedLinks: [
      { label: "Lyon destination guide", href: "/holidays/france/lyon" },
      { label: "Nice destination guide", href: "/holidays/france/nice" },
      { label: "4 days in Nice itinerary", href: "/itineraries/france/nice/4-days" },
      { label: "France for couples", href: "/holidays/france/couples" },
    ],
    chatDestination: "Lyon and Nice",
  },
  {
    slug: "porto-vs-lisbon-long-weekend",
    path: "/guides/porto-vs-lisbon-long-weekend",
    eyebrow: "PORTUGAL COMPARISON · 2027",
    title: "Porto vs Lisbon: Which is better for a 3–4 day trip from the UK?",
    metaTitle: "Porto vs Lisbon (2027): Best for a 3–4 Day UK City Break?",
    summary:
      "Decide between Porto and Lisbon for a short UK break with real NASA rainfall data, flight times, budget bands, hilliness and day-trip comparisons.",
    updatedAt: "2026-12-27",
    intro: [
      "UK travellers debating Portugal almost always hit the same fork in the road: compact, riverside Porto or sunnier, bigger Lisbon. Both deliver tiled facades, great seafood and generous late lunches—yet weather and pace set them clearly apart.",
    ],
    table: {
      caption: "Porto vs Lisbon side-by-side comparison",
      headers: ["Factor", "Porto", "Lisbon"],
      rows: [
        ["Ideal short-break length", "3 days (easy to walk)", "4 days (room for Sintra or coast)"],
        ["UK flight time", "~2h 15m – 2h 35m nonstop", "~2h 40m – 3h nonstop"],
        ["May avg weather", "15.9°C · 60 mm rain", "16.9°C · 31 mm rain"],
        ["July avg weather", "19.9°C · 13 mm rain", "19.9°C · 3 mm rain"],
        ["October avg weather", "16.9°C · 137 mm rain", "18.6°C · 79 mm rain"],
        ["January avg weather", "10.5°C · 138 mm rain", "12.9°C · 65 mm rain"],
        ["Indicative mid-range budget", "£95–£145 / person / day", "£115–£165 / person / day"],
        ["Signature day trip", "Douro Valley vineyards", "Sintra palaces or Cascais coast"],
      ],
    },
    sections: [
      {
        heading: "Where Porto pulls ahead",
        paragraphs: [
          "Porto feels more intimate and easier to absorb in three relaxed days. Ribeira, the historic centre and Vila Nova de Gaia sit within easy sight across the Dom Luís I bridge, and prices for wine bars and traditional meals generally stay slightly kinder than central Lisbon.",
          "The big caveat is rain outside summer: October through March averages 97–138 mm per month—nearly double Lisbon in several months.",
        ],
      },
      {
        heading: "Where Lisbon pulls ahead",
        paragraphs: [
          "Lisbon offers wider neighbourhood variety (Alfama, Baixa, Chiado, Belém), drier shoulder seasons and effortless day-trip contrast between fairytale Sintra palaces and Atlantic beaches around Cascais. With four days, Lisbon feels balanced rather than hurried.",
          "Expect steeper ticket queues at headline sights and slightly higher central hotel rates during May–October.",
        ],
      },
    ],
    verdict:
      "Choose Porto for a compact 3-day food-and-wine break between May and September (or if value matters most). Choose Lisbon for a 4-day trip with drier spring/autumn weather, broader neighbourhood variety and Sintra.",
    faqs: [
      {
        question: "Which is drier in October and November: Porto or Lisbon?",
        answer:
          "Lisbon is noticeably drier in autumn—averaging 79 mm in October and 92 mm in November, compared with 137 mm in both months in Porto.",
      },
      {
        question: "Is Porto cheaper than Lisbon in 2027?",
        answer:
          "On average, yes. Indicative mid-range budgets in Porto run roughly £15–£25 per person per day lower than central Lisbon, mainly driven by hotel rates.",
      },
      {
        question: "How long is the train between Lisbon and Porto?",
        answer:
          "High-speed Alfa Pendular trains link Lisbon and Porto in roughly 2h 50m–3h 15m, making a 6–7 night dual-city trip very comfortable.",
      },
    ],
    relatedLinks: [
      { label: "3 days in Porto itinerary", href: "/itineraries/portugal/porto/3-days" },
      { label: "4 days in Lisbon itinerary", href: "/itineraries/portugal/lisbon/4-days" },
      { label: "4-day Lisbon cost guide (GBP)", href: "/guides/lisbon-4-day-trip-cost-uk" },
      { label: "Porto destination guide", href: "/holidays/portugal/porto" },
    ],
    chatDestination: "Porto and Lisbon",
  },
  {
    slug: "best-time-to-visit-algarve-with-kids",
    path: "/guides/best-time-to-visit-algarve-with-kids",
    eyebrow: "FAMILY WEATHER GUIDE · 2027",
    title: "Best time to visit the Algarve with kids (month-by-month guide)",
    metaTitle: "Best Time to Visit the Algarve with Kids (2027 Weather Guide)",
    summary:
      "Match UK school holidays to real NASA POWER 2001–2020 Algarve climate data—covering Easter, May half-term, summer heat, October half-term and crowds.",
    updatedAt: "2026-12-27",
    intro: [
      "The Algarve works across almost every UK school holiday, yet each break delivers a very different beach, pool and sightseeing experience. This guide uses verified 2001–2020 NASA POWER regional averages so you can pick the right window for your children's ages.",
    ],
    table: {
      caption: "Algarve UK school-holiday weather snapshot (2001–2020 averages)",
      headers: ["UK School Break", "Mean Temp", "Rain / month", "Best for"],
      rows: [
        ["Easter (April)", "15.8°C", "62 mm", "Coastal walks, towns & lower hotel rates (cool sea)"],
        ["May half-term", "18.4°C", "35 mm", "Best balance: bright days, calmer beaches & fair prices"],
        ["June (pre-summer, under-5s)", "21.5°C", "8 mm", "Peak value if not tied to school dates—warm & very dry"],
        ["Summer holidays (July–August)", "23.4–23.8°C", "1–4 mm", "Guaranteed dry beach weather (book villas 4–6 months ahead)"],
        ["September (early/under-5s)", "22.0°C", "23 mm", "Warm sea, calmer towns & gentler peak prices"],
        ["October half-term", "19.7°C", "75 mm", "Mild sightseeing & pool days—bring a light rain layer"],
      ],
    },
    sections: [
      {
        heading: "Best overall window: May half-term & June",
        paragraphs: [
          "If you want outdoor days without August crowds or peak villa rates, late May (18.4°C, 35 mm) and June (21.5°C, 8 mm) strike the cleanest balance. Afternoons feel genuinely summery for beach picnics and cliff paths while remaining gentle on younger children.",
        ],
      },
      {
        heading: "July–August vs October half-term",
        paragraphs: [
          "July and August average just 1–4 mm of rainfall, making them the safest bet for classic sun-and-sand family weeks—just expect higher car-hire and apartment rates out of Faro (FAO) and plan shaded breaks between 13:00 and 16:00.",
          "October half-term stays surprisingly mild (19.7°C mean), though rain climbs to ~75 mm/month. Pick a base near town cafés and sheltered coves (like Lagos or Tavira) rather than relying entirely on remote beach resorts.",
        ],
      },
      {
        heading: "Choosing the right family base",
        paragraphs: [
          "Eastern Algarve (Tavira) leans flatter, calmer and more traditional—ideal for toddlers and relaxed evenings. Western Algarve (Lagos) offers dramatic coves, boat excursions and lively family dining. Staying close to Faro cuts transfer times after UK flights.",
        ],
      },
    ],
    verdict:
      "For families tied to UK school holidays, May half-term wins for balance and value, while July–August wins for guaranteed dry beach weather. Families with under-5s should target June or September.",
    faqs: [
      {
        question: "Is the Algarve warm enough to swim in October half-term?",
        answer:
          "Air temperatures average a pleasant 19.7°C in October, though Atlantic sea water feels brisk compared with late summer—many families prefer heated hotel pools for younger kids.",
      },
      {
        question: "Which month is driest in the Algarve?",
        answer:
          "July averages just 1 mm of rain, followed closely by August (4 mm) and June (8 mm).",
      },
      {
        question: "How far in advance should UK families book summer Algarve trips?",
        answer:
          "For July and August family apartments, villas and Faro car hire, booking 4–6 months ahead secures far better choice and avoids late-season price spikes.",
      },
    ],
    relatedLinks: [
      { label: "Family holidays in the Algarve", href: "/holidays/portugal/algarve/family" },
      { label: "Algarve destination guide", href: "/holidays/portugal/algarve" },
      { label: "Portugal family holidays", href: "/holidays/portugal/family" },
    ],
    chatDestination: "Algarve",
  },
  {
    slug: "rome-3-days-vs-4-days",
    path: "/guides/rome-3-days-vs-4-days",
    eyebrow: "ITALY ITINERARY GUIDE · 2027",
    title: "Rome in 3 days vs 4 days: How to plan your trip (and what to cut)",
    metaTitle: "Rome in 3 Days vs 4 Days (2027): What Fits & What to Cut",
    summary:
      "Realistic pacing comparison for UK travellers choosing between 3 and 4 days in Rome—covering timed tickets, neighbourhoods and how to avoid burnout.",
    updatedAt: "2026-12-27",
    intro: [
      "Rome rewards walking slowly and punishes over-scheduling. Deciding between three and four days comes down to whether you want to sprint through headline monuments or leave room for Villa Borghese, Trastevere evenings and unhurried trattoria lunches.",
    ],
    table: {
      caption: "What realistically fits in 3 vs 4 days in Rome",
      headers: ["Item", "3 Days in Rome", "4 Days in Rome"],
      rows: [
        ["Colosseum & Roman Forum", "Included (morning timed slot)", "Included (relaxed pace)"],
        ["Historic Centre (Pantheon, Piazza Navona, Trevi)", "Included", "Included + quieter side lanes"],
        ["Vatican Museums & St Peter's", "Included (tight turnaround)", "Dedicated calmer day"],
        ["Trastevere evening & Tiber walk", "Squeezed after sightseeing", "Full relaxed evening"],
        ["Villa Borghese / Galleria Borghese", "Usually cut", "Comfortably included"],
        ["Daily step load & fatigue", "High (early starts needed)", "Balanced with midday rest"],
      ],
    },
    sections: [
      {
        heading: "How to handle a 3-day trip without burning out",
        paragraphs: [
          "On a 3-day trip, keep sightseeing grouped strictly by zone: Ancient Rome on Day 1, Historic Centre + Trastevere on Day 2, and Vatican City on Day 3. Cut Galleria Borghese and peripheral catacombs unless you have visited Rome before.",
        ],
      },
      {
        heading: "Why the 4th day transforms the trip",
        paragraphs: [
          "Adding a fourth day takes pressure off every timed ticket. It frees up a leafy morning in Villa Borghese (especially welcome in warmer May–September months) and lets you return to your favourite neighbourhood for an unscheduled lunch rather than racing to the next queue.",
        ],
        bullets: [
          "Book Colosseum tickets when official windows open (~30 days ahead).",
          "Book Vatican Museums 4–8 weeks ahead in spring, summer and October half-term.",
          "Base yourself in Monti (for Ancient Rome access), Prati (for Vatican calm) or Trastevere (for evenings).",
        ],
      },
    ],
    verdict:
      "First-time visitors should pick 4 days whenever flight schedules allow. If you only have 3 days, pre-book timed tickets and deliberately skip Villa Borghese to protect your energy.",
    faqs: [
      {
        question: "Is 3 days enough for Rome on a first visit?",
        answer:
          "Yes—you can see the Colosseum, Roman Forum, Pantheon, Trevi Fountain, Piazza Navona and Vatican City in three days if you group them by area and pre-book entry times.",
      },
      {
        question: "What is the best time of year for a 4-day Rome city break?",
        answer:
          "April–May (13.9–18.0°C) and October (17.2°C) are comfortable for long walking days, though peak ticket booking lead times apply.",
      },
    ],
    relatedLinks: [
      { label: "4 days in Rome itinerary", href: "/itineraries/italy/rome/4-days" },
      { label: "Rome destination guide", href: "/holidays/italy/rome" },
      { label: "UK flights to Rome (sthgilf)", href: "https://www.sthgilf.com/flights/to/rome" },
    ],
    chatDestination: "Rome",
  },
  {
    slug: "lisbon-4-day-trip-cost-uk",
    path: "/guides/lisbon-4-day-trip-cost-uk",
    eyebrow: "BUDGET GUIDE · 2027",
    title: "How much does a 4-day trip to Lisbon cost from the UK in 2027?",
    metaTitle: "Lisbon 4-Day Trip Cost from the UK (2027 GBP Budget Breakdown)",
    summary:
      "Indicative 2027 GBP budget breakdown for a 4-day Lisbon break from the UK across Budget, Mid-range and Comfort styles—plus ways to avoid overspending.",
    updatedAt: "2026-12-27",
    intro: [
      "Lisbon remains one of Western Europe's better-value capitals for UK travellers, though accommodation prices have climbed steadily in popular quarters like Chiado and Baixa. Use the indicative bands below to shape a realistic GBP budget before requesting dates.",
      "Note: These are planning ranges per person (assuming two travellers sharing a double room), not live quotes or bookable offers.",
    ],
    table: {
      caption: "Indicative 4-day (3-night) Lisbon total cost per person in GBP",
      headers: ["Expense (per person)", "Budget", "Mid-Range", "Comfort"],
      rows: [
        ["Return UK flight (incl. cabin bag)", "£80–£140", "£130–£220", "£220–£350"],
        ["Accommodation (3 nights, ½ double)", "£110–£165", "£195–£285", "£340–£520"],
        ["Airport transfer & city transit", "£15–£25", "£25–£40", "£45–£70"],
        ["Food, coffee & drinks (4 days)", "£110–£150", "£175–£250", "£290–£420"],
        ["Sights & Sintra/coastal outing", "£35–£55", "£60–£95", "£95–£160"],
        ["Estimated 4-day total (pp)", "£350–£535", "£585–£890", "£990–£1,520"],
      ],
    },
    sections: [
      {
        heading: "Where the biggest swings happen",
        paragraphs: [
          "Return flights and central hotel rooms account for roughly two-thirds of the total. Travelling in April, May or October instead of peak summer school holidays—and booking flights well ahead from London, Manchester, Birmingham or Edinburgh—typically saves the most without lowering trip quality.",
        ],
      },
      {
        heading: "Smart ways to stretch your budget in Lisbon",
        paragraphs: [
          "Eat your main sit-down meal at lunch (prato do dia menus are strong value) and keep dinners lighter in neighbourhood tascas just off the main tourist squares.",
        ],
        bullets: [
          "Take the Red Line metro from Lisbon Airport (LIS) into the centre instead of peak taxis.",
          "Walk downhill from viewpoints (miradouros) and save trams/metro for uphill returns.",
          "Book Sintra palace slots online in advance to avoid paying extra for last-minute reseller packages.",
        ],
      },
    ],
    verdict:
      "Most UK couples planning a comfortable, well-located 4-day Lisbon break in 2027 should budget roughly £600–£900 per person all-in—excluding extra hold luggage or fine-dining splurges.",
    faqs: [
      {
        question: "Is Lisbon expensive for food and coffee in 2027?",
        answer:
          "Everyday espresso, pastries and neighbourhood lunches remain noticeably cheaper than London, though tourist-facing restaurants in Chiado, Baixa and Time Out Market sit closer to UK city prices.",
      },
      {
        question: "Are these prices live flight or hotel quotes?",
        answer:
          "No—they are indicative GBP planning ranges for budgeting. Submit your dates and departure airport in our trip planner for current availability and tailored options.",
      },
    ],
    relatedLinks: [
      { label: "4 days in Lisbon itinerary", href: "/itineraries/portugal/lisbon/4-days" },
      { label: "Lisbon destination guide", href: "/holidays/portugal/lisbon" },
      { label: "Porto vs Lisbon comparison", href: "/guides/porto-vs-lisbon-long-weekend" },
    ],
    chatDestination: "Lisbon",
  },
];

export function getEditorialGuide(slug: string): EditorialGuide | undefined {
  return EDITORIAL_GUIDES.find((g) => g.slug === slug);
}
