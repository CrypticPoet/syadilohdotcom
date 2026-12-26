import { load } from "cheerio";
import { guideLink, type Guide } from "./guides";

export async function readBytes(response: Response, max: number) {
  const reader = response.body?.getReader();
  if (!reader) throw Error("Empty response");
  const chunks: Uint8Array[] = [];
  let total = 0;
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) return Buffer.concat(chunks);
      total += value.length;
      if (total > max) throw Error("Response exceeds the size limit");
      chunks.push(value);
    }
  } finally {
    await reader.cancel();
  }
}

export async function extractGuide(guide: Guide) {
  if (guide.body && guide.status !== "published") {
    return {
      title: guide.title,
      subject: guide.subject,
      text: [guide.summary, guide.body].join("\n"),
    };
  }
  const response = await fetch(guideLink(guide).split("#")[0], {
    redirect: "error",
    signal: AbortSignal.timeout(20_000),
    headers: { Accept: "text/html" },
  });
  if (
    !response.ok ||
    !response.headers.get("content-type")?.includes("text/html")
  ) {
    throw Error("Could not read the published guide (" + response.status + ")");
  }
  const $ = load((await readBytes(response, 5_000_000)).toString());
  $(
    "script, style, noscript, nav, footer, form, button, #request-itinerary, #flight-planner, [hidden]",
  ).remove();
  const main = $("main").first();
  const title = main.find("h1").first().text().trim() || guide.title;
  const blocks = main
    .find("h2,h3,p,li,td")
    .toArray()
    .map((el) => $(el).text().replace(/\s+/g, " ").trim())
    .filter(Boolean);
  if (!blocks.length)
    throw Error("The guide page has no readable main content.");
  return {
    title,
    subject: guide.subject,
    text: [...new Set(blocks)].join("\n").slice(0, 16_000),
  };
}
