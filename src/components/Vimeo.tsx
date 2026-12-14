'use client';
import { useEffect, useState } from 'react';
import Image from 'next/image';

/** Click-to-play Vimeo embed (keeps pages fast: no player JS until the visitor asks). */
export function VimeoPlayer({ id, poster, label }: { id: string; poster: string; label?: string }) {
  const [play, setPlay] = useState(false);
  return (
    <div className="video">
      {play ? (
        <iframe
          src={`https://player.vimeo.com/video/${id}?autoplay=1&title=0&byline=0&portrait=0&color=c9a96a&dnt=1`}
          allow="autoplay; fullscreen; picture-in-picture" allowFullScreen title={label ?? 'Miss IndiaNZ video'}
        />
      ) : (
        <button className="video-poster" onClick={() => setPlay(true)} aria-label={`Play video${label ? `: ${label}` : ''}`}>
          <Image src={poster} alt="" fill sizes="(max-width: 900px) 100vw, 60vw" style={{ objectFit: 'cover' }} />
          <span className="play" aria-hidden />
          {label && <span className="video-label">{label}</span>}
        </button>
      )}
    </div>
  );
}

/** Muted, looping background video for the hero. Fades in once Vimeo has loaded. */
export function VimeoBackground({ id }: { id: string }) {
  const [ready, setReady] = useState(false);
  // Phones get the still photo only: saves data, and the showreel has frames that don't suit small screens.
  const [wide, setWide] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 900px) and (prefers-reduced-motion: no-preference)');
    const update = () => setWide(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);
  if (!wide) return null;
  return (
    <iframe
      className={`hero-video${ready ? ' ready' : ''}`}
      src={`https://player.vimeo.com/video/${id}?background=1&autoplay=1&loop=1&muted=1&dnt=1&quality=auto`}
      allow="autoplay; fullscreen" title="Miss IndiaNZ showreel" aria-hidden tabIndex={-1}
      onLoad={() => setTimeout(() => setReady(true), 900)}
    />
  );
}
