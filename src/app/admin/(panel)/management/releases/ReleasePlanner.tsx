'use client';
import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import type { Genre, Release, ReleaseStatus } from '@/lib/types';
import { PLATFORMS, PLATFORM_ORDER, validLinks } from '@/lib/platforms';
import { MediaPicker } from '@/components/admin/MediaPicker';
import { ConfirmButton } from '@/components/admin/ConfirmDialog';
import { Badge, Button, Card, EmptyState, Field, Notice, Select, STATUS_TR, TextArea, TextInput } from '@/components/admin/ui';
import { deleteRelease, saveRelease } from '../actions';

const STATUSES: ReleaseStatus[] = ['PLANNED', 'IN_PRODUCTION', 'READY', 'RELEASED'];
type Draft = Partial<Release> & { title: string };

export function ReleasePlanner({ releases, genres, mixes }: { releases: Release[]; genres: Genre[]; mixes: { id: string; title: string }[] }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [editing, setEditing] = useState<Draft | null>(null);
  const [error, setError] = useState<string | null>(null);
  const gName = (id: string | null) => genres.find((g) => g.id === id)?.name.en ?? '—';

  return (
    <div className="flex flex-col gap-6">
      <div><Button type="button" variant="primary" onClick={() => setEditing({ title: '', status: 'PLANNED', links: {}, genre_id: genres[0]?.id ?? null })}>+ Yayın planla</Button></div>
      {error && <Notice tone="danger">{error}</Notice>}
      {editing && (
        <Card title={editing.id ? 'Yayını düzenle' : 'Yeni yayın'}>
          <form className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_260px]" onSubmit={(e) => {
            e.preventDefault();
            start(async () => { const r = await saveRelease(editing); if (r.ok) { setEditing(null); setError(null); router.refresh(); } else setError(r.error ?? ''); });
          }}>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Yayın başlığı" className="sm:col-span-2"><TextInput required value={editing.title} onChange={(e) => setEditing({ ...editing, title: e.target.value })} /></Field>
              <Field label="Seri / tür"><Select value={editing.genre_id ?? ''} onChange={(e) => setEditing({ ...editing, genre_id: e.target.value || null })}>
                {genres.map((g) => <option key={g.id} value={g.id}>{g.name.en}</option>)}<option value="">—</option>
              </Select></Field>
              <Field label="Planlanan yayın tarihi"><TextInput type="date" value={editing.planned_date ?? ''} onChange={(e) => setEditing({ ...editing, planned_date: e.target.value || null })} /></Field>
              <Field label="Durum"><Select value={editing.status} onChange={(e) => setEditing({ ...editing, status: e.target.value as ReleaseStatus })}>
                {STATUSES.map((s) => <option key={s} value={s}>{STATUS_TR[s]}</option>)}
              </Select></Field>
              <Field label="Sitedeki mix (isteğe bağlı)"><Select value={editing.mix_id ?? ''} onChange={(e) => setEditing({ ...editing, mix_id: e.target.value || null })}>
                <option value="">—</option>{mixes.map((m) => <option key={m.id} value={m.id}>{m.title}</option>)}
              </Select></Field>
              <Field label="Açıklama / notlar" className="sm:col-span-2"><TextArea rows={3} value={editing.description ?? ''} onChange={(e) => setEditing({ ...editing, description: e.target.value })} /></Field>
              {PLATFORM_ORDER.map((p) => (
                <Field key={p} label={PLATFORMS[p].label}>
                  <TextInput type="url" placeholder="https://" value={editing.links?.[p] ?? ''} onChange={(e) => setEditing({ ...editing, links: { ...editing.links, [p]: e.target.value } })} />
                </Field>
              ))}
            </div>
            <div className="flex flex-col gap-4">
              <MediaPicker label="Kapak" aspect="1/1" category="cover" focal={false} alt={false}
                value={editing.cover_url ? { url: editing.cover_url } : null} onChange={(m) => setEditing({ ...editing, cover_url: m?.url ?? null })} />
              <div className="flex flex-wrap gap-2">
                <Button type="submit" variant="primary" disabled={pending}>Kaydet</Button>
                <Button type="button" variant="ghost" onClick={() => setEditing(null)}>Vazgeç</Button>
              </div>
              {editing.id && (
                <ConfirmButton title="Yayın planı silinsin mi?" message={`“${editing.title}” planı silinir. Sitedeki mix etkilenmez.`}
                  onConfirm={async () => { const r = await deleteRelease(editing.id!); if (r.ok) { setEditing(null); router.refresh(); } else setError(r.error ?? ''); }}>Planı sil</ConfirmButton>
              )}
            </div>
          </form>
        </Card>
      )}
      {releases.length === 0 && !editing ? (
        <EmptyState title="Planlanmış yayın yok" description="Hazırlanan mix veya remixleri buraya ekleyerek takvimini oluşturun." />
      ) : (
        <ul className="grid gap-3">
          {releases.map((r) => (
            <li key={r.id}>
              <button type="button" onClick={() => setEditing({ ...r })} className="flex w-full items-center gap-4 rounded-xl border border-zinc-800 p-3 text-left hover:border-zinc-600">
                <span className="h-14 w-14 flex-none overflow-hidden rounded bg-zinc-800">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  {r.cover_url && <img src={r.cover_url} alt="" className="h-full w-full object-cover" />}
                </span>
                <span className="flex min-w-0 flex-1 flex-col gap-1">
                  <span className="truncate font-medium">{r.title}</span>
                  <span className="text-xs text-zinc-400">{gName(r.genre_id)} · {r.planned_date ? new Date(`${r.planned_date}T12:00:00Z`).toLocaleDateString('tr-TR') : 'Tarih yok'} · {validLinks(r.links).length} platform</span>
                </span>
                <Badge tone={r.status === 'RELEASED' ? 'success' : r.status === 'READY' ? 'info' : r.status === 'IN_PRODUCTION' ? 'warning' : 'neutral'}>{STATUS_TR[r.status]}</Badge>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
