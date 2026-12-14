import type { Metadata } from 'next';
import Link from 'next/link';
import PageHero from '@/components/PageHero';
import Img from '@/components/Img';
import { SectionHead } from '@/components/Blocks';
import { getSiteData, hallYears } from '@/lib/content';

export const metadata: Metadata = {
  title: 'Hall of Fame: winners, contestants and results by year',
  description: 'Every Miss IndiaNZ winner, runner-up, title-holder and contestant, organised by year, with event highlights, judges and the stories of our alumni.',
  alternates: { canonical: '/hall-of-fame' },
};

export default async function HallOfFame() {
  const data = await getSiteData();
  const years = hallYears(data);
  const crowned = data.winners.filter((w) => w.title === 'Miss IndiaNZ').sort((a, b) => b.year - a.year);
  return (
    <>
      <PageHero image="/images/site/celebration-2024.webp" eyebrow="Twenty-five years of title-holders" title={<>Hall of <em>Fame</em></>} lead="Every title-holder joins a sisterhood that now spans more than two decades, from chartered accountants to dance-school founders.">
        <nav className="tabs" style={{ margin: '28px 0 0' }} aria-label="Years">
          {years.slice(0, 6).map((y) => <Link key={y} href={`/hall-of-fame/${y}`}>{y}</Link>)}
          <a href="#archive">All years</a>
        </nav>
      </PageHero>
      <div className="wrap">
        {crowned.map((w) => {
          const e = data.events.find((x) => x.year === w.year);
          const yearWinners = data.winners.filter((x) => x.year === w.year && x.id !== w.id).sort((a, b) => a.sort - b.sort);
          const court = yearWinners.filter((x) => x.photo && /runner/i.test(x.title)).slice(0, 3);
          const others = yearWinners.filter((x) => !court.includes(x));
          return (
            <section className="hof-year" key={w.id} id={`y${w.year}`}>
              <div>
                <div className="hof-lead reveal">
                  <div className="ph"><span className="hof-badge">Miss IndiaNZ {w.year}</span>{w.photo && <Img src={w.photo} alt={`${w.name}, Miss IndiaNZ ${w.year}`} sizes="(max-width: 900px) 100vw, 40vw" style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: '50% 15%' }} />}</div>
                  <div>
                    <div className="hof-num">{w.year}</div>
                    <h2>{w.name}</h2>
                    {e?.venue && <div className="hof-sub">Crowned at {e.venue}</div>}
                    {w.story ? <p>{w.story}</p> : e?.date_text ? <p>Crowned {e.date_text}{e.venue ? ` at ${e.venue}` : ''}.</p> : null}
                    <div className="btn-row"><Link href={`/hall-of-fame/${w.year}`} className="btn btn-dark">Full {w.year} results</Link></div>
                  </div>
                </div>
                {court.length > 0 && (
                  <div className="hof-court">
                    {court.map((c) => (
                      <figure key={c.id} className="reveal" style={{ margin: 0 }}>
                        <div className="ph"><Img src={c.photo!} alt={`${c.name}, ${c.title} ${c.year}`} sizes="(max-width: 900px) 33vw, 22vw" style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: '50% 12%' }} /></div>
                        <h3>{c.name}</h3><span>{c.title.replace('1st', 'First').replace('2nd', 'Second')}</span>
                      </figure>
                    ))}
                  </div>
                )}
                {others.length > 0 && (
                  <dl className="winners-list reveal">{others.map((x) => <div key={x.id}><dt>{x.title}</dt><dd>{x.name}</dd></div>)}</dl>
                )}
              </div>
            </section>
          );
        })}
      </div>
      <section className="section paper" id="archive">
        <div className="wrap">
          <SectionHead eyebrow="Archive" title="Every season" lead="Results, contestants, judges and videos from each year." />
          <div className="hof-archive">
            {years.map((y) => {
              const e = data.events.find((x) => x.year === y);
              const w = data.winners.find((x) => x.year === y && x.title === 'Miss IndiaNZ');
              return (
                <Link href={`/hall-of-fame/${y}`} key={y}>
                  <b>{y}</b><span>{w ? w.name : e?.venue ?? 'Results'}</span>
                </Link>
              );
            })}
          </div>
        </div>
      </section>
      <section className="section dark" id="role-model-award">
        <div className="wrap split wide-left">
          <div className="reveal">
            <div className="eyebrow">Since 2025</div>
            <h2>Outstanding Kiwi-Indian Role Model Award</h2>
            <p className="lead">Celebrating former Miss IndiaNZ participants who are bridging cultures and making a positive impact in our communities.</p>
            <ul className="checklist" style={{ color: '#c6cbdb' }}>
              <li style={{ borderColor: 'var(--line-dark)' }}><strong>Sustained community contribution:</strong> ongoing positive impact in the Kiwi-Indian and wider New Zealand communities</li>
              <li style={{ borderColor: 'var(--line-dark)' }}><strong>Professional and personal excellence:</strong> significant accomplishments and leadership in their field</li>
              <li style={{ borderColor: 'var(--line-dark)' }}><strong>Inspirational qualities:</strong> integrity, resilience and empathy</li>
              <li style={{ borderColor: 'var(--line-dark)' }}><strong>Cultural integration:</strong> promoting a harmonious blend of Indian heritage and life in Aotearoa</li>
            </ul>
            <div className="btn-row"><Link href="/contact?topic=nomination" className="btn">Nominate a former contestant</Link></div>
          </div>
          <div className="frame reveal ratio-portrait"><Img src="/images/site/role-model.webp" alt="A former contestant speaking on stage" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /></div>
        </div>
      </section>
    </>
  );
}
