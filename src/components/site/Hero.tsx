import Link from 'next/link';
import type { HomepageSettings, Locale, Mix } from '@/lib/types';
import { localHref, tr, ui } from '@/lib/i18n';
import { formatDuration } from '@/lib/format';
import { youtubeId } from '@/lib/platforms';
import { MediaImage } from './MediaImage';

/** Abstract jog-wheel composition shown until a hero image is uploaded. */
function HeroArt() {
  return (
    <svg viewBox="0 0 1000 1000" aria-hidden="true" className="absolute -right-[18%] top-[6%] h-auto w-[min(100vw,1100px)] opacity-90 sm:-right-[12%] md:w-[78vw]">
      <defs>
        <radialGradient id="hero-g" cx="50%" cy="50%" r="50%">
          <stop offset="0" stopColor="rgb(var(--c-graphite))" stopOpacity=".55" /><stop offset="1" stopColor="rgb(var(--c-black))" />
        </radialGradient>
      </defs>
      <circle cx="500" cy="500" r="470" fill="url(#hero-g)" />
      <circle cx="500" cy="500" r="470" fill="none" stroke="rgb(var(--c-accent))" strokeOpacity=".55" strokeWidth="1.5" />
      {[420, 380, 340, 300, 260].map((r) => <circle key={r} cx="500" cy="500" r={r} fill="none" stroke="rgb(var(--c-graphite))" />)}
      <circle cx="500" cy="500" r="150" fill="rgb(var(--c-charcoal))" stroke="rgb(var(--c-graphite))" />
      <circle cx="500" cy="500" r="8" fill="rgb(var(--c-silver))" />
      <line x1="500" y1="350" x2="500" y2="60" stroke="rgb(var(--c-offwhite))" strokeOpacity=".45" strokeWidth="2" />
    </svg>
  );
}

export function Hero({ hero, locale, latestMix, artistName }: {
  hero: HomepageSettings['hero']; locale: Locale; latestMix: Mix | null; artistName: string;
}) {
  const t = ui(locale);
  const headline = tr(hero.headline, locale) || artistName;
  const words = headline.split(' ');
  const ytId = youtubeId(hero.video.youtube_url);
  const hasMedia = Boolean(hero.image || hero.video.url || ytId);
  const overlay = Math.max(0, Math.min(0.95, hero.overlay ?? 0.6));
  const portrait = hero.video.fit === 'portrait' && Boolean(hero.video.url || hero.image);

  return (
    <section className="relative flex min-h-[100svh] flex-col overflow-hidden bg-ink" aria-label={headline}>
      {/* Media layer */}
      {portrait ? (
        /* Vertical footage: full-bleed on phones, a tall panel on the right on larger screens */
        <div className="absolute inset-0">
          <div className="absolute inset-0 md:inset-y-0 md:left-auto md:right-0 md:aspect-[18/25] md:max-w-[62vw] md:[mask-image:linear-gradient(to_right,transparent_0%,black_28%)]">
            {(hero.mobile_image ?? hero.image) && (
              <div className="hero-media absolute inset-0">
                <MediaImage media={(hero.mobile_image ?? hero.image)!} locale={locale} priority sizes="(min-width:768px) 62vw, 100vw" fallbackAlt={artistName} />
              </div>
            )}
            {hero.video.url && (
              <video className="hero-video absolute inset-0 h-full w-full object-cover" src={hero.video.url}
                style={{ objectPosition: `${hero.image?.fx ?? 50}% ${hero.image?.fy ?? 35}%` }}
                poster={(hero.mobile_image ?? hero.image)?.url} autoPlay={hero.video.autoplay} muted loop playsInline preload="auto" aria-hidden="true" />
            )}
          </div>
          {/* phones: darken the lower half for the title; desktop: soft fade from the text side */}
          <div className="absolute inset-0 md:hidden" style={{ background: `linear-gradient(180deg, rgb(var(--c-black) / ${overlay * 0.35}) 0%, rgb(var(--c-black) / 0) 30%, rgb(var(--c-black) / ${overlay}) 62%, rgb(var(--c-black)) 88%)` }} />
          <div className="absolute inset-0 hidden md:block" style={{ background: `linear-gradient(90deg, rgb(var(--c-black)) 0%, rgb(var(--c-black)) 30%, rgb(var(--c-black) / ${overlay * 0.4}) 60%, rgb(var(--c-black) / 0) 80%)` }} />
          <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-ink to-transparent" />
        </div>
      ) : (
      <div className="absolute inset-0">
        {hero.image && (
          <div className={`hero-media absolute inset-0 ${hero.mobile_image ? 'hidden md:block' : ''}`}>
            <MediaImage media={hero.image} locale={locale} priority sizes="100vw" fallbackAlt={artistName} />
          </div>
        )}
        {hero.mobile_image && (
          <div className="hero-media absolute inset-0 md:hidden">
            <MediaImage media={hero.mobile_image} locale={locale} priority sizes="100vw" fallbackAlt={artistName} />
          </div>
        )}
        {/* Video only on larger screens and never with reduced motion (CSS). The image is the fallback. */}
        {hero.video.url && (
          <video className="hero-video absolute inset-0 hidden h-full w-full object-cover md:block" src={hero.video.url}
            autoPlay={hero.video.autoplay} muted loop playsInline preload="metadata" aria-hidden="true" />
        )}
        {!hero.video.url && ytId && (
          <div className="hero-video pointer-events-none absolute inset-0 hidden overflow-hidden md:block" aria-hidden="true">
            <iframe className="absolute left-1/2 top-1/2 h-[56.25vw] min-h-full w-[177.78vh] min-w-full -translate-x-1/2 -translate-y-1/2"
              src={`https://www.youtube-nocookie.com/embed/${ytId}?autoplay=${hero.video.autoplay ? 1 : 0}&mute=1&loop=1&playlist=${ytId}&controls=0&showinfo=0&modestbranding=1&playsinline=1&rel=0`}
              title="" tabIndex={-1} allow="autoplay; encrypted-media" />
          </div>
        )}
        {!hasMedia && <HeroArt />}
        <div className="absolute inset-0" style={{ background: `linear-gradient(90deg, rgb(var(--c-black)) 0%, rgb(var(--c-black) / ${overlay}) 40%, rgb(var(--c-black) / ${overlay * 0.25}) 75%)` }} />
        <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-ink to-transparent" />
      </div>
      )}

      {/* Content */}
      <div className="container-x relative mt-auto flex flex-col gap-6 pb-12 pt-40 sm:gap-7 sm:pb-16 lg:pb-20" style={{ textAlign: 'var(--align-hero)' as 'left' }}>
        <p className="label text-silver">{tr(hero.eyebrow, locale)}</p>
        <h1 className="font-disp text-hero uppercase">
          {words.length > 1 ? (<>{words[0]}<br />{words.slice(1).join(' ')}</>) : headline}
        </h1>
        <div className="flex flex-col justify-between gap-10 lg:flex-row lg:items-end">
          <div className="flex max-w-xl flex-col gap-7">
            <div className="flex flex-col gap-2">
              <p className="text-lg font-light tracking-[0.02em] text-bone/85 sm:text-xl">{tr(hero.tagline, locale)}</p>
              {tr(hero.subtitle, locale) && <p className="font-mono text-xs uppercase tracking-[0.16em] text-muted">{tr(hero.subtitle, locale)}</p>}
            </div>
            <div className="flex flex-col gap-3 sm:flex-row">
              <Link href={localHref(hero.cta_primary.href, locale)} className="btn-solid">
                <svg width="10" height="12" viewBox="0 0 10 12" aria-hidden="true"><path d="M0 0 L10 6 L0 12Z" fill="currentColor" /></svg>
                {tr(hero.cta_primary.label, locale)}
              </Link>
              {tr(hero.cta_secondary.label, locale) && (
                <Link href={localHref(hero.cta_secondary.href, locale)} className="btn-line">{tr(hero.cta_secondary.label, locale)}</Link>
              )}
            </div>
          </div>

          {hero.show_latest_mix && latestMix && (
            <Link href={`/${locale}/music/${latestMix.slug}`}
              className="group flex items-center gap-4 border border-graphite bg-charcoal/80 p-3 pr-5 backdrop-blur-sm transition-colors hover:border-accent sm:gap-5 sm:p-4 sm:pr-6">
              <span className="relative h-14 w-14 flex-none overflow-hidden border border-graphite sm:h-16 sm:w-16">
                {latestMix.artwork_url
                  ? <MediaImage media={{ url: latestMix.artwork_url }} locale={locale} sizes="64px" />
                  : <svg viewBox="0 0 40 40" className="h-full w-full bg-ink" aria-hidden="true"><circle cx="20" cy="20" r="15" fill="none" stroke="rgb(var(--c-accent))" /><circle cx="20" cy="20" r="2" fill="rgb(var(--c-offwhite))" /></svg>}
              </span>
              <span className="flex min-w-0 flex-col gap-1">
                <span className="label text-accent">{t.latestMix}</span>
                <span className="truncate font-disp text-sm uppercase sm:text-[15px]">{tr(latestMix.title, locale)}</span>
                <span className="font-mono text-[11px] text-muted">
                  {[tr(latestMix.genres?.genre_label, locale), formatDuration(latestMix.duration_seconds)].filter(Boolean).join(' · ')}
                </span>
              </span>
              <span className="ml-2 flex h-11 w-11 flex-none items-center justify-center rounded-full border border-bone transition-colors group-hover:bg-bone group-hover:text-ink" aria-hidden="true">
                <svg width="10" height="12" viewBox="0 0 10 12"><path d="M0 0 L10 6 L0 12Z" fill="currentColor" /></svg>
              </span>
            </Link>
          )}
        </div>
      </div>
    </section>
  );
}
