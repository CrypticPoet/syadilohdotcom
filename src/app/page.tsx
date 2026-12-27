import type { Metadata } from "next";
import HomeLanding from "@/components/home/HomeLanding";
import { FAQS } from "@/lib/data";
import { getPageSummaries, SITE_URL } from "@/lib/travel/repository";

export const metadata: Metadata = {
  alternates: { canonical: SITE_URL },
};

export default async function Home() {
  const [destinations, countries] = await Promise.all([
    getPageSummaries(24, 0, "destination"),
    getPageSummaries(10, 0, "country"),
  ]);
  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "Organization",
      name: "Syadiloh",
      url: SITE_URL,
      sameAs: ["https://www.sthgilf.com"],
      contactPoint: {
        "@type": "ContactPoint",
        contactType: "customer service",
        url: `${SITE_URL}/contact`,
        availableLanguage: "English",
      },
    },
    {
      "@context": "https://schema.org",
      "@type": "WebSite",
      name: "Syadiloh",
      url: SITE_URL,
      inLanguage: "en-GB",
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: FAQS.map((faq) => ({
        "@type": "Question",
        name: faq.q,
        acceptedAnswer: { "@type": "Answer", text: faq.a },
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
      <HomeLanding destinations={destinations} countries={countries} />
    </>
  );
}
