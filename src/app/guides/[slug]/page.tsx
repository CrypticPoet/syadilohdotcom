import { cache, Suspense } from "react";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowUpRight, ChevronRight } from "lucide-react";
import TravelNavigation from "@/components/travel/TravelNavigation";
import Footer from "@/components/common/Footer";
import HolidayChat from "@/components/travel/HolidayChat";
import { database, hosted, withStudio } from "@/lib/social/hosted";
import type { Guide } from "@/lib/social/guides";
import {
  EDITORIAL_GUIDES,
  getEditorialGuide,
  type EditorialGuide,
} from "@/lib/travel/editorial-guides";
import { SITE_URL } from "@/lib/travel/repository";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return EDITORIAL_GUIDES.map((g) => ({ slug: g.slug }));
}

const getDynamic = cache(async (slug: string) => {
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
  const { slug } = await params;
  const editorial = getEditorialGuide(slug);
  if (editorial) {
    const url = `${SITE_URL}${editorial.path}`;
    return {
      title: { absolute: `${editorial.metaTitle} | Syadiloh` },
      description: editorial.summary,
      alternates: { canonical: url },
      openGraph: {
        title: editorial.metaTitle,
        description: editorial.summary,
        url,
        siteName: "Syadiloh",
        type: "article",
        locale: "en_GB",
      },
      twitter: {
        card: "summary_large_image",
        title: editorial.metaTitle,
        description: editorial.summary,
      },
    };
  }

  const g = await getDynamic(slug);
  const url = `${SITE_URL}${g.path}`;
  return {
    title: { absolute: `${g.title} | Syadiloh` },
    description: g.summary,
    alternates: { canonical: url },
    openGraph: {
      title: g.title,
      description: g.summary,
      url,
      siteName: "Syadiloh",
      type: "article",
      locale: "en_GB",
    },
    twitter: {
      card: "summary_large_image",
      title: g.title,
      description: g.summary,
    },
  };
}

function EditorialArticle({ g }: { g: EditorialGuide }) {
  const url = `${SITE_URL}${g.path}`;
  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "Article",
      headline: g.title,
      description: g.summary,
      dateModified: g.updatedAt,
      url,
      inLanguage: "en-GB",
      publisher: { "@type": "Organization", name: "Syadiloh", url: SITE_URL },
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
        { "@type": "ListItem", position: 2, name: "Guides", item: `${SITE_URL}/guides` },
        { "@type": "ListItem", position: 3, name: g.title, item: url },
      ],
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: g.faqs.map((faq) => ({
        "@type": "Question",
        name: faq.question,
        acceptedAnswer: { "@type": "Answer", text: faq.answer },
      })),
    },
  ];

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <div className="relative overflow-hidden">
        <TravelNavigation />
        <main className="mx-auto max-w-4xl px-5 pb-16 pt-32 md:px-8 md:pt-40">
          <nav
            aria-label="Breadcrumb"
            className="mb-8 flex flex-wrap items-center gap-2 text-xs font-semibold text-grape/55"
          >
            <Link href="/" className="hover:text-coral">Home</Link>
            <ChevronRight size={12} />
            <Link href="/guides" className="hover:text-coral">Guides</Link>
            <ChevronRight size={12} />
            <span aria-current="page">{g.title}</span>
          </nav>

          <article className="space-y-10">
            <header>
              <p className="text-xs font-bold uppercase tracking-[0.15em] text-coral">
                {g.eyebrow}
              </p>
              <h1 className="mt-4 font-heading text-4xl font-semibold leading-tight md:text-5xl">
                {g.title}
              </h1>
              <p className="mt-5 text-xl leading-relaxed text-grape/75">
                {g.summary}
              </p>
              <p className="mt-4 text-xs text-grape/55">
                Updated{" "}
                <time dateTime={g.updatedAt}>
                  {new Date(g.updatedAt).toLocaleDateString("en-GB", {
                    day: "numeric",
                    month: "long",
                    year: "numeric",
                    timeZone: "UTC",
                  })}
                </time>
              </p>
            </header>

            <div className="space-y-4 text-lg leading-relaxed text-grape/80">
              {g.intro.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </div>

            <div className="overflow-x-auto rounded-3xl border border-grape/10 bg-white">
              <table className="w-full min-w-[540px] text-left text-sm">
                <caption className="px-5 py-4 text-left text-xs font-semibold text-grape/60">
                  {g.table.caption}
                </caption>
                <thead className="bg-periwinkle/15">
                  <tr>
                    {g.table.headers.map((h) => (
                      <th key={h} scope="col" className="p-4 font-semibold">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {g.table.rows.map((row) => (
                    <tr key={row[0]} className="border-t border-grape/5">
                      {row.map((cell, idx) =>
                        idx === 0 ? (
                          <th key={cell} scope="row" className="p-4 font-semibold">
                            {cell}
                          </th>
                        ) : (
                          <td key={`${row[0]}-${idx}`} className="p-4 text-grape/75">
                            {cell}
                          </td>
                        ),
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {g.sections.map((section) => (
              <section key={section.heading} className="space-y-4">
                <h2 className="font-heading text-3xl font-semibold">
                  {section.heading}
                </h2>
                {section.paragraphs.map((p) => (
                  <p key={p} className="leading-relaxed text-grape/80">
                    {p}
                  </p>
                ))}
                {section.bullets?.length ? (
                  <ul className="list-disc space-y-2 pl-5 text-sm leading-relaxed text-grape/80">
                    {section.bullets.map((b) => (
                      <li key={b}>{b}</li>
                    ))}
                  </ul>
                ) : null}
              </section>
            ))}

            <section className="rounded-3xl border border-coral/25 bg-coral/10 p-6 md:p-8">
              <p className="text-xs font-bold uppercase tracking-widest text-coral">
                Quick verdict
              </p>
              <p className="mt-3 text-lg font-medium leading-relaxed text-grape">
                {g.verdict}
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="font-heading text-3xl font-semibold">
                Frequently asked questions
              </h2>
              {g.faqs.map((faq) => (
                <details
                  key={faq.question}
                  className="rounded-2xl border border-grape/10 bg-white p-5"
                >
                  <summary className="cursor-pointer font-semibold">
                    {faq.question}
                  </summary>
                  <p className="mt-3 text-sm leading-relaxed text-grape/75">
                    {faq.answer}
                  </p>
                </details>
              ))}
            </section>

            <nav aria-label="Related guides" className="rounded-3xl bg-white p-6">
              <h2 className="font-heading text-2xl font-semibold">
                Keep planning
              </h2>
              <div className="mt-4 flex flex-wrap gap-3">
                {g.relatedLinks.map((l) =>
                  l.href.startsWith("http") ? (
                    <a
                      key={l.href}
                      href={l.href}
                      className="inline-flex items-center gap-2 rounded-full border border-grape/10 px-5 py-2.5 text-sm font-semibold hover:bg-periwinkle/15"
                    >
                      {l.label}
                      <ArrowUpRight size={15} />
                    </a>
                  ) : (
                    <Link
                      key={l.href}
                      href={l.href}
                      className="inline-flex items-center gap-2 rounded-full border border-grape/10 px-5 py-2.5 text-sm font-semibold hover:bg-periwinkle/15"
                    >
                      {l.label}
                      <ArrowUpRight size={15} />
                    </Link>
                  ),
                )}
              </div>
            </nav>
          </article>

          <div className="mt-12">
            <HolidayChat sourcePath="/holidays" destination={g.chatDestination} />
          </div>
        </main>
        <Footer />
      </div>
    </>
  );
}

async function DynamicArticle({ params }: Props) {
  const g = await getDynamic((await params).slug);
  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "Article",
      headline: g.title,
      description: g.summary,
      url: `${SITE_URL}${g.path}`,
      inLanguage: "en-GB",
      publisher: { "@type": "Organization", name: "Syadiloh", url: SITE_URL },
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
        { "@type": "ListItem", position: 2, name: "Guides", item: `${SITE_URL}/guides` },
        { "@type": "ListItem", position: 3, name: g.title, item: `${SITE_URL}${g.path}` },
      ],
    },
  ];
  return (
    <main className="mx-auto max-w-4xl px-6 py-12">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <nav className="flex items-center justify-between">
        <Link href="/" className="text-3xl font-semibold">
          syadiloh
        </Link>
        <div className="flex gap-5 text-sm font-semibold">
          <Link href="/guides" className="hover:underline">Guides</Link>
          <Link href="/holidays" className="hover:underline">Holidays</Link>
        </div>
      </nav>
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

export default async function Page(props: Props) {
  const { slug } = await props.params;
  const editorial = getEditorialGuide(slug);
  if (editorial) return <EditorialArticle g={editorial} />;
  return (
    <Suspense fallback={<p className="p-12">Opening travel guide…</p>}>
      <DynamicArticle {...props} />
    </Suspense>
  );
}
