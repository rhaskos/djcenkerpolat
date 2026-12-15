import Link from 'next/link';
import type { ReactNode } from 'react';
import { getSettings } from '@/lib/settings';
import { getEvents, getFeaturedMix, getGenres, getMixes, getVideos } from '@/lib/data';
import { isLocale, localHref, tr, ui } from '@/lib/i18n';
import { formatDuration } from '@/lib/format';
import type { HomeSection, Locale } from '@/lib/types';
import { Hero } from '@/components/site/Hero';
import { Artwork } from '@/components/site/Artwork';
import { MediaImage } from '@/components/site/MediaImage';
import { ListenPanel } from '@/components/site/ListenPanel';
import { VideoCard } from '@/components/site/VideoCard';
import { EventList } from '@/components/site/EventList';
import { Reveal } from '@/components/site/Reveal';

function SectionShell({ section, locale, className = '', children, id }: {
  section: HomeSection; locale: Locale; className?: string; children: ReactNode; id: string;
}) {
  return (
    <section id={id} className={`relative overflow-hidden ${className}`}>
      {section.background && (
        <div className="absolute inset-0" aria-hidden="true">
          <MediaImage media={section.background} locale={locale} sizes="100vw" />
          <div className="absolute inset-0 bg-ink/80" />
        </div>
      )}
      <div className="relative">{children}</div>
    </section>
  );
}

export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  const locale: Locale = isLocale(raw) ? raw : 'en';
  const t = ui(locale);
  const s = await getSettings();
  const home = s.homepage;

  const [featured, genres, mixes, videos, events] = await Promise.all([
    getFeaturedMix(home.featured_mix_id), getGenres(), getMixes(), getVideos(), getEvents(),
  ]);

  const render = (section: HomeSection) => {
    const title = tr(section.title, locale);
    switch (section.id) {
      case 'featured':
        if (!featured) return null;
        return (
          <SectionShell key="featured" id="featured" section={section} locale={locale} className="border-t border-graphite/50">
            <div className="container-x section-y flex flex-col gap-10">
              <Reveal className="flex flex-wrap items-baseline justify-between gap-4">
                <h2 className="label text-silver">{title}</h2>
              </Reveal>
              <div className="flex flex-col gap-10 md:flex-row md:items-start lg:gap-14">
                <Reveal className="relative aspect-square w-full max-w-[340px] flex-none overflow-hidden border border-graphite">
                  {featured.artwork_url
                    ? <MediaImage media={{ url: featured.artwork_url, alt: featured.artwork_alt }} locale={locale} sizes="340px" fallbackAlt={tr(featured.title, locale)} />
                    : <Artwork variant={featured.genres?.slug} />}
                </Reveal>
                <Reveal delay={120} className="flex min-w-0 flex-1 flex-col gap-8">
                  <div className="flex flex-col gap-3">
                    <span className="label text-accent">
                      {[tr(featured.genres?.genre_label, locale), formatDuration(featured.duration_seconds)].filter(Boolean).join(' · ')}
                    </span>
                    <Link href={`/${locale}/music/${featured.slug}`} className="font-disp text-[clamp(32px,4vw,56px)] uppercase leading-none hover:text-accent">
                      {tr(featured.title, locale)}
                    </Link>
                    {tr(featured.description, locale) && <p className="max-w-2xl text-bone/70">{tr(featured.description, locale)}</p>}
                  </div>
                  <ListenPanel mixId={featured.id} title={tr(featured.title, locale)} links={featured.links}
                    labels={{ play: t.play, listenOn: t.listenOn, notYetAvailable: t.notYetAvailable }} />
                </Reveal>
              </div>
            </div>
          </SectionShell>
        );

      case 'music':
        return (
          <SectionShell key="music" id="music" section={section} locale={locale} className="bg-charcoal">
            <div className="container-x section-y flex flex-col gap-12 sm:gap-14">
              <Reveal className="flex flex-wrap items-end justify-between gap-6">
                <h2 className="h-section">{title}</h2>
                {section.button && <Link href={localHref(section.button.href, locale)} className="link-line">{tr(section.button.label, locale)}</Link>}
              </Reveal>
              <div className="-mr-5 flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2 sm:mr-0 sm:grid sm:grid-cols-2 sm:gap-6 sm:overflow-visible lg:grid-cols-3">
                {genres.map((g, i) => {
                  const count = mixes.filter((m) => m.genre_id === g.id).length;
                  return (
                    <Reveal key={g.id} delay={i * 100} className="w-[78vw] max-w-[340px] flex-none snap-start sm:w-auto sm:max-w-none">
                      <Link href={`/${locale}/music?series=${g.slug}`} className="group flex flex-col gap-5">
                        <div className="relative aspect-[4/5] overflow-hidden border border-graphite/70">
                          {g.cover_url
                            ? <MediaImage media={{ url: g.cover_url }} locale={locale} sizes="(min-width:1024px) 30vw, 80vw" fallbackAlt={tr(g.name, locale)} className="zoom-img" />
                            : <Artwork variant={g.slug} />}
                          <span className="label absolute left-5 top-5 text-muted">{String(i + 1).padStart(2, '0')}</span>
                        </div>
                        <div className="flex items-end justify-between gap-4">
                          <div className="flex flex-col gap-1.5">
                            <span className="font-disp text-xl uppercase transition-colors group-hover:text-accent sm:text-[22px]">{tr(g.name, locale)}</span>
                            <span className="text-sm text-muted">{tr(g.tagline, locale)}</span>
                          </div>
                          {count > 0 && <span className="font-mono text-xs text-muted">{count} {t.mixes}</span>}
                        </div>
                      </Link>
                    </Reveal>
                  );
                })}
              </div>
            </div>
          </SectionShell>
        );

      case 'video': {
        if (!videos.length) return null;
        const [main, ...rest] = videos;
        return (
          <SectionShell key="video" id="video" section={section} locale={locale}>
            <div className="container-x section-y flex flex-col gap-10">
              <Reveal className="flex flex-wrap items-end justify-between gap-6">
                <h2 className="h-section">{title}</h2>
                <Link href={`/${locale}/video`} className="link-line">{t.allVideos}</Link>
              </Reveal>
              <div className="grid gap-8 lg:grid-cols-[2fr_1fr]">
                <Reveal>
                  <VideoCard large title={tr(main.title, locale)} category={t.categories[main.category]} youtubeUrl={main.youtube_url}
                    videoUrl={main.video_url} thumbnail={main.thumbnail_url} />
                </Reveal>
                <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-1">
                  {rest.slice(0, 2).map((v, i) => (
                    <Reveal key={v.id} delay={(i + 1) * 100}>
                      <VideoCard title={tr(v.title, locale)} category={t.categories[v.category]} youtubeUrl={v.youtube_url}
                        videoUrl={v.video_url} thumbnail={v.thumbnail_url} />
                    </Reveal>
                  ))}
                </div>
              </div>
            </div>
          </SectionShell>
        );
      }

      case 'about': {
        const quote = tr(s.about.quote, locale).split('\n');
        return (
          <SectionShell key="about" id="about" section={section} locale={locale} className="bg-charcoal">
            <div className="container-x py-24 sm:py-32 lg:py-36">
              <div className="grid gap-14 lg:grid-cols-[1.6fr_1fr] lg:gap-20">
                <Reveal as="blockquote" className="font-disp text-[clamp(32px,4.4vw,68px)] leading-[1.05]">
                  {quote[0]}
                  {quote.slice(1).map((line, i) => <span key={i} className="block text-muted">{line}</span>)}
                </Reveal>
                <Reveal delay={120} className="flex flex-col gap-6">
                  <h2 className="label text-accent">{title}</h2>
                  {tr(s.about.short_bio, locale) && <p className="text-[17px] leading-[1.75] text-bone/80">{tr(s.about.short_bio, locale)}</p>}
                  {section.button && <Link href={localHref(section.button.href, locale)} className="link-line self-start">{tr(section.button.label, locale)}</Link>}
                </Reveal>
              </div>
            </div>
          </SectionShell>
        );
      }

      case 'events':
        return (
          <SectionShell key="events" id="events" section={section} locale={locale}>
            <div className="container-x section-y flex flex-col gap-10">
              <Reveal className="flex flex-wrap items-end justify-between gap-6">
                <h2 className="h-section">{title}</h2>
                <Link href={`/${locale}/events`} className="link-line">{t.upcoming} / {t.past}</Link>
              </Reveal>
              <Reveal><EventList events={events.upcoming.slice(0, 5)} locale={locale} /></Reveal>
            </div>
          </SectionShell>
        );

      case 'booking':
        return (
          <section key="booking" id="booking" className="relative overflow-hidden bg-bone text-ink">
            {section.background && (
              <div className="absolute inset-0" aria-hidden="true">
                <MediaImage media={section.background} locale={locale} sizes="100vw" />
                <div className="absolute inset-0 bg-bone/85" />
              </div>
            )}
            <div className="container-x relative flex flex-col justify-between gap-10 py-24 sm:py-32 lg:flex-row lg:items-end">
              <Reveal className="flex flex-col gap-5">
                <span className="label text-accent [filter:brightness(.6)]">{t.bookingTitle}</span>
                <h2 className="font-disp text-[clamp(44px,7vw,112px)] uppercase leading-[0.88]">{title}</h2>
              </Reveal>
              <Reveal delay={120} className="flex max-w-sm flex-col items-start gap-5">
                {tr(s.contact.booking_intro, locale) && <p className="leading-relaxed text-ink/75">{tr(s.contact.booking_intro, locale)}</p>}
                {section.button && (
                  <Link href={localHref(section.button.href, locale)} className="btn bg-ink text-bone hover:bg-accent hover:text-ink">
                    {tr(section.button.label, locale)}
                  </Link>
                )}
              </Reveal>
            </div>
          </section>
        );
      default:
        return null;
    }
  };

  return (
    <>
      <Hero hero={home.hero} locale={locale} latestMix={featured} artistName={s.brand.artist_name} />
      {home.sections.filter((sec) => sec.visible).map(render)}
    </>
  );
}
