import { readFileSync, writeFileSync } from "node:fs";
import { z } from "zod";
import { pageSchema } from "../src/lib/travel/types";

function published(file: string, path: string) {
  const manifest = z
    .object({
      schemaVersion: z.literal(1),
      pages: z.array(
        z.object({
          path: z.string(),
          hash: z.string().length(64),
          content: z.unknown(),
        }),
      ),
    })
    .parse(JSON.parse(readFileSync(file, "utf8")));
  const page = manifest.pages.find((p) => p.path === path);
  if (!page) throw Error("Missing published guide " + path);
  return page;
}

const holiday = published(
  "content/travel/published.json",
  "/itineraries/italy/rome/4-days",
);
const rome = pageSchema.parse(holiday.content);
if (
  rome.destination.id !== "rome" ||
  rome.days !== 4 ||
  rome.type !== "itinerary"
)
  throw Error("Unexpected itinerary");
const flight = published(
  "../sthgilf.com/content/flights/published.json",
  "/flights/from/london/to/paris",
);
const paris = z
  .object({
    type: z.literal("route"),
    origin: z.object({ id: z.literal("london") }),
    destination: z.object({ id: z.literal("paris") }),
    routes: z.array(
      z.object({
        origin: z.string(),
        destination: z.string(),
        advice: z.array(z.string()).min(3),
      }),
    ),
  })
  .parse(flight.content);
const route = paris.routes.find(
  (r) => r.origin === "london" && r.destination === "paris",
);
if (!route) throw Error("Missing route");
const projection = {
  rome: {
    path: holiday.path,
    hash: holiday.hash,
    days: rome.destination.days.slice(0, rome.days),
  },
  paris: { path: flight.path, hash: flight.hash, advice: route.advice },
};
writeFileSync(
  "content/social/guides.json",
  JSON.stringify(projection, null, 2) + "\n",
);

const city = z.object({
  name: z.string(),
  airports: z
    .array(z.object({ code: z.string(), name: z.string() }))
    .optional(),
});
const catalogue = (["syadiloh", "sthgilf"] as const).flatMap((brand) => {
  const file =
    brand === "syadiloh"
      ? "content/travel/published.json"
      : "../sthgilf.com/content/flights/published.json";
  const pages = z
    .array(
      z.object({
        path: z.string(),
        hash: z.string().length(64),
        content: z.object({
          title: z.string(),
          description: z.string(),
          origin: city.optional(),
          destination: city.optional(),
          days: z.number().optional(),
          type: z.string(),
        }),
      }),
    )
    .parse(JSON.parse(readFileSync(file, "utf8")).pages);
  return pages.map(({ path, hash, content: c }) => {
    const id =
      path === holiday.path
        ? "rome"
        : path === flight.path
          ? "paris"
          : path.slice(1).replaceAll("/", "-");
    const title =
      id === "rome"
        ? "Rome in four days"
        : id === "paris"
          ? "London to Paris"
          : c.title;
    const subject =
      c.origin && c.destination
        ? c.origin.name + " to " + c.destination.name
        : c.type === "itinerary"
          ? c.days + " days in " + c.destination?.name
          : c.title.split(/[:,]/)[0];
    const keywords = [c.origin, c.destination]
      .flatMap(
        (city) => city?.airports?.map((a) => a.code + " " + a.name) ?? [],
      )
      .join(" ");
    return {
      id,
      brand,
      title,
      subject,
      summary: c.description,
      path,
      hash,
      keywords,
    };
  });
});
if (new Set(catalogue.map((g) => g.id)).size !== catalogue.length)
  throw Error("Duplicate guide ID");
writeFileSync(
  "content/social/catalogue.json",
  JSON.stringify(catalogue, null, 2) + "\n",
);
