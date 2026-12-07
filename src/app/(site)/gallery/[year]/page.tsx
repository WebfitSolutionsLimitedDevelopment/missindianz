import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import PageHero from '@/components/PageHero';
import GalleryGrid from '@/components/GalleryGrid';
import { getSiteData, galleryYears } from '@/lib/content';
import sizes from '@/content/image-sizes.json';

type P = { params: Promise<{ year: string }> };
const label = (y: string) => (y === 'archive' ? 'Earlier years' : y);
const known = sizes as unknown as Record<string, [number, number]>;

export async function generateStaticParams() {
  return galleryYears(await getSiteData()).map((year) => ({ year }));
}
export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { year } = await params;
  return { title: `Miss IndiaNZ ${label(year)} gallery`, description: `Photos from Miss IndiaNZ ${label(year)}.`, alternates: { canonical: `/gallery/${year}` } };
}

export default async function GalleryYear({ params }: P) {
  const { year } = await params;
  const data = await getSiteData();
  const years = galleryYears(data);
  const imgs = data.gallery.filter((g) => g.year === year);
  if (!imgs.length) notFound();
  const isYear = /^\d{4}$/.test(year) && data.events.some((e) => e.year === Number(year));
  return (
    <>
      <PageHero short image={imgs[0].image_url} eyebrow="Gallery" title={`Miss IndiaNZ ${label(year)}`} lead={`${imgs.length} photos`} />
      <nav className="paper" style={{ borderBottom: '1px solid var(--line)', padding: '20px 0' }} aria-label="Gallery years">
        <div className="wrap tabs" style={{ margin: 0 }}>
          <Link href="/gallery">All</Link>
          {years.map((y) => <Link key={y} href={`/gallery/${y}`} aria-current={y === year ? 'page' : undefined}>{label(y)}</Link>)}
        </div>
      </nav>
      <section className="section-sm">
        <div className="wrap">
          <GalleryGrid label={`Miss IndiaNZ ${label(year)}`} items={imgs.map((g) => ({ src: g.image_url, caption: g.caption, w: known[g.image_url]?.[0], h: known[g.image_url]?.[1] }))} />
          {isYear && <div className="btn-row" style={{ justifyContent: 'center' }}><Link href={`/hall-of-fame/${year}`} className="btn btn-line">{year} results &amp; contestants</Link></div>}
        </div>
      </section>
    </>
  );
}
