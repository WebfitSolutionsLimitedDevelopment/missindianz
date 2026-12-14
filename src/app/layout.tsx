import type { Metadata, Viewport } from 'next';
import { Playfair_Display, Inter } from 'next/font/google';
import './globals.css';
import Analytics from '@/components/Analytics';
import { getSiteData } from '@/lib/content';
import { SITE_URL } from '@/lib/env';

const playfair = Playfair_Display({ subsets: ['latin'], weight: ['400', '500', '600'], style: ['normal', 'italic'], variable: '--font-playfair', display: 'swap' });
const inter = Inter({ subsets: ['latin'], weight: ['300', '400', '500', '600'], variable: '--font-inter', display: 'swap' });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: 'Miss IndiaNZ | New Zealand’s Kiwi-Indian pageant since 2002', template: '%s | Miss IndiaNZ' },
  description: 'Miss IndiaNZ is New Zealand’s longest-running Indian pageant, celebrating confidence, cultural identity and leadership among young Kiwi-Indian women since 2002. Produced by Rhythm House.',
  openGraph: { type: 'website', siteName: 'Miss IndiaNZ', locale: 'en_NZ', images: ['/images/site/hero-2025-crowning.webp'] },
  twitter: { card: 'summary_large_image' },
};
export const viewport: Viewport = { themeColor: '#4a0a12' };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const { settings } = await getSiteData();
  const org = {
    '@context': 'https://schema.org', '@type': 'Organization', name: 'Miss IndiaNZ', url: SITE_URL, foundingDate: '2002',
    logo: `${SITE_URL}/images/brand/missindianz-logo.png`, email: settings.contactEmail,
    parentOrganization: { '@type': 'Organization', name: 'Rhythm House Events & Films', url: 'https://www.rhythmhouse.co.nz' },
    sameAs: [`https://www.instagram.com/${settings.instagramHandle}/`, 'https://www.facebook.com/MissIndiaNZ/', 'https://vimeo.com/rhythmhouse'],
  };
  return (
    <html lang="en-NZ" className={`${playfair.variable} ${inter.variable}`}>
      <body>
        {children}
        <Analytics />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(org) }} />
      </body>
    </html>
  );
}

