'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { mainNav } from '@/lib/nav';

export default function Header({ season }: { season: number }) {
  const path = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 40);
    on();
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);
  useEffect(() => setOpen(false), [path]);
  useEffect(() => { document.body.style.overflow = open ? 'hidden' : ''; }, [open]);
  const active = (href: string) => (href === '/' ? path === '/' : path.startsWith(href));
  return (
    <header className={`header${scrolled || open ? ' scrolled' : ''}`}>
      <div className="wrap header-inner">
        <Link href="/" className="brand" aria-label="Miss IndiaNZ home">
          <span className="brand-name">Miss India<b>NZ</b></span>
          <span className="brand-sub">Est. 2002 · Aotearoa</span>
        </Link>
        <button className="menu-btn" aria-expanded={open} aria-controls="site-nav" aria-label={open ? 'Close menu' : 'Open menu'} onClick={() => setOpen(!open)}>
          <span style={open ? { transform: 'translateY(3px) rotate(45deg)' } : undefined} />
          <span style={open ? { transform: 'translateY(-3px) rotate(-45deg)' } : undefined} />
        </button>
        <nav id="site-nav" className={`nav${open ? ' open' : ''}`} aria-label="Main">
          {mainNav.slice(0, 3).map((n) => (
            <Link key={n.href} href={n.href} aria-current={active(n.href) ? 'page' : undefined}>{n.label}</Link>
          ))}
          <Link href="/enter" aria-current={active('/enter') ? 'page' : undefined}>Enter {season}</Link>
          {mainNav.slice(3).map((n) => (
            <Link key={n.href} href={n.href} aria-current={active(n.href) ? 'page' : undefined}>{n.label}</Link>
          ))}
          <Link href="/enter" className="nav-cta">Apply</Link>
        </nav>
      </div>
    </header>
  );
}
