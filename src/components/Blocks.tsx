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
  const card = (s: Sponsor, label?: string) => {
    const inner = (
      <>
        {label && <small>{label}</small>}
        {s.logo_url ? <Image src={s.logo_url} alt={s.name} width={200} height={64} /> : <span>{s.name}</span>}
      </>
    );
    const cls = label ? 'sponsor sponsor-feature' : 'sponsor';
    return s.website
      ? <a key={s.id} className={cls} href={s.website} target="_blank" rel="noopener sponsored">{inner}</a>
      : <div key={s.id} className={cls}>{inner}</div>;
  };
  // Tiers with a single partner (presenting, co-presenting, travel) read better side by side as headline cards.
  const solo = tiers.filter((t) => sponsors.filter((s) => s.tier === t).length === 1);
  const multi = tiers.filter((t) => !solo.includes(t));
  return (
    <>
      {solo.length > 0 && (
        <div className="sponsor-features reveal">
          {solo.map((t) => card(sponsors.find((s) => s.tier === t)!, t))}
        </div>
      )}
      {multi.map((t) => (
        <div className="sponsor-tier reveal" key={t}>
          <h4>{t}</h4>
          <div className="sponsor-grid">{sponsors.filter((s) => s.tier === t).map((s) => card(s))}</div>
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

export function CtaBand({ settings, image = '/images/site/stage-qa.webp', title, body }: { settings: Settings; image?: string; title?: React.ReactNode; body?: string }) {
  return (
    <section className="dark cta-band">
      <div className="cta-photo"><Image src={image} alt="" fill sizes="(max-width: 900px) 100vw, 50vw" style={{ objectFit: 'cover' }} /></div>
      <div className="cta-copy reveal">
        <div className="eyebrow">Miss IndiaNZ {settings.season}</div>
        <h2>{title ?? <>Your story deserves a <em className="gold">stage</em></>}</h2>
        <p className="lead">{body ?? 'Registrations of interest are open. It takes about ten minutes, and three recent photographs.'}</p>
        <div className="btn-row">
          <Link href="/enter" className="btn">{settings.announcement.ctaLabel}</Link>
          <Link href="/competition" className="link-arrow">How it works</Link>
        </div>
      </div>
    </section>
  );
}
