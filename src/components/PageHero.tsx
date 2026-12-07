import Image from 'next/image';
import type { ReactNode } from 'react';

export default function PageHero({ image, eyebrow, title, lead, short, children }: {
  image: string; eyebrow?: string; title: ReactNode; lead?: ReactNode; short?: boolean; children?: ReactNode;
}) {
  return (
    <section className={`page-hero${short ? ' short' : ''}`}>
      <Image src={image} alt="" fill priority sizes="100vw" style={{ objectFit: 'cover' }} />
      <div className="wrap on-image">
        {eyebrow && <div className="eyebrow">{eyebrow}</div>}
        <h1>{title}</h1>
        {lead && <p className="lead">{lead}</p>}
        {children}
      </div>
    </section>
  );
}
