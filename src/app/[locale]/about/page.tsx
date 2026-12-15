import type { Metadata } from 'next';
import { getSettings } from '@/lib/settings';
import { isLocale, tr } from '@/lib/i18n';
import type { Locale } from '@/lib/types';
import { MediaImage } from '@/components/site/MediaImage';
import { Reveal } from '@/components/site/Reveal';

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const s = await getSettings();
  return { title: tr(s.homepage.sections.find((x) => x.id === 'about')?.title, isLocale(locale) ? locale : 'en') || 'About' };
}

export default async function AboutPage({ params }: Props) {
  const { locale: raw } = await params;
  const locale: Locale = isLocale(raw) ? raw : 'en';
  const s = await getSettings();
  const { about, brand } = s;
  const quote = tr(about.quote, locale).split('\n');
  const paragraphs = (tr(about.long_bio, locale) || tr(about.short_bio, locale)).split(/\n{2,}/).filter(Boolean);

  return (
    <article>
      <section className="container-x grid gap-14 pb-20 pt-36 sm:pt-44 lg:grid-cols-[1fr_1fr] lg:gap-20">
        <div className="flex flex-col gap-10">
          <p className="label text-accent">{tr(s.homepage.sections.find((x) => x.id === 'about')?.title, locale)}</p>
          <h1 className="font-disp text-[clamp(36px,5vw,80px)] uppercase leading-[0.98]">
            {quote[0]}{quote.slice(1).map((l, i) => <span key={i} className="block text-muted">{l}</span>)}
          </h1>
        </div>
        {about.image && (
          <Reveal className="relative aspect-[4/5] w-full overflow-hidden border border-graphite">
            <MediaImage media={about.image} locale={locale} priority sizes="(min-width:1024px) 50vw, 100vw" fallbackAlt={brand.artist_name} />
          </Reveal>
        )}
      </section>
      {paragraphs.length > 0 && (
        <section className="container-x pb-28">
          <div className="ml-auto flex max-w-2xl flex-col gap-6 text-[18px] leading-[1.8] text-bone/80">
            {paragraphs.map((p, i) => <Reveal as="p" key={i} delay={i * 60}>{p}</Reveal>)}
          </div>
        </section>
      )}
      {about.gallery.some((g) => g.url) && (
        <section className="container-x grid grid-cols-2 gap-4 pb-28 md:grid-cols-3">
          {about.gallery.filter((g) => g.url).map((g, i) => (
            <Reveal key={g.url + i} delay={(i % 3) * 80} className={`relative overflow-hidden border border-graphite ${i % 3 === 0 ? 'aspect-[3/4]' : 'aspect-square'}`}>
              <MediaImage media={g} locale={locale} sizes="(min-width:768px) 33vw, 50vw" fallbackAlt={brand.artist_name} />
            </Reveal>
          ))}
        </section>
      )}
    </article>
  );
}
