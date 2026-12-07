import Link from 'next/link';
export default function NotFound() {
  return (
    <section className="page-hero short" style={{ minHeight: '80vh', alignItems: 'center' }}>
      <div className="wrap center on-image">
        <div className="eyebrow">Page not found</div>
        <h1 style={{ marginInline: 'auto' }}>This page has left the stage</h1>
        <p className="lead">The page may have moved in our redesign.</p>
        <div className="btn-row"><Link href="/" className="btn">Home</Link><Link href="/hall-of-fame" className="btn btn-ghost">Hall of Fame</Link></div>
      </div>
    </section>
  );
}
