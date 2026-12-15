import Link from 'next/link';
import type { Metadata } from 'next';
import { getGenres, getMixes } from '@/lib/data';
import { getSettings } from '@/lib/settings';
import { isLocale, tr, ui } from '@/lib/i18n';
import type { Locale } from '@/lib/types';
import { PageHeader } from '@/components/site/PageHeader';
import { MixCard } from '@/components/site/MixCard';
import { Reveal } from '@/components/site/Reveal';

type Props = { params: Promise<{ locale: string }>; searchParams: Promise<{ series?: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const s = await getSettings();
  const title = tr(s.navigation.items.find((i) => i.key === 'music')?.label, isLocale(locale) ? locale : 'en') || 'Music';
  return { title, alternates: { canonical: `/${locale}/music` } };
}

export default async function MusicPage({ params, searchParams }: Props) {
  const { locale: raw } = await params;
  const { series } = await searchParams;
  const locale: Locale = isLocale(raw) ? raw : 'en';
  const t = ui(locale);
  const s = await getSettings();
  const genres = await getGenres();
  const active = genres.find((g) => g.slug === series) ?? null;
  const mixes = await getMixes(active?.slug);
  const title = tr(s.homepage.sections.find((x) => x.id === 'music')?.title, locale) || 'Music';

  return (
    <>
      <PageHeader eyebrow={active ? tr(active.genre_label, locale) : undefined} title={active ? tr(active.name, locale) : title}>
        {active && tr(active.description, locale) && <p className="max-w-2xl text-bone/70">{tr(active.description, locale)}</p>}
        <nav aria-label="Series" className="flex flex-wrap gap-2 pt-2">
          <Link href={`/${locale}/music`} aria-current={!active ? 'page' : undefined}
            className={`min-h-[44px] border px-4 py-3 font-mono text-[11px] uppercase tracking-[0.14em] ${!active ? 'border-bone bg-bone text-ink' : 'border-graphite text-muted hover:text-bone'}`}>
            {t.allMusic}
          </Link>
          {genres.map((g) => (
            <Link key={g.id} href={`/${locale}/music?series=${g.slug}`} aria-current={active?.id === g.id ? 'page' : undefined}
              className={`min-h-[44px] border px-4 py-3 font-mono text-[11px] uppercase tracking-[0.14em] ${active?.id === g.id ? 'border-bone bg-bone text-ink' : 'border-graphite text-muted hover:text-bone'}`}>
              {tr(g.name, locale)}
            </Link>
          ))}
        </nav>
      </PageHeader>

      <section className="container-x pb-28">
        {mixes.length ? (
          <div className="grid gap-x-6 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
            {mixes.map((m, i) => (
              <Reveal key={m.id} delay={(i % 3) * 90}><MixCard mix={m} locale={locale} priority={i < 3} /></Reveal>
            ))}
          </div>
        ) : (
          <div className="flex flex-col gap-3 border-y border-graphite py-16">
            <p className="font-disp text-2xl uppercase">{t.noMusic}</p>
            <p className="text-muted">{t.noMusicHint}</p>
          </div>
        )}
      </section>
    </>
  );
}
