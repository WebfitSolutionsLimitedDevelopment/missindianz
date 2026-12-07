import type { Metadata } from 'next';
import Link from 'next/link';
import PageHero from '@/components/PageHero';
import { faqs } from '@/content/faq';

export const metadata: Metadata = {
  title: 'Frequently asked questions',
  description: 'Answers to common questions about entering Miss IndiaNZ: eligibility, costs, the selection process, rounds, titles and the Miss India South Pacific pathway.',
  alternates: { canonical: '/faq' },
};

export default function Faq() {
  const ld = { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faqs.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) };
  return (
    <>
      <PageHero short image="/images/site/contestants-2024.webp" eyebrow="FAQs" title="Frequently asked questions" />
      <section className="section">
        <div className="narrow">
          {faqs.map((f) => <details className="faq" key={f.q}><summary>{f.q}</summary><div>{f.a}</div></details>)}
          <p style={{ marginTop: 40 }}>Still have a question? <Link href="/contact" style={{ textDecoration: 'underline' }}>Contact us</Link>.</p>
        </div>
      </section>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
    </>
  );
}
