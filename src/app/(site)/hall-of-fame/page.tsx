import type { Metadata } from 'next';
import Link from 'next/link';
import PageHero from '@/components/PageHero';
import Img from '@/components/Img';
import { SectionHead, WinnerCard } from '@/components/Blocks';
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
      <PageHero image="/images/site/celebration-2024.webp" eyebrow="Hall of Fame" title="Crowned on our stage" lead="Twenty-five years of winners, contestants and the women they became." />
      <section className="section">
        <div className="wrap">
          <SectionHead eyebrow="Title-holders" title="Miss IndiaNZ winners" />
          <div className="grid-3">{crowned.map((w) => <WinnerCard key={w.id} w={w} />)}</div>
        </div>
      </section>
      <section className="section paper">
        <div className="wrap">
          <SectionHead eyebrow="Archive" title="Results by year" lead="Results, contestants, judges and videos from each season." />
          <div className="grid-4">
            {years.map((y) => {
              const e = data.events.find((x) => x.year === y);
              const w = data.winners.find((x) => x.year === y && x.title === 'Miss IndiaNZ');
              return (
                <Link href={`/hall-of-fame/${y}`} key={y} className="reveal">
                  <div className="card-img ratio-portrait">{(e?.cover_image ?? w?.photo) && <Img src={(e?.cover_image ?? w?.photo)!} alt={`Miss IndiaNZ ${y}`} sizes="(max-width: 640px) 50vw, 25vw" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />}</div>
                  <div className="card-caption"><span className="kicker">{e?.venue ?? 'Miss IndiaNZ'}</span><h3>{y}</h3>{w && <p>Winner: {w.name}</p>}</div>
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
            <div className="btn-row"><Link href="/contact?topic=nomination" className="btn btn-ghost">Nominate a former contestant</Link></div>
          </div>
          <div className="frame reveal ratio-portrait"><Img src="/images/site/role-model.webp" alt="A former contestant speaking on stage" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /></div>
        </div>
      </section>
    </>
  );
}
