import type { Metadata } from "next";

import PageHero from "@/components/ui/PageHero";
import { getFaq } from "@/lib/api";

export const metadata: Metadata = { title: "Questions fréquentes" };

export default async function FaqPage() {
  const faq = await getFaq();
  const topics = Array.from(new Set(faq.map((f) => f.topic_label)));
  const jsonLd = {
    "@context": "https://schema.org", "@type": "FAQPage",
    mainEntity: faq.map((f) => ({ "@type": "Question", name: f.question, acceptedAnswer: { "@type": "Answer", text: f.answer } })),
  };
  return (
    <>
      <PageHero eyebrow="FAQ" title="Questions fréquentes" crumbs={[{ label: "FAQ" }]} />
      <section className="container-infinia max-w-4xl py-16">
        {topics.map((t) => (
          <div key={t} className="mb-10">
            <h2 className="mb-4 text-lg">{t}</h2>
            <div className="space-y-3">
              {faq.filter((f) => f.topic_label === t).map((f) => (
                <details key={f.id} className="card group p-5 open:border-infinia-cyan">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold text-infinia-night">
                    {f.question}<span className="text-xl text-infinia-orange transition group-open:rotate-45" aria-hidden>+</span>
                  </summary>
                  <p className="mt-3 text-sm leading-relaxed text-infinia-anthracite">{f.answer}</p>
                </details>
              ))}
            </div>
          </div>
        ))}
      </section>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </>
  );
}
