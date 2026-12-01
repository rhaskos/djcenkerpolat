'use client';
import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import type { EventRow, EventStatus } from '@/lib/types';
import { MediaPicker } from '@/components/admin/MediaPicker';
import { ConfirmButton } from '@/components/admin/ConfirmDialog';
import { Button, Card, Field, Notice, Select, TextArea, TextInput, Toggle } from '@/components/admin/ui';
import { deleteEvent, saveEvent, type EventInput } from '../actions';

function istanbulParts(iso: string | undefined) {
  if (!iso) return { date: '', time: '22:00' };
  const d = new Date(new Date(iso).getTime() + 3 * 3600 * 1000); // UTC+3
  return { date: d.toISOString().slice(0, 10), time: d.toISOString().slice(11, 16) };
}

export function EventForm({ event }: { event: EventRow | null }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const p = istanbulParts(event?.starts_at);
  const [v, setV] = useState<EventInput>({
    id: event?.id, name: event?.name ?? '', date: p.date, time: p.time, venue: event?.venue ?? '', city: event?.city ?? '',
    country: event?.country ?? '', poster_url: event?.poster_url ?? null, ticket_url: event?.ticket_url ?? '',
    status: event?.status ?? 'announced', published: event?.published ?? false, notes: event?.notes ?? '',
  });

  const submit = () => start(async () => {
    const r = await saveEvent(v);
    setMsg({ ok: r.ok, text: r.ok ? 'Kaydedildi.' : r.error ?? 'Hata' });
    if (r.ok) { if (!v.id && r.id) router.replace(`/admin/events/${r.id}`); router.refresh(); }
  });

  return (
    <form onSubmit={(e) => { e.preventDefault(); submit(); }} className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
      <Card title="Etkinlik bilgileri">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Etkinlik adı *" className="sm:col-span-2"><TextInput required value={v.name} onChange={(e) => setV({ ...v, name: e.target.value })} /></Field>
          <Field label="Tarih *"><TextInput type="date" required value={v.date} onChange={(e) => setV({ ...v, date: e.target.value })} /></Field>
          <Field label="Saat (İstanbul)"><TextInput type="time" value={v.time} onChange={(e) => setV({ ...v, time: e.target.value })} /></Field>
          <Field label="Mekân *"><TextInput required value={v.venue} onChange={(e) => setV({ ...v, venue: e.target.value })} /></Field>
          <Field label="Şehir *"><TextInput required value={v.city} onChange={(e) => setV({ ...v, city: e.target.value })} /></Field>
          <Field label="Ülke *"><TextInput required value={v.country} onChange={(e) => setV({ ...v, country: e.target.value })} /></Field>
          <Field label="Durum"><Select value={v.status} onChange={(e) => setV({ ...v, status: e.target.value as EventStatus })}>
            <option value="announced">Duyuruldu</option><option value="sold_out">Tükendi</option><option value="postponed">Ertelendi</option><option value="cancelled">İptal</option>
          </Select></Field>
          <Field label="Bilet bağlantısı" className="sm:col-span-2"><TextInput type="url" placeholder="https://" value={v.ticket_url ?? ''} onChange={(e) => setV({ ...v, ticket_url: e.target.value })} /></Field>
          <Field label="Dahili not (sitede görünmez)" className="sm:col-span-2"><TextArea rows={3} value={v.notes ?? ''} onChange={(e) => setV({ ...v, notes: e.target.value })} /></Field>
        </div>
      </Card>
      <div className="flex flex-col gap-6">
        <Card title="Afiş">
          <MediaPicker label="Etkinlik afişi" aspect="4/5" category="event" focal={false} alt={false}
            value={v.poster_url ? { url: v.poster_url } : null} onChange={(m) => setV({ ...v, poster_url: m?.url ?? null })} />
        </Card>
        <Card title="Yayın">
          <div className="flex flex-col gap-4">
            <Toggle label="Sitede göster" description="Yalnızca onaylanmış etkinlikler için açın." checked={v.published} onChange={(c) => setV({ ...v, published: c })} />
            {msg && <Notice tone={msg.ok ? 'success' : 'danger'}>{msg.text}</Notice>}
            <Button type="submit" variant="primary" disabled={pending}>{pending ? 'Kaydediliyor…' : 'Kaydet'}</Button>
            {v.id && (
              <ConfirmButton title="Etkinlik silinsin mi?" message="Bu etkinlik kalıcı olarak silinir."
                onConfirm={async () => { const r = await deleteEvent(v.id!); if (r.ok) { router.push('/admin/events'); router.refresh(); } else setMsg({ ok: false, text: r.error ?? '' }); }}>
                Etkinliği sil
              </ConfirmButton>
            )}
          </div>
        </Card>
      </div>
    </form>
  );
}
