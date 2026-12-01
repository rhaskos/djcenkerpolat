'use client';
import { useMemo, useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import type { ContentItem, ContentStatus, Profile } from '@/lib/types';
import { ConfirmButton } from '@/components/admin/ConfirmDialog';
import { Badge, Button, Card, EmptyState, Field, Notice, Select, STATUS_TR, TextArea, TextInput } from '@/components/admin/ui';
import { deleteContent, saveContent } from '../actions';

const COLUMNS: ContentStatus[] = ['IDEA', 'IN_PRODUCTION', 'READY', 'PUBLISHED'];
const KIND_TR: Record<ContentItem['kind'], string> = { video: 'Video', short: 'Kısa video', photo: 'Fotoğraf çekimi', release: 'Yayın', post: 'Paylaşım', other: 'Diğer' };
const empty = (): Partial<ContentItem> & { title: string } => ({ title: '', kind: 'video', status: 'IDEA', planned_date: null, platform: '', caption: '', notes: '', assignee_id: null });

export function ContentBoard({ items, people, isManager }: { items: ContentItem[]; people: Profile[]; isManager: boolean }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [editing, setEditing] = useState<(Partial<ContentItem> & { title: string }) | null>(null);
  const [view, setView] = useState<'board' | 'month'>('board');
  const [month, setMonth] = useState(() => new Date().toISOString().slice(0, 7));
  const [error, setError] = useState<string | null>(null);
  const person = (id: string | null) => people.find((p) => p.id === id)?.full_name ?? people.find((p) => p.id === id)?.email ?? null;

  const save = (item: Partial<ContentItem> & { title: string }) => start(async () => {
    const r = await saveContent(item);
    if (!r.ok) { setError(r.error ?? 'Hata'); return; }
    setError(null); setEditing(null); router.refresh();
  });

  const days = useMemo(() => {
    const [y, m] = month.split('-').map(Number);
    const first = new Date(Date.UTC(y, m - 1, 1));
    const count = new Date(Date.UTC(y, m, 0)).getUTCDate();
    const lead = (first.getUTCDay() + 6) % 7; // Monday first
    return { lead, count, y, m };
  }, [month]);

  const card = (it: ContentItem) => (
    <button key={it.id} type="button" onClick={() => setEditing({ ...it })}
      className="flex w-full flex-col gap-2 rounded-lg border border-zinc-800 bg-zinc-950 p-3 text-left hover:border-zinc-600">
      <span className="text-sm font-medium">{it.title}</span>
      <span className="flex flex-wrap gap-1">
        <Badge>{KIND_TR[it.kind]}</Badge>
        {it.planned_date && <Badge tone="info">{new Date(`${it.planned_date}T12:00:00Z`).toLocaleDateString('tr-TR', { day: '2-digit', month: 'short' })}</Badge>}
        {it.platform && <Badge>{it.platform}</Badge>}
      </span>
      {person(it.assignee_id) && <span className="text-[11px] text-zinc-500">→ {person(it.assignee_id)}</span>}
    </button>
  );

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center gap-3">
        <div role="group" aria-label="Görünüm" className="flex rounded-lg border border-zinc-700 p-0.5 text-xs">
          {(['board', 'month'] as const).map((v) => (
            <button key={v} type="button" aria-pressed={view === v} onClick={() => setView(v)}
              className={`rounded-md px-3 py-1.5 ${view === v ? 'bg-zinc-700 text-zinc-50' : 'text-zinc-400'}`}>{v === 'board' ? 'Pano' : 'Takvim'}</button>
          ))}
        </div>
        {view === 'month' && <TextInput type="month" value={month} onChange={(e) => setMonth(e.target.value)} className="w-44" aria-label="Ay" />}
        {isManager && <Button type="button" variant="primary" className="ml-auto" onClick={() => setEditing(empty())}>+ İçerik fikri</Button>}
      </div>
      {error && <Notice tone="danger">{error}</Notice>}

      {editing && (
        <Card title={editing.id ? 'İçeriği düzenle' : 'Yeni içerik'}>
          <form className="grid gap-4 md:grid-cols-2" onSubmit={(e) => { e.preventDefault(); save(editing); }}>
            <Field label="Başlık" className="md:col-span-2"><TextInput required disabled={!isManager} value={editing.title} onChange={(e) => setEditing({ ...editing, title: e.target.value })} /></Field>
            <Field label="Tür"><Select disabled={!isManager} value={editing.kind} onChange={(e) => setEditing({ ...editing, kind: e.target.value as ContentItem['kind'] })}>
              {Object.entries(KIND_TR).map(([k, l]) => <option key={k} value={k}>{l}</option>)}
            </Select></Field>
            <Field label="Durum"><Select value={editing.status} onChange={(e) => setEditing({ ...editing, status: e.target.value as ContentStatus })}>
              {COLUMNS.map((c) => <option key={c} value={c}>{STATUS_TR[c]}</option>)}
            </Select></Field>
            <Field label="Planlanan tarih"><TextInput type="date" disabled={!isManager} value={editing.planned_date ?? ''} onChange={(e) => setEditing({ ...editing, planned_date: e.target.value || null })} /></Field>
            <Field label="Platform"><TextInput disabled={!isManager} placeholder="Instagram, YouTube, SoundCloud…" value={editing.platform ?? ''} onChange={(e) => setEditing({ ...editing, platform: e.target.value })} /></Field>
            {isManager && (
              <Field label="Sorumlu"><Select value={editing.assignee_id ?? ''} onChange={(e) => setEditing({ ...editing, assignee_id: e.target.value || null })}>
                <option value="">—</option>{people.map((p) => <option key={p.id} value={p.id}>{p.full_name || p.email}</option>)}
              </Select></Field>
            )}
            <Field label="Paylaşım metni (caption)" className="md:col-span-2"><TextArea rows={4} value={editing.caption ?? ''} onChange={(e) => setEditing({ ...editing, caption: e.target.value })} /></Field>
            <Field label="Notlar" className="md:col-span-2"><TextArea rows={3} value={editing.notes ?? ''} onChange={(e) => setEditing({ ...editing, notes: e.target.value })} /></Field>
            <div className="flex flex-wrap gap-2 md:col-span-2">
              <Button type="submit" variant="primary" disabled={pending}>Kaydet</Button>
              <Button type="button" variant="ghost" onClick={() => setEditing(null)}>Vazgeç</Button>
              {editing.id && isManager && (
                <ConfirmButton className="ml-auto" title="İçerik silinsin mi?" message={`“${editing.title}” takvimden kalıcı olarak silinir.`}
                  onConfirm={async () => { const r = await deleteContent(editing.id!); if (r.ok) { setEditing(null); router.refresh(); } else setError(r.error ?? ''); }}>Sil</ConfirmButton>
              )}
            </div>
          </form>
        </Card>
      )}

      {items.length === 0 && !editing ? (
        <EmptyState title="Takvim boş" description={isManager ? 'İlk içerik fikrini ekleyin: bir video, fotoğraf çekimi veya yayın.' : 'Size atanmış içerik yok.'} />
      ) : view === 'board' ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {COLUMNS.map((c) => {
            const col = items.filter((i) => i.status === c);
            return (
              <section key={c} aria-label={STATUS_TR[c]} className="flex flex-col gap-3 rounded-xl border border-zinc-800 bg-zinc-900/40 p-3">
                <h2 className="flex items-center justify-between px-1 text-xs font-semibold uppercase tracking-wider text-zinc-400">
                  {STATUS_TR[c]} <span className="font-mono">{col.length}</span>
                </h2>
                {col.map(card)}
              </section>
            );
          })}
        </div>
      ) : (
        <div className="overflow-x-auto">
          <div className="grid min-w-[760px] grid-cols-7 gap-1 text-xs">
            {['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'].map((d) => <div key={d} className="px-2 py-1 text-zinc-500">{d}</div>)}
            {Array.from({ length: days.lead }).map((_, i) => <div key={`l${i}`} />)}
            {Array.from({ length: days.count }).map((_, i) => {
              const d = `${month}-${String(i + 1).padStart(2, '0')}`;
              const dayItems = items.filter((it) => it.planned_date === d);
              return (
                <div key={d} className="flex min-h-[96px] flex-col gap-1 rounded-lg border border-zinc-800 p-1.5">
                  <span className="font-mono text-[11px] text-zinc-500">{i + 1}</span>
                  {dayItems.map((it) => (
                    <button key={it.id} type="button" onClick={() => setEditing({ ...it })}
                      className={`truncate rounded px-1.5 py-1 text-left text-[11px] ${it.status === 'PUBLISHED' ? 'bg-emerald-950 text-emerald-200' : it.status === 'READY' ? 'bg-sky-950 text-sky-200' : 'bg-zinc-800 text-zinc-200'}`}>
                      {it.title}
                    </button>
                  ))}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
