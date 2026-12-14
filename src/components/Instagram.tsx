import Script from 'next/script';
import Img from './Img';
import type { Settings } from '@/lib/types';

/**
 * Instagram section. If the team adds post URLs in the admin (settings.instagramPosts), the official
 * Instagram embeds are shown. Otherwise a photo grid links to the profile. No API token needed.
 */
export default function Instagram({ settings, images }: { settings: Settings; images: string[] }) {
  const url = `https://www.instagram.com/${settings.instagramHandle}/`;
  const posts = settings.instagramPosts?.filter(Boolean) ?? [];
  return (
    <section className="section ivory2">
      <div className="wrap">
        <div className="center reveal" style={{ marginBottom: 48 }}>
          <div className="eyebrow">Follow the journey</div>
          <h2><a href={url} target="_blank" rel="noopener">@{settings.instagramHandle}</a></h2>
        </div>
        {posts.length ? (
          <>
            <div className="grid-3">
              {posts.slice(0, 6).map((p) => (
                <blockquote key={p} className="instagram-media" data-instgrm-permalink={p} data-instgrm-version="14" style={{ margin: 0, width: '100%', minWidth: 0 }}>
                  <a href={p}>View this post on Instagram</a>
                </blockquote>
              ))}
            </div>
            <Script src="https://www.instagram.com/embed.js" strategy="lazyOnload" />
          </>
        ) : (
          <div className="grid-3" style={{ gap: 10 }}>
            {images.map((src, i) => (
              <a key={src} href={url} target="_blank" rel="noopener" className="card-img reveal" style={{ aspectRatio: '1', display: 'block' }} aria-label={`Miss IndiaNZ on Instagram, photo ${i + 1}`}>
                <Img src={src} alt="" sizes="(max-width: 640px) 100vw, 33vw" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              </a>
            ))}
          </div>
        )}
        <div className="btn-row" style={{ justifyContent: "center" }}><a href={url} target="_blank" rel="noopener" className="btn btn-dark">Follow on Instagram</a></div>
      </div>
    </section>
  );
}
