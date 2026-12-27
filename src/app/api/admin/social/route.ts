import { command, guideCommand, Conflict, Limit } from "@/lib/social/store";
import { identity } from "@/lib/social/access";
import { withStudio } from "@/lib/social/hosted";
import { queueView } from "@/lib/social/queue-view";
import type { Guide } from "@/lib/social/guides";
const headers = { "Cache-Control": "private, no-store" };
export async function GET(req: Request) {
  const admin = identity(req.headers);
  if (!admin) return new Response(null, { status: 404 });
  const params = new URL(req.url).searchParams;
  const id = params.get("id");
  if (id) {
    const post = await withStudio(admin, (s) => s.get(id));
    return post
      ? Response.json(post, { headers })
      : new Response(null, { status: 404 });
  }
  const view = queueView.parse(Object.fromEntries(params));
  return Response.json(await withStudio(admin, (s) => s.list(view)), {
    headers,
  });
}
async function publishRoute(g: Guide) {
  const url = new URL(process.env.STHGILF_PUBLISH_URL!);
  if (
    url.protocol !== "https:" &&
    !(process.env.NODE_ENV === "development" && url.hostname === "127.0.0.1")
  )
    throw new Conflict("Check the Sthgilf publication URL.");
  const response = await fetch(url, {
    method: "POST",
    redirect: "error",
    signal: AbortSignal.timeout(10000),
    headers: {
      Authorization: "Bearer " + process.env.STHGILF_PUBLISH_TOKEN,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      id: g.id,
      path: g.path,
      hash: g.hash,
      brand: g.brand,
      title: g.title,
      subject: g.subject,
      summary: g.summary,
      body: g.body,
      approved: true,
    }),
  }).catch(() => null);
  if (
    !response?.ok ||
    (await response.json().catch(() => null))?.hash !== g.hash
  )
    throw new Conflict(
      "Sthgilf did not confirm publication. Check its endpoint and retry the approved guide.",
    );
}
export async function POST(req: Request) {
  const admin = identity(req.headers, true);
  if (!admin) return new Response(null, { status: 403 });
  const parsed = command
    .or(guideCommand)
    .safeParse(await req.json().catch(() => null));
  if (!parsed.success)
    return Response.json(
      { error: parsed.error.issues[0].message },
      { status: 400 },
    );
  const cmd = parsed.data;
  const view = queueView.parse(
    Object.fromEntries(new URL(req.url).searchParams),
  );
  try {
    let guide: Guide | undefined;
    if (cmd.action === "saveGuide")
      guide = await withStudio(admin, (s) => s.saveGuide(cmd), true);
    else if (cmd.action === "publishGuide") {
      guide = await withStudio(
        admin,
        (s) => s.approveGuide(cmd.id, cmd.hash),
        true,
      );
      if (guide.brand === "sthgilf") {
        await publishRoute(guide);
        guide = await withStudio(
          admin,
          (s) => s.approveGuide(cmd.id, cmd.hash, true),
          true,
        );
      }
    } else
      return Response.json(
        await withStudio(
          admin,
          (s) => ({ post: s.run(cmd), ...s.list(view) }),
          true,
        ),
        { headers },
      );
    return Response.json(
      { guide, ...(await withStudio(admin, (s) => s.list(view))) },
      { headers },
    );
  } catch (error) {
    if (error instanceof Conflict || error instanceof Limit)
      return Response.json(
        { error: error.message },
        { status: error instanceof Limit ? 429 : 409 },
      );
    throw error;
  }
}
