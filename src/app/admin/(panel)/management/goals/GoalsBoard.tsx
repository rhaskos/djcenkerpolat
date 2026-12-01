'use client';
import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import type { Goal } from '@/lib/types';
import { ConfirmButton } from '@/components/admin/ConfirmDialog';
import { Badge, Button, Card, EmptyState, Field, Notice, Select, TextArea, TextInput } from '@/components/admin/ui';
import { deleteGoal, saveGoal } from '../actions';

const CATS: Record<string, string> = { career: 'Kariyer', audience: 'Dinleyici kitlesi', releases: 'Yayınlar', performance: 'Performans', brand: 'Marka', other: 'Diğer' };
type Draft = Partial<Goal> & { title: string };

export function GoalsBoard({ goals, isManager }: { goals: Goal[]; isManager: boolean }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [editing, setEditing] = useState<Draft | null>(null);
  const [error, setError] = useState<string | null>(null);

  const persist = (g: Draft, close = true) => start(async () => {
    const r = await saveGoal(g);
    if (!r.ok) { setError(r.error ?? ''); return; }
    setError(null); if (close) setEditing(null); router.refresh();
  });
  const fromMilestones = (m: Goal['milestones']) => (m.length ? Math.round((m.filter((x) => x.done).length / m.length) * 100) : undefined);

  const active = goals.filter((g) => !g.completed_at);
  const done = goals.filter((g) => g.completed_at);

  return (
    <div className="flex flex-col gap-6">
      {isManager && <div><Button type="button" variant="primary" onClick={() => setEditing({ title: '', category: 'career', progress: 0, milestones: [] })}>+ Hedef ekle</Button></div>}
      {error && <Notice tone="danger">{error}</Notice>}

      {editing && (
        <Card title={editing.id ? 'Hedefi düzenle' : 'Yeni hedef'}>
          <form className="flex flex-col gap-4" onSubmit={(e) => { e.preventDefault(); persist(editing); }}>
            <div className="grid gap-4 sm:grid-cols-3">
              <Field label="Hedef" className="sm:col-span-3"><TextInput required value={editing.title} onChange={(e) => setEditing({ ...editing, title: e.target.value })} /></Field>
              <Field label="Kategori"><Select value={editing.category} onChange={(e) => setEditing({ ...editing, category: e.target.value })}>
                {Object.entries(CATS).map(([k, l]) => <option key={k} value={k}>{l}</option>)}
              </Select></Field>
              <Field label="Hedef tarihi"><TextInput type="date" value={editing.target_date ?? ''} onChange={(e) => setEditing({ ...editing, target_date: e.target.value || null })} /></Field>
              <Field label={`İlerleme: %${editing.progress ?? 0}`}>
                <input type="range" min={0} max={100} step={5} value={editing.progress ?? 0} className="accent-[#A9805B]" onChange={(e) => setEditing({ ...editing, progress: Number(e.target.value) })} />
              </Field>
            </div>
            <Field label="Açıklama"><TextArea rows={3} value={editing.description ?? ''} onChange={(e) => setEditing({ ...editing, description: e.target.value })} /></Field>
            <fieldset className="flex flex-col gap-2">
              <legend className="mb-1 text-xs font-medium text-zinc-300">Kilometre taşları</legend>
              {(editing.milestones ?? []).map((m, i) => (
                <div key={i} className="flex items-center gap-2">
                  <input type="checkbox" checked={m.done} aria-label="Tamamlandı" className="h-4 w-4 accent-[#A9805B]"
                    onChange={(e) => { const ms = (editing.milestones ?? []).map((x, j) => (j === i ? { ...x, done: e.target.checked } : x)); setEditing({ ...editing, milestones: ms, progress: fromMilestones(ms) ?? editing.progress }); }} />
                  <TextInput value={m.title} onChange={(e) => setEditing({ ...editing, milestones: (editing.milestones ?? []).map((x, j) => (j === i ? { ...x, title: e.target.value } : x)) })} />
                  <Button type="button" variant="ghost" onClick={() => setEditing({ ...editing, milestones: (editing.milestones ?? []).filter((_, j) => j !== i) })}>×</Button>
                </div>
              ))}
              <div><Button type="button" variant="ghost" onClick={() => setEditing({ ...editing, milestones: [...(editing.milestones ?? []), { title: '', done: false }] })}>+ Kilometre taşı</Button></div>
            </fieldset>
            <div className="flex flex-wrap gap-2">
              <Button type="submit" variant="primary" disabled={pending}>Kaydet</Button>
              <Button type="button" variant="ghost" onClick={() => setEditing(null)}>Vazgeç</Button>
              {editing.id && (
                <ConfirmButton className="ml-auto" title="Hedef silinsin mi?" message={`“${editing.title}” kalıcı olarak silinir.`}
                  onConfirm={async () => { const r = await deleteGoal(editing.id!); if (r.ok) { setEditing(null); router.refresh(); } else setError(r.error ?? ''); }}>Sil</ConfirmButton>
              )}
            </div>
          </form>
        </Card>
      )}

      {goals.length === 0 && !editing && <EmptyState title="Henüz hedef yok" description="Örneğin: “İlk Afro Journey mixini yayınla” veya “Aylık 4 kısa video paylaş”." />}

      <div className="grid gap-4 md:grid-cols-2">
        {active.map((g) => (
          <Card key={g.id} title={g.title} description={g.description ?? undefined}
            actions={isManager ? <Button type="button" variant="ghost" onClick={() => setEditing({ ...g })}>Düzenle</Button> : undefined}>
            <div className="flex flex-col gap-3">
              <div className="flex flex-wrap gap-1"><Badge>{CATS[g.category] ?? g.category}</Badge>{g.target_date && <Badge tone="info">Hedef: {new Date(`${g.target_date}T12:00:00Z`).toLocaleDateString('tr-TR')}</Badge>}</div>
              <div className="flex items-center gap-3">
                <span className="h-2 flex-1 overflow-hidden rounded bg-zinc-800"><span className="block h-full bg-[#A9805B]" style={{ width: `${g.progress}%` }} /></span>
                <span className="font-mono text-xs">%{g.progress}</span>
              </div>
              {g.milestones.length > 0 && (
                <ul className="flex flex-col gap-1 text-sm">
                  {g.milestones.map((m, i) => <li key={i} className={m.done ? 'text-zinc-500 line-through' : ''}>{m.done ? '✓' : '○'} {m.title}</li>)}
                </ul>
              )}
              {isManager && <div><Button type="button" disabled={pending} onClick={() => persist({ ...g, progress: 100 }, false)}>Tamamlandı olarak işaretle</Button></div>}
            </div>
          </Card>
        ))}
      </div>

      {done.length > 0 && (
        <Card title={`Tamamlanan hedefler (${done.length})`}>
          <ul className="divide-y divide-zinc-800">
            {done.map((g) => (
              <li key={g.id} className="flex items-center justify-between gap-3 py-2.5 text-sm">
                <span>✓ {g.title}</span>
                <span className="flex items-center gap-2">
                  <span className="font-mono text-xs text-zinc-500">{g.completed_at && new Date(g.completed_at).toLocaleDateString('tr-TR')}</span>
                  {isManager && <Button type="button" variant="ghost" onClick={() => setEditing({ ...g })}>Düzenle</Button>}
                </span>
              </li>
            ))}
          </ul>
        </Card>
      )}
    </div>
  );
}
