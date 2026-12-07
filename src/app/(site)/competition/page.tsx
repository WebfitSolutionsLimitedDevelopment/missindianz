import type { Metadata } from 'next';
import Link from 'next/link';
import PageHero from '@/components/PageHero';
import Img from '@/components/Img';
import { SectionHead, CtaBand } from '@/components/Blocks';
import { getSiteData } from '@/lib/content';
import { faqs } from '@/content/faq';

export const metadata: Metadata = {
  title: 'Competition: eligibility, rounds, judging and key dates',
  description: 'How Miss IndiaNZ works: who can enter, the audition and selection process, workshops and rehearsals, the competition rounds, judging, key dates and fees, and the pathway to Miss India South Pacific.',
  alternates: { canonical: '/competition' },
};

const rounds = [
  ['Made in India', 'Traditional saree'],
  ['Kiwi Girl', 'Evening wear'],
  ['Talent', 'Optional, for the Miss Talent title'],
  ['Q&A', 'Indian ethnic wear'],
  ['Crowning', 'Same attire as Q&A'],
];
const prelim = ['Miss Personality', 'Miss Friendship (voted by contestants)', 'Miss Photogenic', 'Miss Potential Model', 'Miss Popular (public vote)', 'Miss Talent'];

export default async function Competition() {
  const { settings, dates, fees } = await getSiteData();
  return (
    <>
      <PageHero image="/images/site/stage-qa.webp" eyebrow={`Miss IndiaNZ ${settings.season}`} title="How the competition works" lead="From your first registration to the crowning night: everything you need to know before you apply." />

      <nav className="section-sm paper" aria-label="On this page" style={{ paddingBlock: 24, borderBottom: '1px solid var(--line)' }}>
        <div className="wrap tabs" style={{ margin: 0 }}>
          {[['eligibility', 'Eligibility'], ['process', 'Selection'], ['rounds', 'Rounds & titles'], ['judging', 'Judging'], ['dates', 'Dates & fees'], ['pathway', 'South Pacific pathway'], ['faq', 'FAQs']].map(([id, l]) => <a key={id} href={`#${id}`}>{l}</a>)}
        </div>
      </nav>

      <section className="section" id="eligibility">
        <div className="wrap split">
          <div className="reveal">
            <div className="eyebrow">Entry criteria</div>
            <h2>Who can enter</h2>
            <p className="lead">Miss IndiaNZ is open to young women who want to represent the Kiwi-Indian community with pride.</p>
            <ul className="checklist">
              <li>Woman of Indian origin</li>
              <li>Living in New Zealand</li>
              <li>18 years or older</li>
              <li>Not married</li>
              <li>Available for workshops, rehearsals and the grand finale</li>
            </ul>
            <p style={{ marginTop: 20, color: 'var(--muted)' }}>No modelling or stage experience is needed. We are committed to equal opportunities, and our contestants and winners have come from a wide range of backgrounds.</p>
          </div>
          <div className="frame reveal ratio-portrait"><Img src="/images/site/winner-2024.webp" alt="Noor Randhawa, Miss IndiaNZ 2024" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /></div>
        </div>
      </section>

      <section className="section dark" id="process">
        <div className="wrap">
          <SectionHead eyebrow="Audition & selection" title="Your journey to the stage" />
          <div className="grid-4">
            {[
              ['Register', 'Complete the online form with three recent photographs. It’s free and takes about ten minutes.'],
              ['Audition', 'Shortlisted applicants are invited to an audition with the organising team.'],
              ['Finalist offer', 'Selected applicants receive a finalist offer and contestant agreement with the full schedule.'],
              ['Workshops & rehearsals', 'Grooming, confidence and communication workshops, a professional photoshoot, the official launch and stage rehearsals.'],
            ].map(([t, d], i) => (
              <div className="pillar reveal" key={t}><span className="num">{String(i + 1).padStart(2, '0')}</span><h3>{t}</h3><p>{d}</p></div>
            ))}
          </div>
        </div>
      </section>

      <section className="section" id="rounds">
        <div className="wrap">
          <SectionHead eyebrow="Competition format" title="Rounds and titles" lead="Please check the rounds carefully: you’ll bring your own outfits for each one unless an outfit is provided by a partner." />
          <div className="rounds reveal">{rounds.map(([t, d]) => <div key={t}><b>{t}</b><span>{d}</span></div>)}</div>
          <div className="grid-2" style={{ marginTop: 56 }}>
            <div className="reveal"><h3>Main titles</h3><div className="titles"><span>Miss IndiaNZ</span><span>1st Runner-up</span><span>2nd Runner-up</span></div></div>
            <div className="reveal"><h3>Preliminary titles</h3><div className="titles">{prelim.map((p) => <span key={p}>{p}</span>)}</div></div>
          </div>
          <p className="reveal" style={{ marginTop: 28, color: 'var(--muted)', maxWidth: '70ch' }}>The Talent round is optional and open to live performances such as singing or dancing. Miss Talent is judged separately, so choosing not to take part doesn’t affect your chances in the main competition.</p>
        </div>
      </section>

      <section className="section ivory2" id="judging">
        <div className="wrap split wide-right">
          <div className="frame reveal ratio-land"><Img src="/images/site/talent.webp" alt="A contestant performing in the talent round" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /></div>
          <div className="reveal">
            <div className="eyebrow">Judging</div>
            <h2>What our judges look for</h2>
            <p className="lead">Confidence, poise, stage presence, communication and the overall “wow” factor, together with how you would represent the Kiwi-Indian community.</p>
            <p>Each year’s independent panel brings experience from film, fashion, media, dance and the community. Past judges include a former head of a Mumbai film studio, an award-winning stylist and the founder of New Zealand’s leading Bollywood dance school.</p>
            <Link href="/hall-of-fame/2024" className="link-arrow">Meet past judges →</Link>
          </div>
        </div>
      </section>

      <section className="section dark" id="dates">
        <div className="wrap split" style={{ alignItems: 'start' }}>
          <div className="reveal">
            <div className="eyebrow">{settings.season} season</div>
            <h2>Important dates</h2>
            <dl className="dates">{dates.map((d) => <div key={d.id}><dt>{d.label}</dt><dd>{d.date_text}</dd></div>)}</dl>
          </div>
          <div className="reveal">
            <div className="eyebrow">Fees</div>
            <h2>Entry fees</h2>
            <dl className="dates">{fees.map((f) => <div key={f.id}><dt>{f.label}{f.note && <><br /><small style={{ color: '#9aa2b9', fontWeight: 400 }}>{f.note}</small></>}</dt><dd>{f.amount_text}</dd></div>)}</dl>
            <div className="btn-row"><Link href="/enter" className="btn">{settings.announcement.ctaLabel}</Link></div>
          </div>
        </div>
      </section>

      <section className="section" id="pathway">
        <div className="wrap split wide-left">
          <div className="reveal">
            <div className="eyebrow">Represent New Zealand</div>
            <h2>The pathway to Miss India South Pacific</h2>
            <p className="lead">Miss IndiaNZ is the national platform through which selected New Zealand contestants progress to Miss India South Pacific.</p>
            <p>Miss India South Pacific brings together representatives from Australia, Fiji and New Zealand on one international stage. It was created by the team behind Miss IndiaNZ, but the two are separate competitions, each with its own identity, website and title.</p>
            {settings.mispUrl && <a href={settings.mispUrl} className="link-arrow" target="_blank" rel="noopener">Visit Miss India South Pacific →</a>}
          </div>
          <div className="reveal" style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10 }}>
            {[['aotearoa', 'New Zealand'], ['australia', 'Australia'], ['fiji', 'Fiji']].map(([f, l]) => (
              <figure key={f} style={{ margin: 0 }}>
                <div className="card-img" style={{ aspectRatio: '3/4' }}><Img src={`/images/site/${f}.webp`} alt={l} sizes="20vw" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /></div>
                <figcaption className="eyebrow" style={{ marginTop: 10 }}>{l}</figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      <section className="section paper" id="faq">
        <div className="narrow">
          <SectionHead eyebrow="Questions" title="Frequently asked" />
          {faqs.slice(0, 6).map((f) => <details className="faq" key={f.q}><summary>{f.q}</summary><div>{f.a}</div></details>)}
          <div className="btn-row"><Link href="/faq" className="link-arrow">All FAQs →</Link></div>
        </div>
      </section>

      <CtaBand settings={settings} />
    </>
  );
}
