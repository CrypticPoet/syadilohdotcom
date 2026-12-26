import { withStudio, loadMedia } from "@/lib/social/hosted";
import { identity } from "@/lib/social/access";

export async function GET(
  req: Request,
  ctx: { params: Promise<{ id: string }> },
) {
  const admin = identity(req.headers);
  if (!admin) return new Response(null, { status: 404 });
  const { id } = await ctx.params;
  const post = await withStudio(admin, (s) => s.get(id));
  if (!post || !["review", "changes", "approved"].includes(post.status))
    return new Response(null, { status: 404 });
  const query = new URL(req.url).searchParams;
  const video = query.has("video") && post.brief.input.format === "video";
  const promo = !!post.pipeline && query.has("promo");
  const file = video ? "reel.mp4" : promo ? "promo.png" : "preview.jpg";
  const data = await loadMedia(post.id, post.mediaVersion, file);
  if (!data) return new Response(null, { status: 404 });
  const headers = new Headers({
    "Content-Type": video ? "video/mp4" : promo ? "image/png" : "image/jpeg",
    "Cache-Control": "private, no-store",
    "Accept-Ranges": "bytes",
    "X-Content-Type-Options": "nosniff",
  });
  if (query.has("download"))
    headers.set(
      "Content-Disposition",
      `attachment; filename="${post.brief.input.guide}-${id.slice(0, 8)}-${file}"`,
    );
  const range = req.headers.get("range")?.match(/^bytes=(\d+)-(\d*)$/);
  const size = data.length;
  const start = Number(range?.[1] || 0),
    end = Math.min(Number(range?.[2] || size - 1), size - 1);
  if (start > end)
    return new Response(null, {
      status: 416,
      headers: { "Content-Range": `bytes */${size}` },
    });
  if (range) headers.set("Content-Range", `bytes ${start}-${end}/${size}`);
  headers.set("Content-Length", String(end - start + 1));
  return new Response(new Uint8Array(data.subarray(start, end + 1)), {
    headers,
    status: range ? 206 : 200,
  });
}
