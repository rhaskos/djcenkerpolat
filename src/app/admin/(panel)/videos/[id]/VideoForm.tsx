'use client';
import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import type { Video, VideoCategory } from '@/lib/types';
import { youtubeId } from '@/lib/platforms';
import { L10nInput } from '@/components/admin/L10nInput';
import { MediaPicker } from '@/components/admin/MediaPicker';
import { ConfirmButton } from '@/components/admin/ConfirmDialog';
import { Button, Card, Field, Notice, Select, TextInput, Toggle } from '@/components/admin/ui';
import { deleteVideo, saveVideo, type VideoInput } from '../actions';

const CATS: [VideoCategory, string][] = [['performance', 'DJ performansı'], ['studio', 'Stüdyo seansı'], ['promo', 'Tanıtım'], ['music_video', 'Klip'], ['short', 'Kısa video (dikey)']];

export function VideoForm({ video }: { video: Video | null }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [v, setV] = useState<VideoInput>({
    id: video?.id, title: video?.title ?? {}, description: video?.description ?? {}, category: video?.category ?? 'performance',
    youtube_url: video?.youtube_url ?? '', video_url: video?.video_url ?? null, thumbnail_url: video?.thumbnail_url ?? null,
    status: video?.status ?? 'draft', is_featured: video?.is_featured ?? false, sort: video?.sort ?? 0,
    published_at: video?.published_at ?? null,
  });
  const ytId = youtubeId(v.youtube_url);

  const submit = (status?: 'draft' | 'published') => start(async () => {
    const payload = { ...v, status: status ?? v.status };
    const r = await saveVideo(payload);
    setMsg({ ok: r.ok, text: r.ok ? 'Kaydedildi.' : r.error ?? 'Hata' });
    if (r.ok) { setV(payload); if (!v.id && r.id) router.replace(`/admin/videos/${r.id}`); router.refresh(); }
  });

  return (
    <form onSubmit={(e) => { e.preventDefault(); submit(); }} className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
      <div className="flex flex-col gap-6">
        <Card title="Video">
          <div className="flex flex-col gap-5">
            <L10nInput label="Başlık" value={v.title} onChange={(t) => setV({ ...v, title: t })} />
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Kategori"><Select value={v.category} onChange={(e) => setV({ ...v, category: e.target.value as VideoCategory })}>
                {CATS.map(([k, l]) => <option key={k} value={k}>{l}</option>)}
              </Select></Field>
              <Field label="Yayın tarihi"><TextInput type="date" value={v.published_at ?? ''} onChange={(e) => setV({ ...v, published_at: e.target.value || null })} /></Field>
            </div>
            <Field label="YouTube bağlantısı" hint="Önerilen yöntem: hızlı yüklenir, YouTube’da görüntülenme sayılır.">
              <TextInput type="url" value={v.youtube_url ?? ''} placeholder="https://www.youtube.com/watch?v=…" onChange={(e) => setV({ ...v, youtube_url: e.target.value })} />
            </Field>
            {ytId && (
              <div className="aspect-video overflow-hidden rounded-lg border border-zinc-700">
                <iframe src={`https://www.youtube-nocookie.com/embed/${ytId}`} title="Önizleme" className="h-full w-full" allowFullScreen />
              </div>
            )}
            <MediaPicker label="veya video dosyası yükleyin (MP4/WebM)" kind="video" focal={false} alt={false} category={v.category === 'short' ? 'short_video' : 'performance'}
              value={v.video_url ? { url: v.video_url } : null} onChange={(m) => setV({ ...v, video_url: m?.url ?? null })} aspect={v.category === 'short' ? '9/16' : '16/9'} />
            <L10nInput label="Açıklama" multiline rows={4} value={v.description} onChange={(d) => setV({ ...v, description: d })} />
          </div>
        </Card>
      </div>
      <div className="flex flex-col gap-6 lg:sticky lg:top-6 lg:self-start">
        <Card title="Kapak görseli">
          <MediaPicker label="Küçük resim" aspect={v.category === 'short' ? '9/16' : '16/9'} category="promo" focal={false} alt={false}
            value={v.thumbnail_url ? { url: v.thumbnail_url } : null} onChange={(m) => setV({ ...v, thumbnail_url: m?.url ?? null })}
            hint="Boş bırakılırsa YouTube küçük resmi kullanılır." />
        </Card>
        <Card title="Yayın">
          <div className="flex flex-col gap-4">
            <Toggle label="Öne çıkan (ana sayfada büyük gösterilir)" checked={v.is_featured} onChange={(c) => setV({ ...v, is_featured: c })} />
            <Field label="Sıra (küçük sayı önce)"><TextInput type="number" value={v.sort} onChange={(e) => setV({ ...v, sort: Number(e.target.value) })} /></Field>
            {msg && <Notice tone={msg.ok ? 'success' : 'danger'}>{msg.text}</Notice>}
            <div className="flex flex-wrap gap-2">
              <Button type="submit" disabled={pending}>Kaydet</Button>
              {v.status !== 'published'
                ? <Button type="button" variant="primary" disabled={pending} onClick={() => submit('published')}>Kaydet ve yayınla</Button>
                : <Button type="button" variant="ghost" disabled={pending} onClick={() => submit('draft')}>Yayından kaldır</Button>}
            </div>
            {v.id && (
              <ConfirmButton title="Video silinsin mi?" message="Video kaydı kalıcı olarak silinir. Yüklenen dosya medya kütüphanesinde kalır."
                onConfirm={async () => { const r = await deleteVideo(v.id!); if (r.ok) { router.push('/admin/videos'); router.refresh(); } else setMsg({ ok: false, text: r.error ?? '' }); }}>
                Videoyu sil
              </ConfirmButton>
            )}
          </div>
        </Card>
      </div>
    </form>
  );
}
