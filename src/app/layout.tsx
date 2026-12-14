import type { Metadata, Viewport } from 'next';
import { Cormorant_Garamond, Manrope } from 'next/font/google';
import './globals.css';
import Analytics from '@/components/Analytics';
import { getSiteData } from '@/lib/content';
import { SITE_URL } from '@/lib/env';

const cormorant = Cormorant_Garamond({ subsets: ['latin'], weight: ['400', '500', '600'], style: ['normal', 'italic'], variable: '--font-cormorant', display: 'swap' });
const manrope = Manrope({ subsets: ['latin'], weight: ['300', '400', '500', '600'], variable: '--font-manrope', display: 'swap' });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: 'Miss IndiaNZ | New Zealand’s Kiwi-Indian pageant since 2002', template: '%s | Miss IndiaNZ' },
  description: 'Miss IndiaNZ is New Zealand’s longest-running Indian pageant, celebrating confidence, cultural identity and leadership among young Kiwi-Indian women since 2002. Produced by Rhythm House.',
  openGraph: { type: 'website', siteName: 'Miss IndiaNZ', locale: 'en_NZ', images: ['/images/site/hero-2025-crowning.webp'] },
  twitter: { card: 'summary_large_image' },
};
export const viewport: Viewport = { themeColor: '#0b1430' };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const { settings } = await getSiteData();
  const org = {
    '@context': 'https://schema.org', '@type': 'Organization', name: 'Miss IndiaNZ', url: SITE_URL, foundingDate: '2002',
    logo: `${SITE_URL}/icon.svg`, email: settings.contactEmail,
    parentOrganization: { '@type': 'Organization', name: 'Rhythm House Events & Films', url: 'https://www.rhythmhouse.co.nz' },
    sameAs: [`https://www.instagram.com/${settings.instagramHandle}/`, 'https://www.facebook.com/MissIndiaNZ/', 'https://vimeo.com/rhythmhouse'],
  };
  return (
    <html lang="en-NZ" className={`${cormorant.variable} ${manrope.variable}`}>
      <body>
        {children}
        <Analytics />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(org) }} />
      </body>
    </html>
  );
}

