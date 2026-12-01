'use client';
import { useState } from 'react';
import { youtubeId } from '@/lib/platforms';

interface Props {
  title: string;
  category: string;
  youtubeUrl: string | null;
  videoUrl: string | null;
  thumbnail: string | null;
  large?: boolean;
}

/** Lightweight player: shows a poster and loads YouTube / the video only on play. */
export function VideoCard({ title, category, youtubeUrl, videoUrl, thumbnail, large }: Props) {
  const [playing, setPlaying] = useState(false);
  const id = youtubeId(youtubeUrl);
  const poster = thumbnail || (id ? `https://i.ytimg.com/vi/${id}/maxresdefault.jpg` : null);

  return (
    <figure className="flex flex-col gap-4">
      <div className="relative aspect-video w-full overflow-hidden border border-graphite/70 bg-charcoal">
        {playing ? (
          id ? (
            <iframe src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&modestbranding=1`} title={title}
              className="absolute inset-0 h-full w-full" allow="autoplay; encrypted-media; picture-in-picture" allowFullScreen />
          ) : videoUrl ? (
            <video src={videoUrl} controls autoPlay playsInline className="absolute inset-0 h-full w-full bg-ink" poster={poster ?? undefined} />
          ) : null
        ) : (
          <button type="button" onClick={() => setPlaying(true)} className="group absolute inset-0 flex items-center justify-center" aria-label={`Play: ${title}`}>
            {poster && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={poster} alt="" loading="lazy" className="zoom-img absolute inset-0 h-full w-full object-cover opacity-80" />
            )}
            <span className="absolute inset-0 bg-gradient-to-t from-ink/80 via-transparent to-transparent" />
            <span className={`relative flex items-center justify-center rounded-full border border-bone transition-transform duration-500 group-hover:scale-110 ${large ? 'h-20 w-20 sm:h-24 sm:w-24' : 'h-14 w-14'}`}>
              <svg width={large ? 18 : 13} height={large ? 22 : 16} viewBox="0 0 10 12" aria-hidden="true"><path d="M0 0 L10 6 L0 12Z" fill="currentColor" /></svg>
            </span>
          </button>
        )}
      </div>
      <figcaption className="flex flex-col gap-1.5">
        <span className="label text-accent">{category}</span>
        <span className={`font-disp uppercase leading-tight ${large ? 'text-xl sm:text-2xl' : 'text-base'}`}>{title}</span>
      </figcaption>
    </figure>
  );
}
