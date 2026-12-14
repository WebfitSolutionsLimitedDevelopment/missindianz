import type { Metadata } from 'next';
import Link from 'next/link';
import PageHero from '@/components/PageHero';
import Img from '@/components/Img';
import { VimeoPlayer } from '@/components/Vimeo';
import { SectionHead, CtaBand } from '@/components/Blocks';
import { getSiteData } from '@/lib/content';

export const metadata: Metadata = {
  title: 'About Us: our legacy since 2002',
  description: 'Since 2002 Miss IndiaNZ has helped young Kiwi-Indian women build confidence, cultural pride and leadership. Meet the Rhythm House team behind New Zealand’s longest-running Indian pageant.',
  alternates: { canonical: '/about' },
};

const timeline = [
  ['2002', 'Rhythm House founds Miss IndiaNZ in Auckland, with Hemant Parikh as master of ceremonies, a role he has held at every show since.'],
  ['2008', 'Future Desibeat founder Mahima Shukla-Chopra is a finalist. Years later she returns to the stage as a judge.'],
  ['2022', 'Twenty years of Kiwi-Indian elegance celebrated at SkyCity Theatre.'],
  ['2024', 'Twenty-three contestants from Christchurch, Wellington, Hamilton and Auckland compete before a packed SkyCity Theatre.'],
  ['2025', 'The show moves to the Auckland Town Hall, and the Outstanding Kiwi-Indian Role Model Award is introduced to honour former contestants.'],
  ['2026', 'Miss India South Pacific launches, opening an international stage for women from Australia, Fiji and New Zealand.'],
  ['2027', 'Miss IndiaNZ celebrates 25 years.'],
];

export default async function About() {
  const data = await getSiteData();
  const team = data.people.filter((p) => p.kind === 'team');
  const alumni = data.people.filter((p) => p.kind === 'alumni');
  return (
    <>
      <PageHero image="/images/site/hero-2025-finale.webp" eyebrow="About Miss IndiaNZ" title={<>Confidence, culture and <em className="gold">courage</em></>} lead="For 25 years, Miss IndiaNZ has given young Kiwi-Indian women a stage to discover what they are capable of." />

      <section className="section">
        <div className="wrap split">
          <div className="reveal">
            <div className="eyebrow">Our purpose</div>
            <h2>Not simply a beauty pageant</h2>
            <p className="lead">Miss IndiaNZ is a personal and professional development journey. It is about confidence, cultural identity, leadership and creating opportunities for young women of Indian origin growing up in Aotearoa.</p>
            <p>Contestants take part in workshops on confidence, communication, teamwork, camera presence and handling judgement. They learn from people who work in film, television, fashion, media and dance, and they finish the season on one of the biggest stages in the Kiwi-Indian calendar.</p>
            <p>Our past participants, runners-up and winners come from every background, and many have gone on to careers in medicine, law, finance, media, entertainment and community leadership.</p>
          </div>
          <div className="frame reveal ratio-land"><Img src="/images/site/contestants-2024.webp" alt="Miss IndiaNZ 2024 contestants at a training workshop" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /></div>
        </div>
      </section>

      <section className="section dark">
        <div className="wrap">
          <SectionHead eyebrow="Since 2002" title="A quarter-century on stage" />
          <div className="dates reveal">
            {timeline.map(([y, t]) => (
              <div key={y} style={{ display: 'grid', gridTemplateColumns: '120px 1fr', gap: 24 }}>
                <dd style={{ textAlign: 'left', fontSize: '1.8rem' }}>{y}</dd><dt style={{ fontWeight: 400, color: '#c6cbdb' }}>{t}</dt>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="wrap split wide-left">
          <div className="reveal"><VimeoPlayer id="858959205" poster="/images/site/industry.webp" label="Inside a Miss IndiaNZ workshop" /></div>
          <div className="reveal">
            <div className="eyebrow">Alumni</div>
            <h2>Where they go next</h2>
            {alumni.map((p) => (
              <div key={p.id} style={{ marginBottom: 20 }}>
                <h3 style={{ marginBottom: 4 }}>{p.name}</h3>
                <div className="eyebrow" style={{ margin: '0 0 8px' }}>{p.role}</div>
                <p>{p.bio}</p>
              </div>
            ))}
            <p>Since 2025 the <strong>Miss IndiaNZ Outstanding Kiwi-Indian Role Model Award</strong> has honoured former contestants who make a lasting difference in their communities and professions.</p>
            <Link href="/hall-of-fame#role-model-award" className="link-arrow">The Role Model Award →</Link>
          </div>
        </div>
      </section>

      <section className="section paper" id="team">
        <div className="wrap">
          <SectionHead eyebrow="The team" title="The people behind the show" lead="Miss IndiaNZ is produced by Rhythm House Events & Films, one of New Zealand’s most respected event and film production companies, trusted by Auckland Council, Netflix and Amazon Prime." />
          <div className="grid-3">
            {team.map((p) => (
              <article className="person reveal" key={p.id}>
                {p.photo && <Img src={p.photo} alt={p.name} sizes="(max-width: 640px) 100vw, 33vw" />}
                <h3>{p.name}</h3>
                <div className="role">{p.role}</div>
                <p>{p.bio}</p>
              </article>
            ))}
          </div>
          <div className="btn-row"><a href="https://www.rhythmhouse.co.nz" className="btn btn-line" target="_blank" rel="noopener">Visit Rhythm House</a></div>
        </div>
      </section>

      <CtaBand settings={data.settings} />
    </>
  );
}
