import Image from 'next/image';
import type { ReactNode } from 'react';

/** Inner page header: photo under a wine overlay (or the plain brand gradient), with the title in white. */
export default function PageHero({ image, imagePosition, eyebrow, title, lead, short, children }: {
  image?: string; imagePosition?: string; eyebrow?: string; title: ReactNode; lead?: ReactNode; short?: boolean; children?: ReactNode;
}) {
  return (
    <section className={`page-hero${short ? ' short' : ''}${image ? '' : ' plain'}`}>
      {image && <Image src={image} alt="" fill priority sizes="100vw" style={{ objectFit: 'cover', objectPosition: imagePosition ?? '50% 35%' }} />}
      <div className="wrap on-image">
        {eyebrow && <div className="eyebrow">{eyebrow}</div>}
        <h1>{title}</h1>
        {lead && <p className="lead">{lead}</p>}
        {children}
      </div>
    </section>
  );
}
