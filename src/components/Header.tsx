'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { mainNav } from '@/lib/nav';

export default function Header({ season }: { season: number }) {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [path]);
  useEffect(() => { document.body.style.overflow = open ? 'hidden' : ''; }, [open]);
  const active = (href: string) => (href === '/' ? path === '/' : path.startsWith(href));
  return (
    <header className="header">
      <div className="wrap header-inner">
        <Link href="/" className="brand" aria-label="Miss IndiaNZ home">
          <span className="brand-name">Miss India<b>NZ</b></span>
        </Link>
        <nav id="site-nav" className={`nav${open ? ' open' : ''}`} aria-label="Main">
          {mainNav.map((n) => (
            <Link key={n.href} href={n.href} className={n.href === '/' ? 'nav-home' : undefined} aria-current={active(n.href) ? 'page' : undefined}>
              {n.label === 'About Us' ? 'About' : n.label}
            </Link>
          ))}
          <Link href="/enter" className="nav-cta">Enter Miss IndiaNZ {season}</Link>
        </nav>
        <Link href="/enter" className="header-cta" aria-current={active('/enter') ? 'page' : undefined}>Enter {season}</Link>
        <button className="menu-btn" aria-expanded={open} aria-controls="site-nav" onClick={() => setOpen(!open)}>
          {open ? 'Close' : 'Menu'}
        </button>
      </div>
    </header>
  );
}
