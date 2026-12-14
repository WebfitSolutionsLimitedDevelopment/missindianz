import Link from 'next/link';
import Image from 'next/image';
import { mainNav, secondaryNav } from '@/lib/nav';
import type { Settings } from '@/lib/types';
import { Socials } from './Socials';

export default function Footer({ settings }: { settings: Settings }) {
  const misp = settings.mispUrl;
  return (
    <footer className="footer">
      <div className="wrap">
        <div className="footer-grid">
          <div>
            <Link href="/" className="brand" aria-label="Miss IndiaNZ home">
              <Image src="/images/brand/missindianz-logo.png" alt="Miss IndiaNZ" width={928} height={504} sizes="170px" />
            </Link>
            <p style={{ marginTop: 22, maxWidth: '36ch' }}>
              New Zealand&apos;s national platform for young Kiwi-Indian women: confidence, culture and leadership on one stage since 2002.
            </p>
            <Socials handle={settings.instagramHandle} />
          </div>
          <div>
            <h4>Explore</h4>
            <ul>
              {mainNav.map((n) => <li key={n.href}><Link href={n.href}>{n.label}</Link></li>)}
              <li><Link href="/enter">Enter {settings.season}</Link></li>
            </ul>
          </div>
          <div>
            <h4>More</h4>
            <ul>{secondaryNav.map((n) => <li key={n.href}><Link href={n.href}>{n.label}</Link></li>)}</ul>
          </div>
          <div>
            <h4>Contact</h4>
            <ul>
              <li><a href={`mailto:${settings.contactEmail}`}>{settings.contactEmail}</a></li>
              <li><a href={`tel:${settings.contactPhone.replace(/\s/g, '')}`}>{settings.contactPhone}</a></li>
              <li>Auckland, New Zealand</li>
            </ul>
          </div>
        </div>
        <div className="footer-brands" aria-label="Associated brands">
          <a href="https://www.rhythmhouse.co.nz" target="_blank" rel="noopener"><span>Produced by</span><b>Rhythm House</b>Events &amp; Films · est. 2002</a>
          {misp ? (
            <a href={misp} target="_blank" rel="noopener"><span>The international stage</span><b>Miss India South Pacific</b>Australia · Fiji · New Zealand</a>
          ) : (
            <Link href="/competition#pathway"><span>The international stage</span><b>Miss India South Pacific</b>Australia · Fiji · New Zealand</Link>
          )}
          <a href="https://www.mrindianz.co.nz" target="_blank" rel="noopener"><span>Sister pageant</span><b>Mr IndiaNZ</b>www.mrindianz.co.nz</a>
        </div>
        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} Rhythm House Ltd. All rights reserved.</span>
          <span><Link href="/privacy">Privacy</Link> · <Link href="/terms">Terms</Link></span>
          <span className="credit">Powered by <a href="https://webfitt.com" target="_blank" rel="noopener">Webfit Solutions Limited</a></span>
        </div>
      </div>
    </footer>
  );
}
