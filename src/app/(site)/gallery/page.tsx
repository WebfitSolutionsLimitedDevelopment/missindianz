import type { Metadata } from 'next';
import Link from 'next/link';
import PageHero from '@/components/PageHero';
import Img from '@/components/Img';
import { getSiteData, galleryYears } from '@/lib/content';

export const metadata: Metadata = {
  title: 'Gallery: photos from every Miss IndiaNZ',
  description: 'Photo galleries from Miss IndiaNZ, organised by year: crowning nights, talent rounds, rehearsals and more since 2002.',
  alternates: { canonical: '/gallery' },
};
const yearLabel = (y: string) => (y === 'archive' ? 'Earlier years' : y);

export default async function Gallery() {
  const data = await getSiteData();
  const years = galleryYears(data);
  return (
    <>
      <PageHero short image="/images/site/dance.webp" eyebrow="Gallery" title="Moments from the stage" lead="Organised by year. Tap any photo to view it full size." />
      <section className="section">
        <div className="wrap grid-3">
          {years.map((y) => {
            const imgs = data.gallery.filter((g) => g.year === y);
            return (
              <Link key={y} href={`/gallery/${y}`} className="reveal">
                <div className="card-img ratio-land"><Img src={imgs[0].image_url} alt={`Miss IndiaNZ ${yearLabel(y)}`} sizes="(max-width: 640px) 100vw, 33vw" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /></div>
                <div className="card-caption"><span className="kicker">{imgs.length} photos</span><h3>{yearLabel(y)}</h3></div>
              </Link>
            );
          })}
        </div>
      </section>
    </>
  );
}
