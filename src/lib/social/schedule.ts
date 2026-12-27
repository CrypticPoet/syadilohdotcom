import type { Draft, RequestSpec } from "./brief";
import type { Guide } from "./guides";

export const socialBrands = ["syadiloh", "sthgilf"] as const;
export const draftsPerBrand = 2;

export function dailyGuides(
  guides: Guide[],
  posts: Draft[],
  brand: Guide["brand"],
) {
  const lastPost = new Map<string, number>();
  for (const post of posts) {
    const id = post.brief.input.guide;
    lastPost.set(id, Math.max(lastPost.get(id) ?? 0, post.created));
  }
  return guides
    .filter(
      (guide) =>
        guide.brand === brand &&
        (!guide.status || guide.status === "published"),
    )
    .sort(
      (a, b) =>
        Number(lastPost.has(a.id)) - Number(lastPost.has(b.id)) ||
        (lastPost.get(a.id) ?? 0) - (lastPost.get(b.id) ?? 0) ||
        b.path.split("/").length - a.path.split("/").length ||
        a.path.localeCompare(b.path),
    )
    .slice(0, draftsPerBrand);
}

export function scheduledBrief(
  guide: Guide,
  day: string,
  repeated: boolean,
): RequestSpec {
  const angles =
    guide.brand === "syadiloh"
      ? [
          "Show three moments from the published holiday guide and how to tailor them in Smart Mode.",
          "Focus on the pace of the trip, a lesser-known stop and how to book with concierge support.",
          "Show an opening view, an afternoon activity and a slower evening from the guide.",
        ]
      : [
          "Show the departure, a route-specific planning decision and the onward arrival experience.",
          "Focus on the full door-to-door trip and a transfer tip from the flight guide.",
          "Show how to compare flight options in Smart Mode and get help with onward arrangements.",
        ];
  const angle = repeated
    ? Math.floor(Date.parse(day) / 86400000) % angles.length
    : 0;
  return {
    guide: guide.id,
    format: "video",
    headline: "",
    prompt: angles[angle],
  };
}
