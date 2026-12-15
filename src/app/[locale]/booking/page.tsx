import type { Metadata } from 'next';
import { getSettings } from '@/lib/settings';
import { isLocale, tr, ui } from '@/lib/i18n';
import type { Locale } from '@/lib/types';
import { PageHeader } from '@/components/site/PageHeader';
import { BookingForm } from '@/components/site/BookingForm';

type Props = { params: Promise<{ locale: string }> };
export const metadata: Metadata = { title: 'Booking' };

export default async function BookingPage({ params }: Props) {
  const { locale: raw } = await params;
  const locale: Locale = isLocale(raw) ? raw : 'en';
  const t = ui(locale);
  const s = await getSettings();
  const intro = tr(s.contact.booking_intro, locale);

  return (
    <>
      <PageHeader eyebrow={t.bookingTitle} title={tr(s.homepage.sections.find((x) => x.id === 'booking')?.title, locale) || 'Booking'} />
      <div className="container-x grid gap-16 pb-28 lg:grid-cols-[1fr_2fr] lg:gap-24">
        <aside className="flex flex-col gap-6">
          {intro && <p className="leading-relaxed text-bone/75">{intro}</p>}
          {s.contact.booking_email && (
            <div className="flex flex-col gap-2">
              <span className="label text-muted">{t.bookingEmail}</span>
              <a href={`mailto:${s.contact.booking_email}`} className="text-lg hover:text-accent">{s.contact.booking_email}</a>
            </div>
          )}
        </aside>
        <BookingForm locale={locale} t={t} />
      </div>
    </>
  );
}
