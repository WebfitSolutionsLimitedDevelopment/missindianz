import Link from 'next/link';
import Image from 'next/image';
import type { Metadata } from 'next';
import { getSiteData } from '@/lib/content';
import { VimeoBackground, VimeoPlayer } from '@/components/Vimeo';
import Img from '@/components/Img';
import { SectionHead, WinnerCard, SponsorMarquee, CtaBand } from '@/components/Blocks';
import Instagram from '@/components/Instagram';

export const metadata: Metadata = { alternates: { canonical: '/' } };

const pillars = [
  ['Confidence', 'Two full days of workshops on stage presence, camera confidence and handling judgement with grace, on stage and off.'],
  ['Communication', 'Practise spontaneous speaking, interviews and impromptu Q&A until you can say what you mean, clearly, in any room.'],
  ['Cultural identity', 'Celebrate Indian heritage and Kiwi life together, from the Made in India round in a traditional saree to Kiwi Girl evening wear.'],
  ['Leadership', 'Join a 25-year network of women now leading in medicine, law, business, media, dance and community work.'],
  ['Industry access', 'Learn from Rhythm House’s production team and judges from film, fashion, media and dance, and get promoted through Radio Tarana and Indian Newslink.'],
  ['Sisterhood', 'Contestants arrive as strangers from across Aotearoa and leave as friends. Miss Friendship is voted by the contestants themselves.'],
];

/** Curated mix of stage, crowning and studio shots. */
const instagramPicks = ['2025/04', '2025/13', '2023/07', '2025/09', '2025/15', '2025/18'].map((p) => `/images/gallery/${p}.webp`);


export default async function Home() {
  const data = await getSiteData();
  const { settings } = data;
  const featured = data.winners.filter((w) => w.featured).sort((a, b) => b.year - a.year).slice(0, 3);
  const latest = data.events[0];
  return (
    <>
      <section className="hero">
        <div className="hero-media">
          <Image src="/images/site/hero-2025-crowning.webp" alt="Contestants on stage at the Miss IndiaNZ 2025 crowning" fill priority sizes="100vw" style={{ objectFit: 'cover', objectPosition: '50% 30%' }} />
          {settings.heroVimeoId && <VimeoBackground id={settings.heroVimeoId} />}
        </div>
        <div className="hero-content reveal in">
          <h1 className="hero-logo"><Image src="/images/brand/missindianz-logo.png" alt="Miss IndiaNZ" width={928} height={504} priority sizes="(max-width: 640px) 76vw, 440px" /></h1>
          <p className="hero-tag">Where Kiwi-Indian women <em>shine</em>, since 2002</p>
          <p className="lead">Confidence, culture and leadership on one stage, and New Zealand&rsquo;s path to Miss India South Pacific.</p>
          <div className="btn-row">
            <Link href="/enter" className="btn">{settings.applicationsOpen ? `Apply for ${settings.season}` : 'Register your interest'}</Link>
            <a href="#showreel" className="btn btn-ghost">Watch the showreel</a>
          </div>
        </div>
        <div className="hero-foot"><span>25 years in {settings.season}</span><span>Scroll</span></div>
      </section>

      <section className="announce">
        <div className="wrap announce-inner">
          <div className="announce-year">{settings.season}</div>
          <div>
            <h2>{settings.announcement.title}</h2>
            <p>{settings.announcement.body}</p>
          </div>
          <Link href="/enter" className="btn">{settings.announcement.ctaLabel}</Link>
        </div>
      </section>

      <section className="section">
        <div className="wrap split wide-right">
          <div className="frame reveal ratio-portrait"><Img src="/images/gallery/2023/07.webp" alt="A Miss IndiaNZ 2023 contestant in a white lehenga" sizes="(max-width: 900px) 100vw, 40vw" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /></div>
          <div className="reveal">
            <div className="eyebrow">Our story</div>
            <h2>A legacy of Kiwi-Indian <em className="gold">elegance</em></h2>
            <p className="lead">Rhythm House created Miss IndiaNZ in 2002. It has become New Zealand’s longest-running Indian pageant and one of the best-loved nights on the Kiwi-Indian cultural calendar.</p>
            <p>It has never been only about beauty or fashion. Every season is a development programme in confidence, communication and cultural pride, ending in a sell-out night of fashion, music and dance at venues like SkyCity Theatre and the Auckland Town Hall.</p>
            <Link href="/about" className="link-arrow">Our history →</Link>
            <div className="stats">
              <div className="stat"><b>2002</b><span>First crowned</span></div>
              <div className="stat"><b>500+</b><span>Women on stage</span></div>
              <div className="stat"><b>25</b><span>Years in {settings.season}</span></div>
              <div className="stat"><b>3</b><span>Nations on the pathway</span></div>
            </div>
          </div>
        </div>
      </section>

      <section className="section paper">
        <div className="wrap">
          <SectionHead eyebrow="Why participate" title={<>More than a crown</>} lead="Miss IndiaNZ is a personal and professional development journey for young women of Indian origin living in New Zealand." />
          <div className="grid-3">
            {pillars.map(([t, d], i) => (
              <div className="pillar reveal" key={t}>
                <span className="num">{String(i + 1).padStart(2, '0')}</span>
                <h3>{t}</h3>
                <p>{d}</p>
              </div>
            ))}
          </div>
          <div className="btn-row"><Link href="/competition" className="btn btn-line">How the competition works</Link></div>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <SectionHead eyebrow="Hall of Fame" title="Crowned on our stage" lead="Every title-holder joins a sisterhood that now spans more than two decades, from chartered accountants to dance-school founders." />
          <div className="grid-3">
            {featured.map((w) => <WinnerCard key={w.id} w={w} />)}
            {data.events.filter((e) => !data.winners.some((w) => w.year === e.year && w.title === 'Miss IndiaNZ')).slice(0, Math.max(0, 3 - featured.length)).map((e) => (
              <Link href={`/hall-of-fame/${e.year}`} className="winner reveal" key={e.year}>
                <Img src="/images/site/winner-2025.webp" alt={`Crowning night, ${e.title}`} sizes="(max-width: 640px) 100vw, 33vw" />
                <div className="winner-info"><div className="year">{e.year}</div><h3>Crowning night</h3><span>{e.venue}</span></div>
              </Link>
            ))}
          </div>
          <div className="btn-row"><Link href="/hall-of-fame" className="btn btn-line">Explore the Hall of Fame</Link></div>
        </div>
      </section>

      <section className="section dark" id="pathway" style={{ position: 'relative', overflow: 'hidden' }}>
        <div className="wrap">
          <div className="split wide-left pathway-head">
            <SectionHead eyebrow="The pathway" title={<>From Aotearoa to the <em className="gold">South Pacific</em></>} lead="Miss IndiaNZ is the national stage through which selected New Zealand contestants progress to Miss India South Pacific, bringing together representatives from Australia, Fiji and New Zealand." />
            {(() => {
              const logo = <Image src="/images/brand/misp-logo-gold.png" alt="Miss India South Pacific" width={840} height={618} sizes="(max-width: 900px) 200px, 300px" />;
              return settings.mispUrl
                ? <a href={settings.mispUrl} target="_blank" rel="noopener" className="reveal misp-logo" aria-label="Visit Miss India South Pacific">{logo}</a>
                : <div className="reveal misp-logo">{logo}</div>;
            })()}
          </div>
          <div className="pathway reveal">
            <div><span className="step">Step one</span><h3>Apply</h3><p>Register your interest online with three recent photographs. Shortlisted applicants are invited to audition.</p></div>
            <div><span className="step">Step two</span><h3>Miss IndiaNZ</h3><p>Finalists take part in workshops and rehearsals, then compete on the national stage for the Miss IndiaNZ crown.</p></div>
            <div><span className="step">Step three</span><h3>Miss India South Pacific</h3><p>Selected contestants represent New Zealand against Australia and Fiji at the Miss India South Pacific grand finale.</p></div>
          </div>
          <div className="btn-row">
            {settings.mispUrl ? <a href={settings.mispUrl} className="link-arrow" target="_blank" rel="noopener">Visit Miss India South Pacific →</a> : <Link href="/competition#pathway" className="link-arrow">More about the pathway →</Link>}
          </div>
        </div>
      </section>

      <section className="section paper" id="showreel">
        <div className="wrap">
          <SectionHead eyebrow="Event highlights" title={latest ? `${latest.title} highlights` : 'Highlights'} lead={latest ? `${latest.venue ?? ''}${latest.date_text ? ` · ${latest.date_text}` : ''}` : undefined} />
          {settings.highlightsVimeoId && (
            <div className="reveal"><VimeoPlayer id={settings.highlightsVimeoId} poster="/images/site/hero-2025-finale.webp" label={latest ? `${latest.title} highlights` : 'Highlights'} /></div>
          )}
          <div className="grid-3" style={{ marginTop: 28 }}>
            {[['2025', '/images/site/talent.webp', 'Talent round'], ['2024', '/images/site/celebration-2024.webp', 'Crowning night'], ['2023', '/images/gallery/2023/10.webp', 'Portrait sessions']].map(([y, src, cap]) => (
              <Link href={`/gallery/${y}`} key={y} className="reveal">
                <div className="card-img ratio-portrait"><Img src={src} alt={`${cap}, Miss IndiaNZ ${y}`} sizes="(max-width: 640px) 100vw, 33vw" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /></div>
                <div className="card-caption"><span className="kicker">{y}</span><h3>{cap}</h3></div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="section-sm">
        <div className="wrap center" style={{ marginBottom: 28 }}>
          <div className="eyebrow reveal">With thanks to our partners</div>
        </div>
        <SponsorMarquee sponsors={data.sponsors} />
        <div className="wrap center"><div className="btn-row"><Link href="/partners" className="btn btn-line">Become a partner</Link></div></div>
      </section>

      <Instagram settings={settings} images={instagramPicks} />

      <CtaBand settings={settings} />
    </>
  );
}
