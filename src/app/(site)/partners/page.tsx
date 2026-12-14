import type { Metadata } from 'next';
import PageHero from '@/components/PageHero';
import Img from '@/components/Img';
import EnquiryForm from '@/components/EnquiryForm';
import { SectionHead, SponsorWall } from '@/components/Blocks';
import { getSiteData } from '@/lib/content';

export const metadata: Metadata = {
  title: 'Partners & sponsorship',
  description: 'Partner with Miss IndiaNZ and reach the Kiwi-Indian community. Sponsorship opportunities, our current partners and a sponsorship enquiry form.',
  alternates: { canonical: '/partners' },
};

const reasons = [
  ['A loyal, engaged audience', 'A sell-out night on the Kiwi-Indian cultural calendar, followed by families and communities across New Zealand.'],
  ['Months of visibility', 'From launch to grand finale, partners feature across social media, video content, event signage and ethnic media coverage.'],
  ['Meaningful impact', 'Support confidence, leadership and cultural pride among the next generation of young Kiwi-Indian women.'],
  ['Packages for every budget', 'From presenting partner to in-kind and category partnerships, including fashion, beauty, travel and media.'],
];

export default async function Partners() {
  const { sponsors, settings } = await getSiteData();
  const seasons = Array.from(new Set(sponsors.map((s) => s.season).filter(Boolean))).sort().reverse();
  return (
    <>
      <PageHero image="/images/site/auckland-town-hall.webp" eyebrow="Partners" title={<>Be part of something <em className="gold">extraordinary</em></>} lead="Miss IndiaNZ has been a New Zealand favourite since 2002. Our partners help make it possible." />

      <section className="section">
        <div className="wrap">
          <SectionHead eyebrow="Sponsorship" title="Why partner with Miss IndiaNZ" lead="Produced by Rhythm House, trusted by organisations including Auckland Council, Netflix and Amazon Prime." />
          <div className="grid-4">{reasons.map(([t, d], i) => <div className="pillar reveal" key={t}><span className="num">{String(i + 1).padStart(2, '0')}</span><h3 style={{ fontSize: '1.4rem' }}>{t}</h3><p>{d}</p></div>)}</div>
        </div>
      </section>

      <section className="section paper">
        <div className="wrap">
          <SectionHead eyebrow={seasons.length ? `${seasons.join(', ')} season` : 'Our partners'} title="Thank you to our partners" />
          <SponsorWall sponsors={sponsors} />
        </div>
      </section>

      <section className="section dark">
        <div className="wrap split" style={{ alignItems: 'start' }} id="enquire">
          <div className="reveal">
            <div className="eyebrow">Sponsorship proposal</div>
            <h2>Let’s talk</h2>
            <p className="lead">Tell us about your organisation and we’ll send through the {settings.season} sponsorship proposal and packages.</p>
            {settings.sponsorshipProposalUrl ? (
              <div className="btn-row"><a href={settings.sponsorshipProposalUrl} className="btn" target="_blank" rel="noopener">Download the {settings.season} proposal (PDF)</a></div>
            ) : (
              <p style={{ color: 'rgba(255,255,255,.7)' }}>The {settings.season} proposal is being finalised. Send an enquiry and we’ll email it to you as soon as it’s ready.</p>
            )}
            <div className="frame" style={{ marginTop: 40, maxWidth: 420 }}><Img src="/images/site/desi-threads.webp" alt="Sneha Saini of partner Desi Threads" sizes="420px" /></div>
            <p style={{ marginTop: 34, fontSize: '.95rem' }}>In 2025, partner <strong style={{ color: 'var(--ivory)' }}>Desi Threads</strong> met every contestant one-on-one and curated a custom lehenga for each of them, a collaboration celebrating individuality and Indian craftsmanship.</p>
          </div>
          <div className="reveal light-box enquiry-box" style={{ background: 'var(--ivory)', padding: 'clamp(24px, 4vw, 48px)', color: 'var(--ink)' }}>
            <h3>Sponsorship enquiry</h3>
            <EnquiryForm kind="sponsorship" orgField="Organisation" messageLabel="What would you like to achieve as a partner?" submitLabel="Send enquiry" />
          </div>
        </div>
      </section>
    </>
  );
}
