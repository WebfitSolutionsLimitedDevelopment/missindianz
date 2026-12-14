import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import PageHero from '@/components/PageHero';
import Img from '@/components/Img';
import { VimeoPlayer } from '@/components/Vimeo';
import { SectionHead } from '@/components/Blocks';
import { getSiteData, hallYears } from '@/lib/content';

type P = { params: Promise<{ year: string }> };

export async function generateStaticParams() {
  return hallYears(await getSiteData()).map((y) => ({ year: String(y) }));
}
export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { year } = await params;
  const data = await getSiteData();
  const w = data.winners.find((x) => x.year === Number(year) && x.title === 'Miss IndiaNZ');
  return {
    title: `Miss IndiaNZ ${year}: results, contestants and highlights`,
    description: `${w ? `${w.name} was crowned Miss IndiaNZ ${year}. ` : ''}Results, title-holders, contestants, judges and video highlights from Miss IndiaNZ ${year}.`,
    alternates: { canonical: `/hall-of-fame/${year}` },
  };
}

export default async function Year({ params }: P) {
  const { year: ys } = await params;
  const year = Number(ys);
  const data = await getSiteData();
  const years = hallYears(data);
  if (!years.includes(year)) notFound();
  const e = data.events.find((x) => x.year === year);
  const winners = data.winners.filter((w) => w.year === year);
  const crown = winners.find((w) => w.title === 'Miss IndiaNZ');
  const contestants = data.contestants.filter((c) => c.year === year);
  const judges = data.people.filter((p) => p.kind === 'judge' && p.year === year);
  const hasGallery = data.gallery.some((g) => g.year === String(year));
  return (
    <>
      <PageHero image={e?.cover_image ?? crown?.photo ?? '/images/site/celebration-2024.webp'} eyebrow={[e?.edition, e?.venue].filter(Boolean).join(' · ') || 'Hall of Fame'} title={e?.title ?? `Miss IndiaNZ ${year}`} lead={e?.date_text ?? undefined} />
      <nav className="paper" style={{ padding: '18px 0 0' }} aria-label="Years">
        <div className="wrap tabs" style={{ marginBottom: 18 }}>
          <Link href="/hall-of-fame">All years</Link>
          {years.map((y) => <Link key={y} href={`/hall-of-fame/${y}`} aria-current={y === year ? 'page' : undefined}>{y}</Link>)}
        </div>
      </nav>

      <section className="section">
        <div className="wrap split wide-right" style={{ alignItems: 'start' }}>
          {crown?.photo ? (
            <div className="frame reveal ratio-portrait"><Img src={crown.photo} alt={`${crown.name}, Miss IndiaNZ ${year}`} style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: '50% 15%' }} /></div>
          ) : <div />}
          <div className="reveal">
            {crown && <><div className="eyebrow">Miss IndiaNZ {year}</div><h2>{crown.name}</h2>{crown.story && <p className="lead">{crown.story}</p>}</>}
            {e?.summary && <p>{e.summary}</p>}
            {winners.length > 0 ? (
              <>
                <h3 style={{ marginTop: 36 }}>Results</h3>
                <dl className="winners-list">{winners.map((w) => <div key={w.id}><dt>{w.title}</dt><dd>{w.name}{w.city ? <small style={{ display: 'block', fontFamily: 'var(--font-body)', fontSize: '.75rem', color: 'var(--muted)' }}>{w.city}</small> : null}</dd></div>)}</dl>
              </>
            ) : <p className="notice">Full results for {year} will be added soon.</p>}
            {hasGallery && <div className="btn-row"><Link href={`/gallery/${year}`} className="link-arrow">View {year} gallery</Link></div>}
          </div>
        </div>
      </section>

      {e && e.vimeo_ids.length > 0 && (
        <section className="section dark">
          <div className="wrap">
            <SectionHead eyebrow="Watch" title={`${year} on video`} />
            <div className={e.vimeo_ids.length > 1 ? 'grid-2' : ''}>
              {e.vimeo_ids.map((id, i) => <div className="reveal" key={id} style={i === 0 && e.vimeo_ids.length > 2 ? { gridColumn: '1 / -1' } : undefined}><VimeoPlayer id={id} poster={data.gallery.filter((g) => g.year === String(year))[i]?.image_url ?? e.cover_image ?? '/images/site/hero-2025-finale.webp'} /></div>)}
            </div>
          </div>
        </section>
      )}

      {contestants.length > 0 && (
        <section className="section paper">
          <div className="wrap">
            <SectionHead eyebrow={`${contestants.length} contestants`} title={`The class of ${year}`} />
            <div className="contestants">
              {contestants.map((c) => (
                <figure key={c.id} className="reveal">
                  {c.photo ? <Img src={c.photo} alt={`${c.name}, Miss IndiaNZ ${year} contestant`} sizes="(max-width: 640px) 50vw, 200px" style={{ width: '100%', aspectRatio: '3/4', objectFit: 'cover', objectPosition: '50% 12%' }} /> : <div style={{ aspectRatio: '3/4', background: 'var(--ivory-2)' }} />}
                  <figcaption>{c.name}</figcaption>
                </figure>
              ))}
            </div>
          </div>
        </section>
      )}

      {judges.length > 0 && (
        <section className="section">
          <div className="wrap">
            <SectionHead eyebrow="Judging panel" title={`${year} judges`} />
            <div className="grid-3 center-row">
              {judges.map((p) => (
                <article className="person reveal" key={p.id}>
                  {p.photo && <Img src={p.photo} alt={p.name} sizes="(max-width: 640px) 100vw, 33vw" />}
                  <h3>{p.name}</h3><div className="role">{p.role}</div><p>{p.bio}</p>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
