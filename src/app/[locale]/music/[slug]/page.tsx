import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { getMix, getMixes } from '@/lib/data';
import { isLocale, tr, ui } from '@/lib/i18n';
import { formatDate, formatDuration } from '@/lib/format';
import { validLinks } from '@/lib/platforms';
import type { Locale } from '@/lib/types';
import { Artwork } from '@/components/site/Artwork';
import { MediaImage } from '@/components/site/MediaImage';
import { ListenPanel } from '@/components/site/ListenPanel';
import { MixCard } from '@/components/site/MixCard';

type Props = { params: Promise<{ locale: string; slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale: raw, slug } = await params;
  const locale: Locale = isLocale(raw) ? raw : 'en';
  const mix = await getMix(slug);
  if (!mix) return {};
  const title = tr(mix.title, locale);
  return {
    title,
    description: tr(mix.description, locale).slice(0, 160) || undefined,
    alternates: { canonical: `/${locale}/music/${slug}`, languages: { en: `/en/music/${slug}`, tr: `/tr/music/${slug}` } },
    openGraph: { type: 'music.song', title, images: mix.artwork_url ? [{ url: mix.artwork_url }] : undefined },
  };
}

export default async function MixPage({ params }: Props) {
  const { locale: raw, slug } = await params;
  const locale: Locale = isLocale(raw) ? raw : 'en';
  const t = ui(locale);
  const mix = await getMix(slug);
  if (!mix) notFound();

  const title = tr(mix.title, locale);
  const related = (await getMixes()).filter((m) => m.id !== mix.id && m.genre_id === mix.genre_id).slice(0, 3);
  const description = tr(mix.description, locale);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'MusicRecording',
    name: title,
    duration: mix.duration_seconds ? `PT${Math.floor(mix.duration_seconds / 60)}M${mix.duration_seconds % 60}S` : undefined,
    genre: tr(mix.genres?.genre_label, 'en') || undefined,
    datePublished: mix.release_date || undefined,
    sameAs: validLinks(mix.links).map(([, url]) => url),
  };

  return (
    <article>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }} />
      <div className="container-x grid gap-12 pb-24 pt-32 sm:pt-40 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-20">
        <div className="relative aspect-square w-full overflow-hidden border border-graphite lg:sticky lg:top-28 lg:self-start">
          {mix.artwork_url
            ? <MediaImage media={{ url: mix.artwork_url, alt: mix.artwork_alt }} locale={locale} priority sizes="(min-width:1024px) 40vw, 100vw" fallbackAlt={title} />
            : <Artwork variant={mix.genres?.slug} />}
        </div>

        <div className="flex flex-col gap-10">
          <Link href={`/${locale}/music${mix.genres ? `?series=${mix.genres.slug}` : ''}`} className="label self-start text-muted hover:text-bone">← {t.back}</Link>
          <header className="flex flex-col gap-4">
            {mix.genres && <span className="label text-accent">{tr(mix.genres.name, locale)}</span>}
            <h1 className="font-disp text-[clamp(38px,5vw,76px)] uppercase leading-[0.95]">{title}</h1>
          </header>
          <dl className="grid grid-cols-3 gap-6 border-y border-graphite py-6">
            {[
              [t.genre, tr(mix.genres?.genre_label, locale)],
              [t.duration, formatDuration(mix.duration_seconds)],
              [t.released, formatDate(mix.release_date, locale)],
            ].map(([k, v]) => (
              <div key={k} className="flex flex-col gap-1.5">
                <dt className="label text-muted">{k}</dt>
                <dd className="font-mono text-sm">{v || '—'}</dd>
              </div>
            ))}
          </dl>
          <ListenPanel mixId={mix.id} title={title} links={mix.links} labels={{ play: t.play, listenOn: t.listenOn, notYetAvailable: t.notYetAvailable }} />
          {description && <div className="max-w-2xl whitespace-pre-line text-[17px] leading-[1.8] text-bone/80">{description}</div>}
        </div>
      </div>

      {related.length > 0 && (
        <section className="container-x border-t border-graphite/60 py-20">
          <h2 className="label mb-10 text-silver">{tr(mix.genres?.name, locale)}</h2>
          <div className="grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((m) => <MixCard key={m.id} mix={m} locale={locale} />)}
          </div>
        </section>
      )}
    </article>
  );
}
