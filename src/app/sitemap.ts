import type { MetadataRoute } from 'next';
import { getSiteData, galleryYears, hallYears } from '@/lib/content';
import { SITE_URL } from '@/lib/env';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const data = await getSiteData();
  const pages = ['', '/about', '/competition', '/enter', '/hall-of-fame', '/gallery', '/partners', '/contact', '/faq', '/volunteer', '/fashion-forward-foundation', '/terms', '/privacy'];
  return [
    ...pages.map((p) => ({ url: SITE_URL + p, changeFrequency: 'monthly' as const, priority: p === '' ? 1 : p === '/enter' ? 0.9 : 0.7 })),
    ...hallYears(data).map((y) => ({ url: `${SITE_URL}/hall-of-fame/${y}`, priority: 0.6 })),
    ...galleryYears(data).map((y) => ({ url: `${SITE_URL}/gallery/${y}`, priority: 0.5 })),
  ];
}
