import Link from 'next/link';
import type { EventRow, Locale } from '@/lib/types';
import { ui } from '@/lib/i18n';
import { formatDate } from '@/lib/format';
import { TrackedLink } from './Tracking';

export function EventList({ events, locale, past }: { events: EventRow[]; locale: Locale; past?: boolean }) {
  const t = ui(locale);
  const statusLabel = (s: EventRow['status']) =>
    s === 'sold_out' ? t.soldOut : s === 'cancelled' ? t.cancelled : s === 'postponed' ? t.postponed : null;

  if (!events.length) {
    return (
      <div className="flex flex-col justify-between gap-8 border-y border-graphite py-12 sm:flex-row sm:items-center sm:py-16">
        <div className="flex flex-col gap-2.5">
          <p className="font-disp text-xl uppercase sm:text-2xl">{past ? t.noPast : t.noUpcoming}</p>
          {!past && <p className="text-muted">{t.noUpcomingHint}</p>}
        </div>
        {!past && <Link href={`/${locale}/booking`} className="btn-line self-start sm:self-auto">{t.bookDate}</Link>}
      </div>
    );
  }

  return (
    <ul className="border-t border-graphite">
      {events.map((e) => {
        const status = statusLabel(e.status);
        return (
          <li key={e.id} className={`grid grid-cols-[auto_1fr] items-center gap-x-6 gap-y-2 border-b border-graphite py-6 sm:grid-cols-[150px_1fr_1fr_auto] sm:gap-8 ${past || e.status === 'cancelled' ? 'text-bone/50' : ''}`}>
            <time dateTime={e.starts_at} className="font-mono text-sm tracking-[0.08em]">
              {formatDate(e.starts_at, locale, { day: '2-digit', month: '2-digit', year: 'numeric', timeZone: 'Europe/Istanbul' })}
            </time>
            <span className="font-disp text-lg uppercase leading-tight">{e.name}</span>
            <span className="col-span-2 text-sm text-muted sm:col-span-1">{e.venue} — {e.city}, {e.country}</span>
            <span className="col-span-2 sm:col-span-1 sm:justify-self-end">
              {status ? (
                <span className="label text-accent">{status}</span>
              ) : !past && e.ticket_url ? (
                <TrackedLink platform="other" href={e.ticket_url} className="link-line">{t.tickets} ↗</TrackedLink>
              ) : null}
            </span>
          </li>
        );
      })}
    </ul>
  );
}
