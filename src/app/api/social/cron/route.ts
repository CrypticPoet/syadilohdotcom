import { timingSafeEqual } from "node:crypto";
import { hosted, withStudio } from "@/lib/social/hosted";

export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  const actual = Buffer.from(request.headers.get("authorization") ?? "");
  const expected = Buffer.from("Bearer " + secret);
  if (
    !secret ||
    actual.length !== expected.length ||
    !timingSafeEqual(actual, expected)
  ) {
    return new Response(null, { status: 401 });
  }
  if (!hosted()) return new Response(null, { status: 404 });
  const result = await withStudio(
    "daily schedule",
    (store) => store.scheduleDaily(),
    true,
  );
  return Response.json(
    {
      day: result.day,
      alreadyScheduled: result.alreadyScheduled,
      queued: result.queued.map(({ id, brief }) => ({
        id,
        brand: brief.brand,
        guide: brief.input.guide,
      })),
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}
