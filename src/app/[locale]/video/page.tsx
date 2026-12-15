import Link from 'next/link';
import type { Metadata } from 'next';
import { getVideos } from '@/lib/data';
import { getSettings } from '@/lib/settings';
import { isLocale, tr, ui } from '@/lib/i18n';
import type { Locale, VideoCategory } from '@/lib/types';
import { PageHeader } from '@/components/site/PageHeader';
import { VideoCard } from '@/components/site/VideoCard';
import { Reveal } from '@/components/site/Reveal';

type Props = { params: Promise<{ locale: string }>; searchParams: Promise<{ c?: string }> };
const CATS: VideoCategory[] = ['performance', 'studio', 'promo', 'music_video', 'short'];

export const metadata: Metadata = { title: 'Video' };

export default async function VideoPage({ params, searchParams }: Props) {
  const { locale: raw } = await params;
  const { c } = await searchParams;
  const locale: Locale = isLocale(raw) ? raw : 'en';
  const t = ui(locale);
  const s = await getSettings();
  const all = await getVideos();
  const cat = CATS.find((x) => x === c);
  const videos = cat ? all.filter((v) => v.category === cat) : all;
  const present = CATS.filter((x) => all.some((v) => v.category === x));
  const shorts = videos.filter((v) => v.category === 'short');
  const regular = videos.filter((v) => v.category !== 'short');

  return (
    <>
      <PageHeader title={tr(s.homepage.sections.find((x) => x.id === 'video')?.title, locale) || 'Video'}>
        {present.length > 1 && (
          <nav aria-label="Categories" className="flex flex-wrap gap-2 pt-2">
            {[undefined, ...present].map((x) => (
              <Link key={x ?? 'all'} href={x ? `/${locale}/video?c=${x}` : `/${locale}/video`} aria-current={cat === x ? 'page' : undefined}
                className={`min-h-[44px] border px-4 py-3 font-mono text-[11px] uppercase tracking-[0.14em] ${cat === x ? 'border-bone bg-bone text-ink' : 'border-graphite text-muted hover:text-bone'}`}>
                {t.categories[x ?? 'all']}
              </Link>
            ))}
          </nav>
        )}
      </PageHeader>
      <section className="container-x flex flex-col gap-16 pb-28">
        {!videos.length && <p className="border-y border-graphite py-16 font-disp text-2xl uppercase">{t.noVideos}</p>}
        {regular.length > 0 && (
          <div className="grid gap-x-6 gap-y-14 md:grid-cols-2">
            {regular.map((v, i) => (
              <Reveal key={v.id} delay={(i % 2) * 100} className={i === 0 && !cat ? 'md:col-span-2' : ''}>
                <VideoCard large={i === 0 && !cat} title={tr(v.title, locale)} category={t.categories[v.category]}
                  youtubeUrl={v.youtube_url} videoUrl={v.video_url} thumbnail={v.thumbnail_url} />
              </Reveal>
            ))}
          </div>
        )}
        {shorts.length > 0 && (
          <div className="flex flex-col gap-8">
            <h2 className="label text-silver">{t.categories.short}</h2>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
              {shorts.map((v) => (
                <div key={v.id} className="[&_.aspect-video]:aspect-[9/16]">
                  <VideoCard title={tr(v.title, locale)} category={t.categories.short} youtubeUrl={v.youtube_url}
                    videoUrl={v.video_url} thumbnail={v.thumbnail_url} />
                </div>
              ))}
            </div>
          </div>
        )}
      </section>
    </>
  );
}
