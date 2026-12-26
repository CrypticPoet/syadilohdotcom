import { z } from "zod";
import sources from "../../../content/social/catalogue.json";

export const editorial = z.object({
  brand: z.enum(["syadiloh", "sthgilf"]),
  subject: z
    .string()
    .trim()
    .min(2)
    .max(42)
    .regex(
      /^[A-Za-zÀ-ÿ0-9 ’'.,?!&–-]+$/,
      "Use a short destination or route in Latin letters.",
    ),
  title: z.string().trim().min(4).max(110),
  summary: z.string().trim().min(20).max(360),
  body: z.string().trim().min(80).max(5000),
});
export type Editorial = z.infer<typeof editorial>;
export type Guide = Omit<Editorial, "body"> & {
  id: string;
  path: string;
  hash: string;
  keywords?: string;
  body?: string;
  status?: "draft" | "publishing" | "published";
  author?: string;
  publishedBy?: string;
};
export const catalogue = sources as Guide[];
export function findGuides(text: string, custom: Guide[]) {
  const normalize = (s: string) =>
    s
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, " ")
      .trim();
  const phrase = normalize(text);
  const terms = phrase.split(" ");
  return [...custom, ...catalogue]
    .map((g) => {
      const key = normalize(g.title + " " + g.subject);
      const full = normalize([key, g.brand, g.path, g.keywords].join(" "));
      return {
        g,
        score: key.startsWith(phrase)
          ? 0
          : key.includes(phrase)
            ? 1
            : terms.every((w) => full.includes(w))
              ? 2
              : 3,
      };
    })
    .filter((x) => x.score < 3)
    .sort((a, b) => a.score - b.score)
    .map((x) => x.g);
}
export function guideLink(g: Guide) {
  return (
    "https://www." +
    g.brand +
    ".com" +
    g.path +
    (g.status
      ? ""
      : "#" + (g.brand === "syadiloh" ? "request-itinerary" : "flight-planner"))
  );
}

export function guideByUrl(value: string, guides: Guide[]) {
  let url: URL;
  try {
    url = new URL(value.trim());
  } catch {
    return;
  }
  if (
    !["https:", "http:"].includes(url.protocol) ||
    url.username ||
    url.password ||
    url.port
  )
    return;
  const host = url.hostname.replace(/^www\./, "");
  const path = url.pathname.replace(/\/$/, "");
  return [...catalogue, ...guides].find(
    (g) => host === g.brand + ".com" && path === g.path,
  );
}
