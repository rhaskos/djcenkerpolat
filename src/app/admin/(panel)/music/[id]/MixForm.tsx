'use client';
import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import type { Genre, Mix, PlatformKey } from '@/lib/types';
import { formatDuration, parseDuration, slugify } from '@/lib/format';
import { PLATFORMS, PLATFORM_ORDER, embedUrl, isValidPlatformUrl } from '@/lib/platforms';
import { L10nInput } from '@/components/admin/L10nInput';
import { MediaPicker } from '@/components/admin/MediaPicker';
import { ConfirmButton } from '@/components/admin/ConfirmDialog';
import { Badge, Button, Card, Field, Notice, Select, TextInput, Toggle } from '@/components/admin/ui';
import { deleteMix, saveMix, type MixInput } from '../actions';

const PLACEHOLDER: Record<PlatformKey, string> = {
  spotify: 'https://open.spotify.com/…', soundcloud: 'https://soundcloud.com/…', youtube: 'https://www.youtube.com/watch?v=…',
  apple_music: 'https://music.apple.com/…', mixcloud: 'https://www.mixcloud.com/…', beatport: 'https://www.beatport.com/…',
};

export function MixForm({ mix, genres, canPublish, isManager }: {
  mix: (Mix & { artwork_media_id: string | null }) | null; genres: Genre[]; canPublish: boolean; isManager: boolean;
}) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [v, setV] = useState<MixInput>(() => ({
    id: mix?.id,
    slug: mix?.slug ?? '',
    title: mix?.title ?? { en: '', tr: '' },
    description: mix?.description ?? { en: '', tr: '' },
    genre_id: mix?.genre_id ?? genres[0]?.id ?? null,
    artwork_url: mix?.artwork_url ?? null,
    artwork_media_id: mix?.artwork_media_id ?? null,
    artwork_alt: mix?.artwork_alt ?? {},
    duration_seconds: mix?.duration_seconds ?? null,
    release_date: mix?.release_date ?? null,
    is_featured: mix?.is_featured ?? false,
    status: mix?.status ?? 'draft',
    links: mix?.links ?? {},
  }));
  const [duration, setDuration] = useState(formatDuration(mix?.duration_seconds));
  const [slugTouched, setSlugTouched] = useState(Boolean(mix?.slug));
  const [result, setResult] = useState<{ ok: boolean; error?: string; fields?: Record<string, string> } | null>(null);
  const f = result?.fields ?? {};

  const submit = (statusOverride?: 'draft' | 'published') => start(async () => {
    const seconds = duration ? parseDuration(duration) : null;
    if (duration && seconds === null) { setResult({ ok: false, fields: { duration: 'Biçim: 62:14 veya 1:02:14' }, error: 'Süre biçimi hatalı.' }); return; }
    const payload = { ...v, duration_seconds: seconds, status: statusOverride ?? v.status };
    const r = await saveMix(payload);
    setResult(r);
    if (r.ok) {
      setV(payload);
      if (!v.id && r.id) router.replace(`/admin/music/${r.id}`);
      router.refresh();
    }
  });

  return (
    <form onSubmit={(e) => { e.preventDefault(); submit(); }} className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
      <div className="flex flex-col gap-6">
        <Card title="Bilgiler">
          <div className="flex flex-col gap-5">
            <L10nInput label="Başlık" value={v.title}
              onChange={(t) => setV({ ...v, title: t, slug: slugTouched ? v.slug : slugify(t.en || t.tr || '') })} />
            {f.title && <p className="-mt-3 text-xs text-red-400">{f.title}</p>}
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Sayfa adresi (slug)" hint={`/music/${v.slug || '…'}`} error={f.slug}>
                <TextInput value={v.slug} onChange={(e) => { setSlugTouched(true); setV({ ...v, slug: e.target.value }); }} className="font-mono" />
              </Field>
              <Field label="Seri / tür">
                <Select value={v.genre_id ?? ''} onChange={(e) => setV({ ...v, genre_id: e.target.value || null })}>
                  {genres.map((g) => <option key={g.id} value={g.id}>{g.name.en} — {g.genre_label.en}</option>)}
                  <option value="">Seri yok</option>
                </Select>
              </Field>
              <Field label="Süre" hint="Örn. 62:14 veya 1:02:14" error={f.duration}>
                <TextInput value={duration} onChange={(e) => setDuration(e.target.value)} placeholder="62:14" className="font-mono" />
              </Field>
              <Field label="Yayın tarihi" hint="İleri bir tarih seçilirse o güne kadar sitede görünmez." error={f.release_date}>
                <TextInput type="date" value={v.release_date ?? ''} onChange={(e) => setV({ ...v, release_date: e.target.value || null })} />
              </Field>
            </div>
            <L10nInput label="Açıklama" multiline rows={6} value={v.description} onChange={(d) => setV({ ...v, description: d })} />
          </div>
        </Card>

        <Card title="Platform bağlantıları" description="Yalnızca doğru alan adına sahip geçerli bağlantılar kabul edilir. Boş bırakılan platform sitede “henüz yok” olarak soluk gösterilir; asla yayınlanmış gibi görünmez.">
          <div className="flex flex-col gap-4">
            {PLATFORM_ORDER.map((p) => {
              const val = v.links[p] ?? '';
              const valid = val ? isValidPlatformUrl(p, val) : null;
              return (
                <Field key={p} label={PLATFORMS[p].label} error={f[`link_${p}`] ?? (valid === false ? 'Bu bağlantı bu platforma ait görünmüyor.' : undefined)}
                  hint={valid ? (embedUrl(p, val) ? 'Geçerli · sitede resmi oynatıcı ile gösterilir' : 'Geçerli · bağlantı olarak gösterilir') : undefined}>
                  <TextInput type="url" value={val} placeholder={PLACEHOLDER[p]} onChange={(e) => setV({ ...v, links: { ...v.links, [p]: e.target.value } })} />
                </Field>
              );
            })}
          </div>
        </Card>
      </div>

      <div className="flex flex-col gap-6 lg:sticky lg:top-6 lg:self-start">
        <Card title="Kapak">
          <MediaPicker label="Kapak görseli (kare, en az 1400×1400)" aspect="1/1" category="cover"
            value={v.artwork_url ? { url: v.artwork_url, id: v.artwork_media_id, alt: v.artwork_alt } : null}
            onChange={(m) => setV({ ...v, artwork_url: m?.url ?? null, artwork_media_id: m?.id ?? null, artwork_alt: m?.alt ?? {} })}
            focal={false} hint="Kapak yoksa seriye uygun soyut bir görsel gösterilir." />
        </Card>
        <Card title="Yayın">
          <div className="flex flex-col gap-4">
            <div className="flex items-center gap-2 text-sm">Durum: <Badge tone={v.status === 'published' ? 'success' : 'neutral'}>{v.status === 'published' ? 'Yayında' : 'Taslak'}</Badge></div>
            <Toggle label="Öne çıkan" description="Ana sayfadaki oynatıcıda gösterilebilir" checked={v.is_featured} disabled={!canPublish} onChange={(c) => setV({ ...v, is_featured: c })} />
            {!canPublish && <Notice tone="info">Kaydettiğiniz mix taslak olarak kalır. Yayınlama için yöneticinin onayı gerekir.</Notice>}
            {result?.error && <Notice tone="danger">{result.error}</Notice>}
            {result?.ok && <Notice tone="success">Kaydedildi.</Notice>}
            <div className="flex flex-wrap gap-2">
              <Button type="submit" disabled={pending}>{pending ? 'Kaydediliyor…' : 'Kaydet'}</Button>
              {canPublish && v.status !== 'published' && <Button type="button" variant="primary" disabled={pending} onClick={() => submit('published')}>Kaydet ve yayınla</Button>}
              {canPublish && v.status === 'published' && <Button type="button" variant="ghost" disabled={pending} onClick={() => submit('draft')}>Yayından kaldır</Button>}
            </div>
            {v.id && v.status === 'published' && <a href={`/en/music/${v.slug}`} target="_blank" rel="noopener" className="text-xs text-zinc-400 hover:text-zinc-100">Sitede görüntüle ↗</a>}
            {v.id && (isManager || v.status === 'draft') && (
              <ConfirmButton title="Mix silinsin mi?" message="Mix ve tüm bilgileri kalıcı olarak silinir. Kapak görseli medya kütüphanesinde kalır."
                onConfirm={async () => { const r = await deleteMix(v.id!); if (r.ok) { router.push('/admin/music'); router.refresh(); } else setResult(r); }}>
                Mixi sil
              </ConfirmButton>
            )}
          </div>
        </Card>
      </div>
    </form>
  );
}
