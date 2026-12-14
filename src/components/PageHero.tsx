import Image from 'next/image';
import type { ReactNode } from 'react';

/** Editorial page header: large title with the intro beside it, and an optional wide photograph below. */
export default function PageHero({ image, imagePosition, eyebrow, title, lead, short, children }: {
  image?: string; imagePosition?: string; eyebrow?: string; title: ReactNode; lead?: ReactNode; short?: boolean; children?: ReactNode;
}) {
  return (
    <section className={`page-hero${short ? ' short' : ''}`}>
      <div className="wrap">
        <div className="ph-grid">
          <div>
            {eyebrow && <div className="eyebrow">{eyebrow}</div>}
            <h1>{title}</h1>
          </div>
          {(lead || children) && (
            <div className="ph-side">
              {lead && <p className="lead">{lead}</p>}
              {children}
            </div>
          )}
        </div>
        {image && !short && (
          <div className="ph-img">
            <Image src={image} alt="" fill priority sizes="(max-width: 1400px) 100vw, 1320px" style={{ objectFit: 'cover', objectPosition: imagePosition ?? '50% 35%' }} />
          </div>
        )}
      </div>
    </section>
  );
}
