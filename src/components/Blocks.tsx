import Link from 'next/link';
import Image from 'next/image';
import Img from './Img';
import type { Settings, Sponsor, Winner } from '@/lib/types';

export function SectionHead({ eyebrow, title, lead, center, children }: { eyebrow?: string; title: React.ReactNode; lead?: React.ReactNode; center?: boolean; children?: React.ReactNode }) {
  return (
    <div className={`reveal${center ? ' center' : ''}`} style={{ marginBottom: 'clamp(36px, 5vw, 64px)', maxWidth: center ? 760 : 820, marginInline: center ? 'auto' : undefined }}>
      {eyebrow && <div className="eyebrow">{eyebrow}</div>}
      <h2>{title}</h2>
      {lead && <p className="lead">{lead}</p>}
      {children}
    </div>
  );
}

export function WinnerCard({ w }: { w: Winner }) {
  return (
    <Link href={`/hall-of-fame/${w.year}`} className="winner reveal">
      {w.photo ? <Img src={w.photo} alt={`${w.name}, ${w.title} ${w.year}`} sizes="(max-width: 640px) 100vw, 33vw" /> : <div style={{ aspectRatio: '3/4' }} />}
      <div className="winner-info">
        <div className="year">{w.year}</div>
        <h3>{w.name}</h3>
        <span>{w.title}</span>
      </div>
    </Link>
  );
}

export function SponsorWall({ sponsors }: { sponsors: Sponsor[] }) {
  const tiers = Array.from(new Set(sponsors.map((s) => s.tier)));
  return (
    <>
      {tiers.map((t) => (
        <div className="sponsor-tier reveal" key={t}>
          <h4>{t}</h4>
          <div className="sponsor-grid">
            {sponsors.filter((s) => s.tier === t).map((s) => {
              const inner = s.logo_url ? <Image src={s.logo_url} alt={s.name} width={200} height={64} /> : <span>{s.name}</span>;
              return s.website ? (
                <a key={s.id} className="sponsor" href={s.website} target="_blank" rel="noopener sponsored">{inner}</a>
              ) : <div key={s.id} className="sponsor">{inner}</div>;
            })}
          </div>
        </div>
      ))}
    </>
  );
}

export function SponsorMarquee({ sponsors }: { sponsors: Sponsor[] }) {
  const names = sponsors.map((s) => s.name);
  return (
    <div className="marquee" aria-label="Partners">
      <div className="marquee-track">
        {[...names, ...names].map((n, i) => <span key={i} aria-hidden={i >= names.length}>{n}</span>)}
      </div>
    </div>
  );
}

export function CtaBand({ settings, image = '/images/site/twirl.webp', title, body }: { settings: Settings; image?: string; title?: React.ReactNode; body?: string }) {
  return (
    <section className="page-hero" style={{ minHeight: '70vh', alignItems: 'center' }}>
      <Image src={image} alt="" fill sizes="100vw" style={{ objectFit: 'cover' }} />
      <div className="wrap center on-image" style={{ padding: '120px 0' }}>
        <div className="eyebrow">Miss IndiaNZ {settings.season}</div>
        <h2 style={{ color: 'var(--ivory)', maxWidth: '18ch', marginInline: 'auto', fontWeight: 400 }}>{title ?? <>Your story deserves a <em className="gold">stage</em></>}</h2>
        <p className="lead" style={{ color: 'rgba(248,244,235,.85)' }}>{body ?? 'Registrations of interest are open. It takes about ten minutes, and three recent photographs.'}</p>
        <div className="btn-row">
          <Link href="/enter" className="btn">{settings.announcement.ctaLabel}</Link>
          <Link href="/competition" className="btn btn-ghost">How it works</Link>
        </div>
      </div>
    </section>
  );
}
