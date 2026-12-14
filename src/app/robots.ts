import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/lib/env';
export default function robots(): MetadataRoute.Robots {
  const prod = process.env.VERCEL_ENV ? process.env.VERCEL_ENV === 'production' : true;
  return prod
    ? { rules: [{ userAgent: '*', allow: '/', disallow: ['/admin', '/api'] }], sitemap: `${SITE_URL}/sitemap.xml` }
    : { rules: [{ userAgent: '*', disallow: '/' }] };
}
