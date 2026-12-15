import type { Metadata } from 'next';
import { getEvents } from '@/lib/data';
import { getSettings } from '@/lib/settings';
import { isLocale, tr, ui } from '@/lib/i18n';
import type { Locale } from '@/lib/types';
import { PageHeader } from '@/components/site/PageHeader';
import { EventList } from '@/components/site/EventList';

type Props = { params: Promise<{ locale: string }> };
export const metadata: Metadata = { title: 'Events' };

export default async function EventsPage({ params }: Props) {
  const { locale: raw } = await params;
  const locale: Locale = isLocale(raw) ? raw : 'en';
  const t = ui(locale);
  const s = await getSettings();
  const { upcoming, past } = await getEvents();

  return (
    <>
      <PageHeader title={tr(s.homepage.sections.find((x) => x.id === 'events')?.title, locale) || 'Events'} />
      <div className="container-x flex flex-col gap-20 pb-28">
        <section className="flex flex-col gap-8" aria-labelledby="upcoming">
          <h2 id="upcoming" className="label text-silver">{t.upcoming}</h2>
          <EventList events={upcoming} locale={locale} />
        </section>
        <section className="flex flex-col gap-8" aria-labelledby="past">
          <h2 id="past" className="label text-silver">{t.past}</h2>
          <EventList events={past} locale={locale} past />
        </section>
      </div>
    </>
  );
}
