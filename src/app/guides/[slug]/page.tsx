import { cache, Suspense } from "react";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import Link from "next/link";
import HolidayChat from "@/components/travel/HolidayChat";
import { database, hosted, withStudio } from "@/lib/social/hosted";
import type { Guide } from "@/lib/social/guides";

type Props = { params: Promise<{ slug: string }> };
const get = cache(async (slug: string) => {
  await connection();
  if (!/^[a-z0-9-]{1,76}$/.test(slug)) notFound();
  const path = "/guides/" + slug;
  let guide: Guide | undefined;
  if (hosted() && process.env.SOCIAL_DATABASE_URL) {
    const sql = database();
    const [row] =
      await sql`SELECT g FROM social_state, jsonb_array_elements(data::jsonb->'guides') g WHERE id=1 AND g->>'status'='published' AND g->>'brand'='syadiloh' AND g->>'path'=${path}`;
    guide = row?.g;
  } else if (!process.env.VERCEL && process.env.SOCIAL_PILOT === "local") {
    guide = await withStudio("reader", (s) =>
      s
        .list()
        .guides.find(
          (g) =>
            g.brand === "syadiloh" &&
            g.status === "published" &&
            g.path === path,
        ),
    );
  }
  if (!guide) notFound();
  return guide;
});
export async function generateMetadata({ params }: Props) {
  const g = await get((await params).slug);
  return {
    title: g.title + " | syadiloh",
    description: g.summary,
    alternates: { canonical: "https://www.syadiloh.com" + g.path },
  };
}
async function Article({ params }: Props) {
  const g = await get((await params).slug);
  return (
    <main className="mx-auto max-w-4xl px-6 py-12">
      <Link href="/" className="text-3xl font-semibold">
        syadiloh
      </Link>
      <article className="my-12 max-w-3xl break-words">
        <p className="mb-4 font-bold uppercase tracking-widest">{g.subject}</p>
        <h1 className="text-4xl font-semibold md:text-6xl">{g.title}</h1>
        <p className="my-8 text-xl leading-relaxed">{g.summary}</p>
        <div className="whitespace-pre-line text-lg leading-loose">
          {g.body}
        </div>
      </article>
      <HolidayChat sourcePath="/holidays" destination={g.subject} />
    </main>
  );
}
export default function Page(props: Props) {
  return (
    <Suspense fallback={<p>Opening travel guide…</p>}>
      <Article {...props} />
    </Suspense>
  );
}
