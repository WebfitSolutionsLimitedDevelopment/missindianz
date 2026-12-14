import type { NextConfig } from 'next';
import redirects from './src/content/redirects.json';

const supabaseHost = process.env.NEXT_PUBLIC_SUPABASE_URL ? new URL(process.env.NEXT_PUBLIC_SUPABASE_URL).hostname : 'cregrerrzywgvbkyjlmg.supabase.co';

const config: NextConfig = {
  images: {
    formats: ['image/avif', 'image/webp'],
    remotePatterns: [{ protocol: 'https', hostname: supabaseHost, pathname: '/storage/v1/object/public/missindianz-public/**' }],
  },
  async redirects() {
    return [
      // Old WordPress URLs -> new pages (inventory in legacy/url-inventory.csv). Permanent (308) keeps search rankings.
      ...redirects.map((r) => ({ source: r.source, destination: r.destination, permanent: true })),
      // Old WordPress upload paths: send to the gallery rather than 404.
      { source: '/wp-content/:path*', destination: '/gallery', permanent: true },
    ];
  },
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
        ],
      },
      { source: '/admin/:path*', headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }] },
    ];
  },
};
export default config;
