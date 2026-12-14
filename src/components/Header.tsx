'use client';
import Link from 'next/link';
import Image from 'next/image';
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
    <header className={`header${scrolled ? ' scrolled' : ''}`}>
      <div className="header-inner">
        <Link href="/" className="brand" aria-label="Miss IndiaNZ home">
          <Image src="/images/brand/missindianz-logo.png" alt="Miss IndiaNZ" width={928} height={504} priority sizes="110px" />
        </Link>
        <nav id="site-nav" className={`nav${open ? ' open' : ''}`} aria-label="Main">
          {mainNav.map((n) => (
            <Link key={n.href} href={n.href} className={n.href === '/' ? 'nav-home' : undefined} aria-current={active(n.href) ? 'page' : undefined}>
              {n.label === 'About Us' ? 'About' : n.label}
            </Link>
          ))}
          <Link href="/enter" className="btn nav-cta">Apply for {season}</Link>
        </nav>
        <Link href="/enter" className="btn header-cta">Apply for {season}</Link>
        <button className="menu-btn" aria-expanded={open} aria-controls="site-nav" aria-label={open ? 'Close menu' : 'Open menu'} onClick={() => setOpen(!open)}>
          <span style={open ? { transform: 'translateY(3.25px) rotate(45deg)' } : undefined} />
          <span style={open ? { transform: 'translateY(-3.25px) rotate(-45deg)' } : undefined} />
        </button>
      </div>
    </header>
  );
}
