export type DestinationDepth = {
  gettingThere: {
    flightTime: string;
    airports: string;
    transfer: string;
    alternative?: string;
  };
  indicativeBudgetGbp: {
    budget: string;
    midRange: string;
    comfort: string;
    note: string;
  };
  seasonalMoments: string[];
  rainyDayIdeas: string[];
  bookingLeadTimes: string[];
  lengthComparison: { length: string; bestFor: string }[];
  relatedGuides: { slug: string; title: string; label: string }[];
};

/**
 * Editorial UK planning context for priority destinations.
 * Budget figures are indicative per-person daily bands (excluding flights)
 * intended for trip shaping rather than live quotes.
 */
export const DESTINATION_DEPTH: Record<string, DestinationDepth> = {
  lyon: {
    gettingThere: {
      flightTime: "Approx. 1h 40m – 2h nonstop from London",
      airports:
        "Lyon–Saint-Exupéry (LYS), served seasonally and year-round from London and select UK regional airports.",
      transfer:
        "The Rhônexpress tram links LYS to Part-Dieu station in around 30 minutes; standard TCL metro/tram connections continue into Presqu'île and Vieux Lyon.",
      alternative:
        "Eurostar from London St Pancras to Paris plus a ~2h TGV direct to Lyon Part-Dieu offers a rail-only option into the city centre.",
    },
    indicativeBudgetGbp: {
      budget: "£70–£105 / person / day",
      midRange: "£125–£185 / person / day",
      comfort: "£220+ / person / day",
      note: "Indicative 2027 planning bands covering half a double room, casual/bouchon meals, local TCL transit and paid sights; excludes return UK flights.",
    },
    seasonalMoments: [
      "June–September brings long riverside evenings along the Rhône and Saône, with outdoor dining peaking in July (avg 21.7°C).",
      "Early December draws major crowds for the Fête des Lumières—accommodation should be reserved months ahead if visiting then.",
      "September (avg 16.8°C, 60 mm rain) balances mild walking weather with quieter streets than mid-summer.",
    ],
    rainyDayIdeas: [
      "Browse the indoor food stalls at Les Halles de Lyon Paul Bocuse and stop for a long counter lunch.",
      "Explore the Musée des Confluences or the Musée Cinéma et Miniature in Vieux Lyon.",
      "Spend a slow afternoon in a traditional Lyonnais bouchon—reserve ahead for dinner and popular weekend lunches.",
    ],
    bookingLeadTimes: [
      "Traditional bouchons & headline dining: reserve 1–3 weeks ahead for Friday and Saturday evenings.",
      "Fête des Lumières (early December): book hotels and Eurostar/TGV legs 4–6 months ahead.",
      "Everyday museums and funicular rides are usually straightforward on the week of travel.",
    ],
    lengthComparison: [
      { length: "2 nights", bestFor: "Compact food-led weekend covering Vieux Lyon, Fourvière and Presqu'île." },
      { length: "3 nights", bestFor: "Relaxed pace adding Croix-Rousse, riverfront walks and Les Halles." },
      { length: "4–5 nights", bestFor: "City base paired with a Beaujolais, Annecy or Rhône Valley day trip." },
    ],
    relatedGuides: [
      {
        slug: "lyon-vs-nice-for-couples",
        title: "Lyon vs Nice: Which French city break is better for couples?",
        label: "Compare Lyon vs Nice",
      },
    ],
  },
  nice: {
    gettingThere: {
      flightTime: "Approx. 2h – 2h 20m nonstop from the UK",
      airports:
        "Nice Côte d'Azur (NCE), one of France's best-connected airports from London, Manchester, Birmingham, Bristol, Edinburgh and other UK cities.",
      transfer:
        "Tram Line 2 runs straight from Terminals 1 and 2 into central Nice (Jean Médecin / Port Lympia) in roughly 25–30 minutes at local fare.",
    },
    indicativeBudgetGbp: {
      budget: "£80–£115 / person / day",
      midRange: "£140–£210 / person / day",
      comfort: "£250+ / person / day",
      note: "Indicative 2027 planning bands per person (sharing a double room, meals, tram/TER hops and museums); summer coastal rates sit toward the upper end.",
    },
    seasonalMoments: [
      "February hosts the annual Nice Carnival, bringing lively parades and cooler mild weather (avg 10.5°C).",
      "May–June and September offer warm Riviera days (17.4–21.5°C) with noticeably lower rain than late autumn.",
      "October–November brings the heaviest rainfall averages (88–123 mm/month), making flexible indoor backups worthwhile.",
    ],
    rainyDayIdeas: [
      "Visit the Musée Matisse in Cimiez or the Musée Marc Chagall near central Nice.",
      "Duck into the covered cafés and boutiques along Rue de France and around Place Masséna.",
      "Take a short covered train ride for a leisurely afternoon museum visit in Antibes or Monaco.",
    ],
    bookingLeadTimes: [
      "Summer Riviera hotels & sea-view balconies: reserve 3–5 months in advance for best choice.",
      "Popular Old Town restaurants and evening terrace tables: book a few days to a week ahead in peak months.",
      "Regional TER trains along the coast (Villefranche, Antibes, Èze) can generally be bought on the day.",
    ],
    lengthComparison: [
      { length: "3 days", bestFor: "Old Town, Promenade des Anglais, Castle Hill and one short coastal outing." },
      { length: "4 days", bestFor: "Balanced break adding a museum morning plus two Riviera train stops." },
      { length: "5–6 days", bestFor: "Slow coastal base covering Antibes, Menton and hillside villages without rushing." },
    ],
    relatedGuides: [
      {
        slug: "lyon-vs-nice-for-couples",
        title: "Lyon vs Nice: Which French city break is better for couples?",
        label: "Compare Nice vs Lyon",
      },
    ],
  },
  porto: {
    gettingThere: {
      flightTime: "Approx. 2h 15m – 2h 35m nonstop from the UK",
      airports:
        "Francisco Sá Carneiro Airport (OPO), with frequent links from London, Manchester, Birmingham, Bristol and Edinburgh depending on season.",
      transfer:
        "Metro Line E connects the airport straight to Trindade in central Porto in about 30 minutes; taxis and rideshares are also affordable compared with many Western European cities.",
    },
    indicativeBudgetGbp: {
      budget: "£55–£85 / person / day",
      midRange: "£95–£145 / person / day",
      comfort: "£175+ / person / day",
      note: "Indicative 2027 planning bands per person (sharing a double, local dining, metro/walking and cellar visits); excludes UK return flights.",
    },
    seasonalMoments: [
      "June brings São João celebrations (night of 23 June)—book well ahead if travelling that week.",
      "June–September is by far Porto's driest stretch (13–49 mm/month) with comfortable 18–20°C averages.",
      "October–March averages 91–138 mm rain/month, so pack waterproof layers and non-slip shoes for steep granite cobbles.",
    ],
    rainyDayIdeas: [
      "Book a guided Port wine cellar tour and tasting across the river in Vila Nova de Gaia.",
      "Explore Mercado do Bolhão for covered food stalls, petiscos and local produce.",
      "Spend a quiet morning in Museu Nacional Soares dos Reis or browse independent bookshops and tiled cafés.",
    ],
    bookingLeadTimes: [
      "Timed Livraria Lello entry and popular Gaia cellar tours: book 1–2 weeks ahead on weekends.",
      "Douro Valley small-group tours and river cruises: reserve 2–4 weeks ahead during May–September.",
      "São João week (June): book accommodation several months in advance.",
    ],
    lengthComparison: [
      { length: "2 days", bestFor: "Whirlwind Ribeira, Baixa and Gaia highlights without leaving the city." },
      { length: "3 days", bestFor: "Comfortable long weekend with one unhurried cellar afternoon and coastal tram trip." },
      { length: "4–5 days", bestFor: "Adds a full Douro Valley day trip or pairing with northern towns like Braga/Guimarães." },
    ],
    relatedGuides: [
      {
        slug: "porto-vs-lisbon-long-weekend",
        title: "Porto vs Lisbon: Which is better for a 3–4 day trip from the UK?",
        label: "Compare Porto vs Lisbon",
      },
    ],
  },
  lisbon: {
    gettingThere: {
      flightTime: "Approx. 2h 40m – 3h nonstop from the UK",
      airports:
        "Humberto Delgado Airport (LIS), with year-round departures from London, Manchester, Birmingham, Bristol and Edinburgh.",
      transfer:
        "LIS sits close to the city centre—the Red Line metro reaches central stations in 25–35 minutes, and taxis or rideshares typically take 15–25 minutes off-peak.",
    },
    indicativeBudgetGbp: {
      budget: "£65–£95 / person / day",
      midRange: "£115–£165 / person / day",
      comfort: "£200+ / person / day",
      note: "Indicative 2027 planning bands per person (sharing a double, cafés/dinners, public transit and major sights); excludes UK flights.",
    },
    seasonalMoments: [
      "June marks the Festas de Lisboa (peaking around Santo António on 12–13 June) with lively street parties in Alfama.",
      "May–September is very dry (3–31 mm/month) with pleasant Atlantic breezes keeping average temperatures around 17–20.5°C.",
      "April and October remain mild (15–18.6°C) with fewer peak-summer queues at Belém and Sintra.",
    ],
    rainyDayIdeas: [
      "Visit the Calouste Gulbenkian Museum or the National Tile Museum (Museu Nacional do Azulejo).",
      "Eat indoors at Time Out Market or traditional neighbourhood tascas.",
      "Tour the indoor halls of the Oceanário de Lisboa in Parque das Nações.",
    ],
    bookingLeadTimes: [
      "Sintra palaces (especially Pena Palace timed slots): reserve 2–4 weeks ahead in spring and summer.",
      "Popular restaurants in Chiado, Príncipe Real and Alfama: book 1–2 weeks ahead for weekend dinners.",
      "Hotels in Baixa/Chiado for June festival week or autumn half-term: book 3+ months early.",
    ],
    lengthComparison: [
      { length: "3 days", bestFor: "Historic hills, Alfama, Baixa/Chiado and Belém at a brisker pace." },
      { length: "4 days", bestFor: "Sweet spot—leaves room for either Sintra or Cascais without rushing." },
      { length: "5+ days", bestFor: "Relaxed pace covering both Sintra and the coast, or pairing with Porto by train." },
    ],
    relatedGuides: [
      {
        slug: "porto-vs-lisbon-long-weekend",
        title: "Porto vs Lisbon: Which is better for a 3–4 day trip from the UK?",
        label: "Compare Lisbon vs Porto",
      },
      {
        slug: "lisbon-4-day-trip-cost-uk",
        title: "How much does a 4-day trip to Lisbon cost from the UK in 2027?",
        label: "See 4-day GBP budget",
      },
    ],
  },
  rome: {
    gettingThere: {
      flightTime: "Approx. 2h 25m – 2h 45m nonstop from the UK",
      airports:
        "Fiumicino (FCO) handles most full-service and UK flights; Ciampino (CIA) serves select low-cost carriers.",
      transfer:
        "From FCO, the Leonardo Express train runs nonstop to Roma Termini in 32 minutes. From CIA, regional shuttles connect to Termini in roughly 40 minutes.",
    },
    indicativeBudgetGbp: {
      budget: "£75–£110 / person / day",
      midRange: "£135–£195 / person / day",
      comfort: "£240+ / person / day",
      note: "Indicative 2027 planning bands per person (sharing a double, meals, local transit and paid timed tickets); central stays rise sharply in spring and autumn.",
    },
    seasonalMoments: [
      "April–May (13.9–18.0°C) and October (17.2°C) are prime walking windows—book key tickets early.",
      "July–August averages 26°C+ with strong midday sun; plan outdoor ruins before 10:00 and rest indoors after lunch.",
      "November averages the highest rainfall (114 mm/month), while January–February offer the calmest museum queues.",
    ],
    rainyDayIdeas: [
      "Duck into the Pantheon or Rome's vast array of free historic basilicas.",
      "Spend a unhurried afternoon at Galleria Doria Pamphilj or the Capitoline Museums.",
      "Book a long Roman trattoria lunch in Monti or Testaccio.",
    ],
    bookingLeadTimes: [
      "Colosseum / Roman Forum official timed tickets: check release windows 30 days ahead.",
      "Vatican Museums & Sistine Chapel: reserve 4–8 weeks ahead in spring, summer and October half-term.",
      "Galleria Borghese: strictly timed—book 3–6 weeks ahead as walk-ups rarely succeed.",
    ],
    lengthComparison: [
      { length: "3 days", bestFor: "Headline Ancient Rome, Historic Centre and Vatican essentials with tight planning." },
      { length: "4 days", bestFor: "Adds breathing room for Villa Borghese, Trastevere and slower neighbourhood meals." },
      { length: "5 days", bestFor: "Comfortably includes an Appian Way, Ostia Antica or Tivoli day trip." },
    ],
    relatedGuides: [
      {
        slug: "rome-3-days-vs-4-days",
        title: "Rome in 3 days vs 4 days: How to plan your trip (and what to cut)",
        label: "Compare 3 vs 4 days in Rome",
      },
    ],
  },
  athens: {
    gettingThere: {
      flightTime: "Approx. 3h 35m – 3h 55m nonstop from the UK",
      airports:
        "Athens International Airport (ATH), connected directly to London, Manchester and seasonal UK regional hubs.",
      transfer:
        "Metro Line 3 runs straight from ATH to Syntagma and Monastiraki in around 40 minutes; the X95 airport bus operates 24/7.",
    },
    indicativeBudgetGbp: {
      budget: "£60–£90 / person / day",
      midRange: "£105–£155 / person / day",
      comfort: "£190+ / person / day",
      note: "Indicative 2027 planning bands per person (sharing a double, tavernas, metro and museums); excludes UK return flights.",
    },
    seasonalMoments: [
      "April–May (14.8–19.9°C) and September–October (19.1–23.7°C) are ideal for climbing the Acropolis comfortably.",
      "July–August averages 27.4–27.5°C and very little rain (8–11 mm/month)—enter the Acropolis at opening slot.",
      "Winter (December–February, 9–11°C) offers dramatically quieter archaeological sites and strong hotel value.",
    ],
    rainyDayIdeas: [
      "Spend 2–3 unhurried hours inside the Acropolis Museum and its café overlooking the rock.",
      "Explore the National Archaeological Museum or the Benaki Museum of Greek Culture.",
      "Browse spice shops and indoor counters around Varvakios Central Market.",
    ],
    bookingLeadTimes: [
      "Acropolis timed-entry slots: reserve 2–4 weeks ahead between April and October.",
      "Rooftop restaurants facing the Acropolis: book at least a week ahead for sunset tables.",
      "Day trips to Delphi or Cape Sounion: reserve a week ahead in shoulder/peak months.",
    ],
    lengthComparison: [
      { length: "2 days", bestFor: "Focused pre-island stop covering Acropolis, Museum and Plaka." },
      { length: "3 days", bestFor: "Adds Koukaki/Psyrri dining, Ancient Agora and sunset viewpoints without rushing." },
      { length: "4–5 days", bestFor: "City break paired with a Saronic island ferry (Aegina/Hydra) or Delphi day trip." },
    ],
    relatedGuides: [],
  },
  seville: {
    gettingThere: {
      flightTime: "Approx. 2h 40m – 2h 55m nonstop from the UK",
      airports:
        "Seville Airport (SVQ), linked directly from London and select UK regional airports depending on season.",
      transfer:
        "The EA (Especial Aeropuerto) bus connects SVQ to central stops including Santa Justa station and Plaza de Armas in roughly 30–35 minutes.",
    },
    indicativeBudgetGbp: {
      budget: "£55–£85 / person / day",
      midRange: "£100–£145 / person / day",
      comfort: "£175+ / person / day",
      note: "Indicative 2027 planning bands per person (sharing a double, tapas, local transit and heritage tickets); prices spike during Semana Santa and Feria de Abril.",
    },
    seasonalMoments: [
      "March–April hosts Semana Santa and Feria de Abril—spectacular atmosphere, sharply higher hotel rates.",
      "June–August averages 25.3–28.6°C with virtually zero rain (1–5 mm/month); midday heat can exceed expectations.",
      "October–November and February–May offer far more comfortable walking conditions for sightseeing.",
    ],
    rainyDayIdeas: [
      "Visit the Museo de Bellas Artes de Sevilla, housed in a calm former convent.",
      "Take shelter inside Seville Cathedral and explore the indoor exhibitions at Archivo de Indias.",
      "Spend a long afternoon hopping between covered tapas bars in Santa Cruz or Triana.",
    ],
    bookingLeadTimes: [
      "Real Alcázar timed tickets: book 3–6 weeks ahead in spring and autumn.",
      "Seville Cathedral & Giralda tower slots: reserve 1–2 weeks ahead on weekends.",
      "Semana Santa & Feria de Abril: secure accommodation 4–6 months in advance.",
    ],
    lengthComparison: [
      { length: "2 days", bestFor: "Compact taste of Alcázar, Cathedral, Plaza de España and evening tapas." },
      { length: "3 days", bestFor: "Balanced short break adding Triana, quieter museums and shaded courtyard time." },
      { length: "4–5 days", bestFor: "Easy Andalusian pairing with a ~45 min high-speed train to Córdoba." },
    ],
    relatedGuides: [],
  },
  algarve: {
    gettingThere: {
      flightTime: "Approx. 2h 45m – 3h nonstop from the UK",
      airports:
        "Faro Airport (FAO), widely served from UK airports including London, Manchester, Birmingham, Bristol, Edinburgh and Glasgow.",
      transfer:
        "Car hire or pre-booked transfers are easiest for Lagos and western resort towns (~1h from FAO); train and bus options connect Faro east toward Tavira.",
    },
    indicativeBudgetGbp: {
      budget: "£60–£90 / person / day",
      midRange: "£110–£165 / person / day",
      comfort: "£200+ / person / day",
      note: "Indicative 2027 planning bands per person (sharing a double/apartment, meals, local travel); July–August family accommodation prices peak.",
    },
    seasonalMoments: [
      "June–September is remarkably dry (1–23 mm/month) with 21.5–23.8°C averages.",
      "May and October suit coastal walking and quieter family stays at noticeably lower accommodation rates.",
      "Winter (December–February, 12.9–13.9°C) is mild by UK standards and popular for golf and long coastal paths.",
    ],
    rainyDayIdeas: [
      "Explore Faro's old-town walls, municipal museum and indoor cafés.",
      "Visit traditional covered municipal markets such as Loulé Market (Saturdays are busiest).",
      "Plan a relaxed long lunch featuring fresh cataplana seafood in Lagos or Tavira.",
    ],
    bookingLeadTimes: [
      "July–August family villas and beachfront apartments: reserve 4–6 months ahead.",
      "Popular boat trips to Benagil-area caves: book a week ahead during school holidays.",
      "Car hire from FAO in peak summer: reserve early to avoid inflated last-minute rates.",
    ],
    lengthComparison: [
      { length: "4–5 days", bestFor: "Single coastal base around Lagos, Faro or Tavira with minimal driving." },
      { length: "7 days", bestFor: "Classic UK family week with beach days, boat trip and one inland market town." },
      { length: "10+ days", bestFor: "Split stay between eastern Algarve (Tavira) and western cliffs (Lagos)." },
    ],
    relatedGuides: [
      {
        slug: "best-time-to-visit-algarve-with-kids",
        title: "Best time to visit the Algarve with kids (month-by-month guide)",
        label: "Algarve with kids weather guide",
      },
    ],
  },
};
