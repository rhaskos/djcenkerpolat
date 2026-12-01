'use client';
import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import type { BookingStatus } from '@/lib/types';
import { ConfirmButton } from '@/components/admin/ConfirmDialog';
import { Button, Card, Notice, Select, STATUS_TR, TextArea } from '@/components/admin/ui';
import { addBookingNote, deleteBooking, setBookingStatus } from '../actions';

const STATUSES: BookingStatus[] = ['new', 'in_review', 'negotiating', 'confirmed', 'declined', 'archived'];

export function BookingControls({ id, status, notes, isManager, email }: {
  id: string; status: BookingStatus; isManager: boolean; email: string;
  notes: { id: string; body: string; created_at: string; author: string }[];
}) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [note, setNote] = useState('');
  const [err, setErr] = useState<string | null>(null);

  return (
    <div className="flex flex-col gap-6 lg:sticky lg:top-6 lg:self-start">
      <Card title="Durum">
        <div className="flex flex-col gap-3">
          <Select value={status} disabled={pending} aria-label="Talep durumu"
            onChange={(e) => start(async () => { const r = await setBookingStatus(id, e.target.value as BookingStatus); if (!r.ok) setErr(r.error ?? ''); router.refresh(); })}>
            {STATUSES.map((s) => <option key={s} value={s}>{STATUS_TR[s]}</option>)}
          </Select>
          <a href={`mailto:${email}`} className="inline-flex min-h-[40px] items-center justify-center rounded-lg bg-zinc-100 px-4 text-sm font-semibold text-zinc-950 hover:bg-white">E-posta ile yanıtla</a>
        </div>
      </Card>
      <Card title="Dahili notlar" description="Yalnızca ekip görür.">
        <div className="flex flex-col gap-4">
          {notes.length === 0 && <p className="text-sm text-zinc-500">Henüz not yok.</p>}
          <ul className="flex flex-col gap-3">
            {notes.map((n) => (
              <li key={n.id} className="rounded-lg bg-zinc-950 p-3 text-sm">
                <p className="whitespace-pre-line">{n.body}</p>
                <p className="mt-2 text-[11px] text-zinc-500">{n.author} · {new Date(n.created_at).toLocaleString('tr-TR', { timeZone: 'Europe/Istanbul' })}</p>
              </li>
            ))}
          </ul>
          <TextArea rows={3} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Not ekleyin…" aria-label="Yeni not" />
          <Button type="button" disabled={pending || !note.trim()}
            onClick={() => start(async () => { const r = await addBookingNote(id, note); if (r.ok) { setNote(''); router.refresh(); } else setErr(r.error ?? ''); })}>
            Not ekle
          </Button>
          {err && <Notice tone="danger">{err}</Notice>}
        </div>
      </Card>
      {isManager && (
        <ConfirmButton title="Talep silinsin mi?" message="Talep ve tüm notları kalıcı olarak silinir. Arşivlemek genellikle daha iyidir."
          onConfirm={async () => { const r = await deleteBooking(id); if (r.ok) { router.push('/admin/bookings'); router.refresh(); } else setErr(r.error ?? ''); }}>
          Talebi sil
        </ConfirmButton>
      )}
    </div>
  );
}
