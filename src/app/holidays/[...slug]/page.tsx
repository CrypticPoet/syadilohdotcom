import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getPage, getPageSummaries, SITE_URL } from "@/lib/travel/repository";
import { buildTravelMetadata } from "@/lib/travel/seo";
import GuidePage from "@/components/travel/GuidePage";

type Props = { params: Promise<{ slug: string[] }> };
export async function generateStaticParams() {
  return (await getPageSummaries(50)).filter(p => p.path.startsWith("/holidays/")).map(p => ({ slug: p.path.slice("/holidays/".length).split("/") }));
}
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const page = await getPage(`/holidays/${slug.join("/")}`);
  if (!page) notFound();
  const seo = buildTravelMetadata(page);
  const url = `${SITE_URL}${page.path}`;
  return {
    title: { absolute: `${seo.title} | Syadiloh` },
    description: seo.description,
    alternates: { canonical: url },
    openGraph: {
      title: seo.title,
      description: seo.description,
      url,
      siteName: "Syadiloh",
      type: "article",
      locale: "en_GB",
      images: [{ url: page.content.destination.image.url, alt: page.content.destination.image.alt }],
    },
    twitter: {
      card: "summary_large_image",
      title: seo.title,
      description: seo.description,
      images: [page.content.destination.image.url],
    },
  };
}
export default async function HolidayPage({ params }: Props) {
  const { slug } = await params;
  const page = await getPage(`/holidays/${slug.join("/")}`);
  if (!page) notFound();
  const [related, variants] = await Promise.all([
    getPageSummaries(3, 0, "destination", { country: page.content.destination.country, excludeDestinationId: page.content.destination.id }),
    getPageSummaries(10, 0, undefined, { destinationId: page.content.destination.id }),
  ]);
  return <GuidePage page={page} related={related} variants={variants.filter(p => p.path !== page.path)} />;
}
