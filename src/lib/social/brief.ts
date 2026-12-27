import type { Campaign } from "./storyboard";
import { catalogue, guideLink, type Guide } from "./guides";
import { z } from "zod";
import guides from "../../../content/social/guides.json";
import type { Scene, Palette } from "./art";

export const requestSchema = z
  .object({
    guide: z.string().max(180).default(""),
    customArt: z.boolean().optional(),
    guideUrl: z.string().trim().max(600).optional(),
    format: z.enum(["image", "video"]).default("video"),
    prompt: z.string().trim().max(1200).default(""),
    headline: z
      .string()
      .trim()
      .max(46)
      .regex(
        /^[A-Za-zÀ-ÿ0-9 ’'.,?!&–-]*$/,
        "Use simple Latin letters and punctuation.",
      )
      .default(""),
  })
  .refine((x) => !!(x.guide || x.guideUrl), "Select a guide or paste its URL.");
export type RequestSpec = z.infer<typeof requestSchema>;
export type Channel = "instagram" | "facebook";
export type Shot = {
  scene: Scene;
  palette: Palette;
  title: string;
  label: string;
};
export const channels: Channel[] = ["instagram", "facebook"];
export const samples: RequestSpec[] = [
  {
    guide: "rome",
    format: "image",
    prompt: "Apricot sunset at the Colosseum",
    headline: "Four days in Rome",
  },
  {
    guide: "paris",
    format: "video",
    prompt: "Start in London. Show the train and the Paris skyline.",
    headline: "London to Paris",
  },
  {
    guide: "rome",
    format: "image",
    prompt: "Lilac evening walk by the Tiber",
    headline: "An evening on the Tiber",
  },
  {
    guide: "paris",
    format: "image",
    prompt: "Paris in peach with the Eiffel Tower",
    headline: "Which Paris airport?",
  },
  {
    guide: "rome",
    format: "video",
    prompt:
      "A quiet Roman holiday with ancient arches, the gardens and the river.",
    headline: "Rome at a slower pace",
  },
  {
    guide: "paris",
    format: "image",
    prompt: "Blue train transfer from the airport",
    headline: "Beyond the airfare",
  },
];

type Pitch = {
  hook: string;
  example: string;
  benefit: string;
};

const pitches: Partial<Record<Scene, Pitch>> = {
  rome: {
    hook: "Four days in Rome and a wish list that could fill a fortnight? Take a look at our itinerary for ideas.",
    example:
      "Fit the Colosseum and lunch in Monti into my first day, with time to wander.",
    benefit: "Build your itinerary in Smart Mode",
  },
  river: {
    hook: "Leave an evening free for the Tiber as the lights come on in Trastevere. Where would you go for dinner?",
    example:
      "Give me ideas for a quiet last evening in Rome, with dinner near the river.",
    benefit: "Plan a slower trip with Smart Mode",
  },
  pantheon: {
    hook: "What else fits into a morning by the Pantheon? Explore our Rome guide for ideas, then pick the places that catch your eye.",
    example:
      "Build me a short walk from the Pantheon with a coffee stop in a quiet square.",
    benefit: "Design your own walk in Smart Mode",
  },
  park: {
    hook: "Would you spend the morning in a gallery or under the pines at Villa Borghese? Our Rome itinerary leaves room for either.",
    example:
      "Plan a day around Villa Borghese with a picnic and an optional gallery visit.",
    benefit: "Tell Smart Mode what you love",
  },
  london: {
    hook: "How much of your first day in Paris could you spend exploring? Our London to Paris guide helps you think through the trip from your front door to your hotel.",
    example:
      "I’m flying from London for a weekend in Paris. Help me choose airports that give me more time in the city.",
    benefit: "Plan your flight in Smart Mode",
  },
  paris: {
    hook: "Orly or Charles de Gaulle? Start with your hotel address. It could change which flight you pick from London.",
    example:
      "I’m flying from London and staying south of the Seine. Which Paris airports should I consider?",
    benefit: "Compare airports with Smart Mode",
  },
  rail: {
    hook: "Would you trade an hour in Paris for a lower fare? Compare the journey all the way to your hotel.",
    example:
      "I’m staying near the Louvre. Which airport has an easier train connection?",
    benefit: "Ask Smart Mode about transfers",
  },
  coach: {
    hook: "Considering Beauvais for a Paris weekend? Leave time for the longer coach ride. Our London to Paris guide can help you weigh up the options.",
    example:
      "How would flying into Beauvais affect my first afternoon in Paris?",
    benefit: "Explore airport options in Smart Mode",
  },
};

const scenes = {
  street: /streets?|alleys?|lanes?|caf[eé]s?|cobbles?/,
  castle: /castel|sant.?angelo|d.angelo/,
  river: /river|tiber|bridge/,
  pantheon: /pantheon|square/,
  park: /park|garden|green|borghese/,
  rome: /colosseum|coliseum|arches|arena/,
  london: /london|big ben|clock/,
  paris: /eiffel|paris skyline/,
  coach: /\bcoach\b|\bbus\b|beauvais/,
  rail: /train|rail|transfer/,
  coast: /beach|sea\b|sunset coast|coast|ocean|island/,
  mountains: /mountain|alps|peak|hiking|skiing|snow/,
  city: /city|skyline|downtown/,
  flight: /plane|airport|runway|takeoff|flying|flight/,
} satisfies Record<Scene, RegExp>;
export const sceneNames: Record<Scene, string> = {
  street: "Side streets",
  castle: "Castel Sant’Angelo",
  river: "Tiber",
  pantheon: "Pantheon",
  park: "Gardens",
  rome: "Colosseum",
  london: "London",
  paris: "Eiffel Tower",
  coach: "Coach",
  rail: "Paris train",
  coast: "Coast",
  mountains: "Mountains",
  city: "City",
  flight: "Flight",
};
export function available(g: Guide) {
  const where = (g.subject + " " + g.path).toLowerCase();
  const choices: Scene[] = [];
  if (/\brome\b/.test(where))
    choices.push("rome", "pantheon", "river", "castle");
  if (/\blondon\b/.test(where)) choices.push("london");
  if (/\bparis\b/.test(where)) choices.push("paris", "rail", "coach");
  choices.push(
    ...(g.brand === "syadiloh"
      ? (["street", "park", "city", "coast", "mountains", "flight"] as const)
      : (["flight", "city", "street", "park", "coast", "mountains"] as const)),
  );
  return choices;
}
export function matched(g: Guide, prompt: string) {
  const text = prompt.toLowerCase();
  return available(g)
    .map((scene) => ({ scene, i: text.search(scenes[scene]) }))
    .filter((x) => x.i >= 0)
    .sort((a, b) => a.i - b.i)
    .map((x) => x.scene);
}

export function brief(input: RequestSpec, custom: Guide[] = []) {
  const { guide, format, headline } = input;
  const g =
    catalogue.find((x) => x.id === guide) ?? custom.find((x) => x.id === guide);
  if (!g) throw Error("Unknown guide");
  const holiday = g.brand === "syadiloh",
    video = format === "video";
  const text = input.prompt.toLowerCase();
  const seed = Array.from(text).reduce(
    (n, c) => Math.imul(n ^ c.charCodeAt(0), 16777619) >>> 0,
    2166136261,
  );
  const palette: Palette | undefined = /lilac|purple|twilight|dusk|night/.test(
    text,
  )
    ? "lilac"
    : /blue|aqua|lagoon|teal|mint/.test(text)
      ? "lagoon"
      : /peach|apricot|sunset|warm|pink/.test(text)
        ? "apricot"
        : /evening/.test(text)
          ? "lilac"
          : undefined;
  const hits = matched(g, input.prompt);
  const choices = available(g);
  const fallback = choices.filter(
    (x) => !hits.includes(x) && x !== "mountains" && x !== "coast",
  );
  if (hits.includes("castle") && hits.includes("street") && hits.length === 2) {
    fallback.splice(0, fallback.length, ...(["pantheon", "river"] as const));
  }
  if (
    holiday &&
    fallback.includes("flight") &&
    fallback.length + hits.length > 4
  )
    fallback.splice(fallback.indexOf("flight"), 1);
  const sequence = hits.slice(0, 4);
  if (!hits.length) sequence.push(fallback.shift()!);
  while (sequence.length < 4) {
    const extra = fallback.splice(
      hits.includes("castle") ? 0 : seed % fallback.length,
      1,
    )[0];
    sequence.splice(
      hits.length > 1 ? sequence.length - 1 : sequence.length,
      0,
      extra,
    );
  }
  const scene = sequence[0];
  const title =
    headline ||
    (guide === "rome" && scene === "street"
      ? "A stroll through Rome"
      : guide === "rome" && scene === "castle"
        ? "Castel Sant’Angelo"
        : guide === "rome" && scene === "river"
          ? "A walk by the Tiber"
          : g.subject);
  const brand = g.brand,
    footer = brand + ".com";
  const facts =
    guide === "rome"
      ? guides.rome.days.flatMap((d) => [d.morning, d.afternoon, d.evening])
      : guide === "paris"
        ? guides.paris.advice
        : [g.summary, ...(g.body ? [g.body] : [])];
  const link = guideLink(g);
  const focus = hits.includes("castle")
    ? "Finish the day at Castel Sant’Angelo."
    : scene === "street"
      ? "Leave room for a slow walk and a café stop."
      : scene === "coast"
        ? "Save an afternoon for the coast."
        : scene === "mountains"
          ? "Make time for the mountain views."
          : "";
  const pitch =
    (guide === "rome" &&
      ["rome", "river", "park", "pantheon"].includes(scene)) ||
    (guide === "paris" && ["london", "paris", "coach", "rail"].includes(scene))
      ? pitches[scene]
      : undefined;
  const hook = pitch?.hook ?? [g.title, focus || g.summary].join("\n");
  const example =
    pitch?.example ??
    (holiday
      ? "Create a relaxed itinerary for me, with time for " +
        (hits.includes("castle")
          ? "an evening by Castel Sant’Angelo"
          : scene === "street"
            ? "cafés and quiet streets"
            : "the places in this guide") +
        "."
      : "Compare flight times and airport transfers for my trip.");
  const service = holiday
    ? "Use our guide for inspiration and tailor your trip to your dates and budget. Book through us and your travel concierge will handle the arrangements and stay in touch throughout your trip."
    : "Explore our guide, then compare airports and onward travel with us. Book your flight through us and your travel concierge will handle the details and stay in touch throughout your trip.";
  const body = [
    hook,
    "Try Smart Mode on " + footer + " — “" + example + "”",
    service,
  ].join("\n\n");
  const captions = {
    instagram: body + "\n\nOpen the guide via the link in our bio.",
    facebook: body + "\n\nPlan your trip → " + link,
  };
  const shots: Shot[] = sequence.slice(0, video ? 4 : 1).map((scene, i) => ({
    scene,
    palette:
      palette ?? (["apricot", "lagoon", "lilac"] as const)[(seed + i) % 3],
    title: [
      title,
      "Ask Smart Mode",
      holiday ? "Make it yours" : "Choose your flight",
      "Book with us",
    ][i],
    label: [
      video
        ? hits.includes("castle")
          ? "An evening at Castel Sant’Angelo"
          : holiday
            ? "What would you like to explore?"
            : "How much time could you save?"
        : (pitch?.benefit ?? "Plan your trip with Smart Mode"),
      holiday
        ? hits.includes("street")
          ? "“Plan a walk through quiet streets\nwith a stop for coffee.”"
          : "“Build me a trip around my\nfavourite places in the guide.”"
        : "“Help me compare airports and\ntravel time to my hotel.”",
      holiday
        ? hits.includes("castle")
          ? "Leave the evening free for\na walk by the Tiber."
          : "Choose what inspires you.\nWe’ll tailor your itinerary."
        : "We’ll help you compare the journey\nfrom each airport to your hotel.",
      "Your travel concierge stays in touch\nthroughout your trip.",
    ][i],
  }));
  return {
    input,
    brand,
    link,
    hash: g.hash,
    facts,
    shots,
    captions,
    footer,
    bookingMessage: "Book with a concierge who stays in touch",
    title,
    seed,
  };
}
export type Brief = ReturnType<typeof brief>;
export type Draft = {
  id: string;
  created: number;
  updated: number;
  version: number;
  status: "queued" | "rendering" | "review" | "approved" | "changes" | "failed";
  brief: Brief;
  note: string;
  mediaVersion: number;
  pipeline?: "remotion";
  scheduledDay?: string;
  campaign?: Campaign;
  imageRevisions?: Record<number, string>;
  targets: Channel[];
};
export type Activity = {
  id: string;
  title: string;
  action: string;
  time: number;
};
export type StudioData = {
  posts: Draft[];
  events: Activity[];
  page: number;
  pageCount: number;
  reviewCount: number;
  pending: boolean;
  linkedGuideIds: string[];
  guides: Guide[];
  admin: string;
  generationNotice?: string;
  publishers: string[];
};
