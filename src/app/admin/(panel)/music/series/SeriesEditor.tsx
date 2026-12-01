'use client';
import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import type { Genre } from '@/lib/types';
import { L10nInput } from '@/components/admin/L10nInput';
import { MediaPicker } from '@/components/admin/MediaPicker';
import { Button, Card, Field, Notice, TextInput, Toggle } from '@/components/admin/ui';
import { saveGenres, type GenreInput } from '../actions';

export function SeriesEditor({ genres }: { genres: Genre[] }) {
  const router = useRouter();
  const [list, setList] = useState<GenreInput[]>(genres.map((g) => ({
    id: g.id, name: g.name, tagline: g.tagline, description: g.description, genre_label: g.genre_label,
    cover_url: g.cover_url, visible: g.visible, sort: g.sort,
  })));
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [pending, start] = useTransition();
  const set = (i: number, patch: Partial<GenreInput>) => setList(list.map((g, j) => (j === i ? { ...g, ...patch } : g)));

  return (
    <div className="flex flex-col gap-6">
      {list.map((g, i) => (
        <Card key={g.id} title={g.name.en || `Seri ${i + 1}`}>
          <div className="grid gap-6 md:grid-cols-[minmax(0,1fr)_260px]">
            <div className="flex flex-col gap-4">
              <L10nInput label="Seri adı" value={g.name} onChange={(x) => set(i, { name: x })} />
              <L10nInput label="Kısa açıklama" value={g.tagline} onChange={(x) => set(i, { tagline: x })} />
              <L10nInput label="Tür etiketi" value={g.genre_label} onChange={(x) => set(i, { genre_label: x })} hint="Örn. Deep House" />
              <L10nInput label="Uzun açıklama (seri sayfası)" multiline rows={3} value={g.description} onChange={(x) => set(i, { description: x })} />
              <div className="flex flex-wrap items-end gap-6">
                <Field label="Sıra"><TextInput type="number" value={g.sort} onChange={(e) => set(i, { sort: Number(e.target.value) })} className="w-24" /></Field>
                <Toggle label="Sitede göster" checked={g.visible} onChange={(c) => set(i, { visible: c })} />
              </div>
            </div>
            <MediaPicker label="Kapak (4:5)" aspect="4/5" category="cover" focal={false} alt={false}
              value={g.cover_url ? { url: g.cover_url } : null} onChange={(m) => set(i, { cover_url: m?.url ?? null })}
              hint="Boşsa seriye özel soyut görsel kullanılır." />
          </div>
        </Card>
      ))}
      {msg && <Notice tone={msg.ok ? 'success' : 'danger'}>{msg.text}</Notice>}
      <div>
        <Button type="button" variant="primary" disabled={pending}
          onClick={() => start(async () => { const r = await saveGenres(list); setMsg({ ok: r.ok, text: r.ok ? 'Seriler kaydedildi ve yayınlandı.' : r.error ?? 'Hata' }); router.refresh(); })}>
          {pending ? 'Kaydediliyor…' : 'Kaydet'}
        </Button>
      </div>
    </div>
  );
}
