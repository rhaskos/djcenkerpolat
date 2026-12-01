import Link from 'next/link';
import type { Locale, Mix } from '@/lib/types';
import { tr } from '@/lib/i18n';
import { formatDuration } from '@/lib/format';
import { Artwork } from './Artwork';
import { MediaImage } from './MediaImage';

export function MixCard({ mix, locale, priority }: { mix: Mix; locale: Locale; priority?: boolean }) {
  const title = tr(mix.title, locale);
  return (
    <Link href={`/${locale}/music/${mix.slug}`} className="group flex flex-col gap-5">
      <div className="relative aspect-square overflow-hidden border border-graphite/70 bg-ink">
        {mix.artwork_url ? (
          <MediaImage media={{ url: mix.artwork_url, alt: mix.artwork_alt }} locale={locale} fallbackAlt={title}
            sizes="(min-width:1024px) 30vw, (min-width:640px) 45vw, 90vw" priority={priority} className="zoom-img" />
        ) : (
          <Artwork variant={mix.genres?.slug} />
        )}
        <span className="absolute bottom-4 left-4 flex h-12 w-12 items-center justify-center rounded-full bg-bone opacity-0 transition-opacity duration-500 group-hover:opacity-100 group-focus-visible:opacity-100" aria-hidden="true">
          <svg width="12" height="14" viewBox="0 0 10 12"><path d="M0 0 L10 6 L0 12Z" fill="rgb(var(--c-black))" /></svg>
        </span>
      </div>
      <div className="flex flex-col gap-1.5">
        <span className="label text-accent">
          {tr(mix.genres?.genre_label, locale)}{mix.duration_seconds ? ` · ${formatDuration(mix.duration_seconds)}` : ''}
        </span>
        <span className="font-disp text-xl uppercase leading-tight transition-colors group-hover:text-accent">{title}</span>
      </div>
    </Link>
  );
}
