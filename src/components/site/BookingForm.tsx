'use client';
import { useActionState, useState } from 'react';
import { submitBooking, type BookingState } from '@/app/[locale]/booking/actions';
import type { UIStrings } from '@/lib/i18n';

export function BookingForm({ locale, t }: { locale: string; t: UIStrings }) {
  const [state, action, pending] = useActionState<BookingState, FormData>(submitBooking, { ok: false });
  const [startedAt] = useState(() => Date.now());

  if (state.ok) {
    return (
      <div role="status" className="flex flex-col gap-4 border-y border-graphite py-16">
        <span className="label text-accent">✓</span>
        <p className="max-w-xl font-disp text-2xl uppercase leading-tight">{t.sent}</p>
      </div>
    );
  }

  const err = (k: string) => state.fields?.[k];
  const input = (name: string, label: string, opts: { type?: string; required?: boolean; autoComplete?: string; span?: boolean } = {}) => (
    <label className={`flex flex-col gap-2.5 ${opts.span ? 'sm:col-span-2' : ''}`}>
      <span className="label text-muted">{label}{opts.required && <span className="text-accent"> *</span>}</span>
      <input name={name} type={opts.type ?? 'text'} required={opts.required} autoComplete={opts.autoComplete}
        aria-invalid={err(name) ? true : undefined}
        className={`min-h-[52px] border-b bg-transparent py-2 text-base outline-none transition-colors focus:border-accent ${err(name) ? 'border-accent' : 'border-graphite'}`} />
    </label>
  );

  return (
    <form action={action} className="grid gap-x-8 gap-y-8 sm:grid-cols-2" noValidate>
      <input type="hidden" name="locale" value={locale} />
      <input type="hidden" name="t" value={startedAt} />
      <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label>
      </div>
      {input('name', t.name, { required: true, autoComplete: 'name' })}
      {input('email', t.email, { type: 'email', required: true, autoComplete: 'email' })}
      {input('phone', t.phone, { type: 'tel', autoComplete: 'tel' })}
      {input('organization', t.organization, { autoComplete: 'organization' })}
      <label className="flex flex-col gap-2.5">
        <span className="label text-muted">{t.eventType}</span>
        <select name="event_type" defaultValue="" className="min-h-[52px] border-b border-graphite bg-transparent py-2 text-base outline-none focus:border-accent">
          <option value="" className="bg-ink">—</option>
          {t.eventTypes.map((x) => <option key={x} value={x} className="bg-ink">{x}</option>)}
        </select>
      </label>
      {input('event_date', t.eventDate, { type: 'date' })}
      {input('venue', t.venue)}
      {input('city', t.city, { autoComplete: 'address-level2' })}
      {input('country', t.country, { autoComplete: 'country-name' })}
      {input('budget', t.budget)}
      <label className="flex flex-col gap-2.5 sm:col-span-2">
        <span className="label text-muted">{t.message}<span className="text-accent"> *</span></span>
        <textarea name="message" required rows={6} aria-invalid={err('message') ? true : undefined}
          className={`border-b bg-transparent py-2 text-base outline-none transition-colors focus:border-accent ${err('message') ? 'border-accent' : 'border-graphite'}`} />
      </label>
      <div className="flex flex-col items-start gap-4 sm:col-span-2">
        {(state.fields || state.error) && <p role="alert" className="text-sm text-accent">{t.formError}</p>}
        <button type="submit" disabled={pending} className="btn-solid disabled:opacity-60">{pending ? t.sending : t.send}</button>
      </div>
    </form>
  );
}
