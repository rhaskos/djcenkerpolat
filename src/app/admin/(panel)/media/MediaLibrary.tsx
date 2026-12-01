'use client';
import { useMemo, useRef, useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import type { MediaAsset, MediaCategory } from '@/lib/types';
import { formatBytes } from '@/lib/format';
import { uploadMedia } from '@/components/admin/upload';
import { L10nInput } from '@/components/admin/L10nInput';
import { ConfirmButton } from '@/components/admin/ConfirmDialog';
import { Badge, Button, Card, EmptyState, Field, Notice, Select, TextInput } from '@/components/admin/ui';
import { deleteMedia, updateMedia } from './actions';

type Asset = MediaAsset & { in_use: boolean };

export const CATEGORY_TR: Record<MediaCategory, string> = {
  artist: 'Sanatçı fotoğrafı', performance: 'Performans videosu', short_video: 'Kısa video', cover: 'Kapak',
  promo: 'Tanıtım görseli', press: 'Basın fotoğrafı', event: 'Etkinlik afişi', brand: 'Marka / logo',
  background: 'Arka plan', general: 'Genel',
};

export function MediaLibrary({ assets }: { assets: Asset[] }) {
  const router = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);
  const [queue, setQueue] = useState<{ file: File; url: string }[]>([]);
  const [uploadCat, setUploadCat] = useState<MediaCategory>('artist');
  const [progress, setProgress] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<{ cat: string; kind: string; unused: boolean; q: string }>({ cat: '', kind: '', unused: false, q: '' });
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [, start] = useTransition();

  const list = useMemo(() => assets.filter((a) =>
    (!filter.cat || a.category === filter.cat) && (!filter.kind || a.kind === filter.kind) && (!filter.unused || !a.in_use) &&
    (!filter.q || (a.title ?? '').toLowerCase().includes(filter.q.toLowerCase()))), [assets, filter]);
  const selected = assets.find((a) => a.id === selectedId) ?? null;

  const addFiles = (files: FileList | null) => {
    if (!files) return;
    setError(null);
    setQueue((q) => [...q, ...Array.from(files).slice(0, 30).map((file) => ({ file, url: URL.createObjectURL(file) }))]);
  };

  const uploadAll = async () => {
    setError(null);
    for (let i = 0; i < queue.length; i++) {
      setProgress(`${i + 1} / ${queue.length} yükleniyor…`);
      try {
        await uploadMedia(queue[i].file, uploadCat);
      } catch (e) {
        setError(`${queue[i].file.name}: ${e instanceof Error ? e.message : 'hata'}`);
        break;
      }
    }
    queue.forEach((q) => URL.revokeObjectURL(q.url));
    setQueue([]);
    setProgress(null);
    router.refresh();
  };

  return (
    <div className="flex flex-col gap-6">
      <Card title="Yükle" description="Sürükleyip bırakın veya seçin. JPG/PNG/WebP otomatik optimize edilir; SVG, GIF ve videolar olduğu gibi saklanır (video en fazla 200 MB).">
        <div onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); addFiles(e.dataTransfer.files); }}
          className="flex flex-col items-center gap-3 rounded-lg border border-dashed border-zinc-700 px-4 py-8 text-center">
          <p className="text-sm text-zinc-300">Dosyaları buraya bırakın</p>
          <Button type="button" onClick={() => fileRef.current?.click()}>Dosya seç</Button>
          <input ref={fileRef} type="file" multiple hidden accept="image/*,video/mp4,video/webm,application/pdf" onChange={(e) => { addFiles(e.target.files); e.target.value = ''; }} />
        </div>
        {queue.length > 0 && (
          <div className="mt-5 flex flex-col gap-4">
            <p className="text-xs text-zinc-400">Önizleme — yüklemeden önce kontrol edin:</p>
            <ul className="grid grid-cols-3 gap-3 sm:grid-cols-5 lg:grid-cols-8">
              {queue.map((q, i) => (
                <li key={q.url} className="relative">
                  <span className="block aspect-square overflow-hidden rounded-md border border-zinc-700 bg-zinc-950">
                    {q.file.type.startsWith('video/')
                      ? <video src={q.url} muted className="h-full w-full object-cover" />
                      : /* eslint-disable-next-line @next/next/no-img-element */ <img src={q.url} alt="" className="h-full w-full object-cover" />}
                  </span>
                  <button type="button" aria-label={`${q.file.name} kaldır`} onClick={() => { URL.revokeObjectURL(q.url); setQueue(queue.filter((_, j) => j !== i)); }}
                    className="absolute -right-1.5 -top-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-zinc-800 text-xs hover:bg-red-900">×</button>
                </li>
              ))}
            </ul>
            <div className="flex flex-wrap items-end gap-3">
              <Field label="Kategori"><Select value={uploadCat} onChange={(e) => setUploadCat(e.target.value as MediaCategory)}>
                {Object.entries(CATEGORY_TR).map(([k, l]) => <option key={k} value={k}>{l}</option>)}
              </Select></Field>
              <Button type="button" variant="primary" onClick={uploadAll} disabled={!!progress}>{progress ?? `${queue.length} dosyayı yükle`}</Button>
              <Button type="button" variant="ghost" onClick={() => { queue.forEach((q) => URL.revokeObjectURL(q.url)); setQueue([]); }} disabled={!!progress}>Vazgeç</Button>
            </div>
          </div>
        )}
        {error && <div className="mt-4"><Notice tone="danger">{error}</Notice></div>}
      </Card>

      <div className="flex flex-wrap items-end gap-3">
        <Field label="Ara"><TextInput value={filter.q} onChange={(e) => setFilter({ ...filter, q: e.target.value })} placeholder="Dosya adı" /></Field>
        <Field label="Kategori"><Select value={filter.cat} onChange={(e) => setFilter({ ...filter, cat: e.target.value })}>
          <option value="">Tümü</option>{Object.entries(CATEGORY_TR).map(([k, l]) => <option key={k} value={k}>{l}</option>)}
        </Select></Field>
        <Field label="Tür"><Select value={filter.kind} onChange={(e) => setFilter({ ...filter, kind: e.target.value })}>
          <option value="">Tümü</option><option value="image">Görsel</option><option value="video">Video</option><option value="document">Belge</option>
        </Select></Field>
        <label className="flex items-center gap-2 pb-2.5 text-sm text-zinc-300">
          <input type="checkbox" checked={filter.unused} onChange={(e) => setFilter({ ...filter, unused: e.target.checked })} className="accent-[#A9805B]" />
          Yalnızca kullanılmayanlar
        </label>
        <span className="ml-auto pb-2.5 text-xs text-zinc-500">{list.length} dosya</span>
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        {list.length === 0 ? (
          <EmptyState title="Kütüphane boş" description="Sanatçı fotoğrafları, performans videoları ve kapak görsellerini yükleyerek başlayın." />
        ) : (
          <ul className="grid grid-cols-2 content-start gap-3 sm:grid-cols-3 md:grid-cols-4">
            {list.map((a) => (
              <li key={a.id}>
                <button type="button" onClick={() => setSelectedId(a.id)} aria-pressed={selectedId === a.id}
                  className={`group flex w-full flex-col gap-1.5 text-left`}>
                  <span className={`relative block aspect-square w-full overflow-hidden rounded-lg border bg-zinc-950 ${selectedId === a.id ? 'border-[#A9805B] ring-1 ring-[#A9805B]' : 'border-zinc-800 group-hover:border-zinc-600'}`}>
                    {a.kind === 'video' ? <video src={a.public_url} muted preload="metadata" className="h-full w-full object-cover" />
                      : a.kind === 'document' ? <span className="flex h-full items-center justify-center text-xs text-zinc-400">PDF</span>
                      : /* eslint-disable-next-line @next/next/no-img-element */ <img src={a.public_url} alt="" loading="lazy" className="h-full w-full object-cover" style={{ objectPosition: `${a.focal_x}% ${a.focal_y}%` }} />}
                    {!a.in_use && <span className="absolute left-1.5 top-1.5"><Badge>Kullanılmıyor</Badge></span>}
                  </span>
                  <span className="truncate text-[11px] text-zinc-400">{a.title || a.path.split('/').pop()}</span>
                </button>
              </li>
            ))}
          </ul>
        )}

        <div className="lg:sticky lg:top-6 lg:self-start">
          {selected ? (
            <AssetPanel key={selected.id} asset={selected} onDone={() => router.refresh()} onDeleted={() => { setSelectedId(null); start(() => router.refresh()); }} />
          ) : (
            <Card><p className="text-sm text-zinc-400">Düzenlemek için bir dosya seçin.</p></Card>
          )}
        </div>
      </div>
    </div>
  );
}

function AssetPanel({ asset, onDone, onDeleted }: { asset: Asset; onDone: () => void; onDeleted: () => void }) {
  const [title, setTitle] = useState(asset.title ?? '');
  const [alt, setAlt] = useState(asset.alt ?? {});
  const [category, setCategory] = useState(asset.category);
  const [focal, setFocal] = useState({ x: Number(asset.focal_x), y: Number(asset.focal_y) });
  const [msg, setMsg] = useState<{ tone: 'success' | 'danger'; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  const save = async () => {
    setBusy(true);
    const r = await updateMedia(asset.id, { title, alt, category, focal_x: focal.x, focal_y: focal.y });
    setMsg(r.ok ? { tone: 'success', text: 'Kaydedildi.' } : { tone: 'danger', text: r.error ?? 'Hata' });
    setBusy(false);
    if (r.ok) onDone();
  };

  return (
    <Card title="Dosya ayrıntıları">
      <div className="flex flex-col gap-4">
        <div className="relative aspect-square w-full overflow-hidden rounded-lg border border-zinc-700 bg-zinc-950"
          onClick={(e) => {
            if (asset.kind !== 'image') return;
            const r = e.currentTarget.getBoundingClientRect();
            setFocal({ x: Math.round(((e.clientX - r.left) / r.width) * 100), y: Math.round(((e.clientY - r.top) / r.height) * 100) });
          }}>
          {asset.kind === 'video' ? <video src={asset.public_url} controls className="h-full w-full object-contain" />
            : /* eslint-disable-next-line @next/next/no-img-element */ <img src={asset.public_url} alt="" className="h-full w-full object-contain" />}
          {asset.kind === 'image' && <span className="pointer-events-none absolute h-5 w-5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white shadow-[0_0_0_2px_rgba(0,0,0,.6)]" style={{ left: `${focal.x}%`, top: `${focal.y}%` }} />}
        </div>
        {asset.kind === 'image' && <p className="text-[11px] text-zinc-500">Kırpma odak noktası: görsele tıklayın (%{focal.x}, %{focal.y}).</p>}
        <dl className="grid grid-cols-2 gap-2 text-xs text-zinc-400">
          <dt>Boyut</dt><dd className="text-right font-mono">{formatBytes(asset.size_bytes)}</dd>
          {asset.width && <><dt>Çözünürlük</dt><dd className="text-right font-mono">{asset.width}×{asset.height}</dd></>}
          <dt>Tür</dt><dd className="text-right font-mono">{asset.mime}</dd>
          <dt>Durum</dt><dd className="text-right">{asset.in_use ? <Badge tone="success">Sitede kullanılıyor</Badge> : <Badge>Kullanılmıyor</Badge>}</dd>
        </dl>
        <Field label="Başlık"><TextInput value={title} onChange={(e) => setTitle(e.target.value)} /></Field>
        <Field label="Kategori"><Select value={category} onChange={(e) => setCategory(e.target.value as MediaCategory)}>
          {Object.entries(CATEGORY_TR).map(([k, l]) => <option key={k} value={k}>{l}</option>)}
        </Select></Field>
        {asset.kind === 'image' && <L10nInput label="Alternatif metin" value={alt} onChange={setAlt} />}
        <div className="flex flex-wrap gap-2">
          <Button type="button" variant="primary" onClick={save} disabled={busy}>Kaydet</Button>
          <Button type="button" variant="ghost" onClick={() => navigator.clipboard?.writeText(asset.public_url)}>Bağlantıyı kopyala</Button>
          <ConfirmButton title="Dosya kalıcı olarak silinsin mi?" className="ml-auto"
            message={asset.in_use
              ? <>Bu dosya <strong>sitede kullanılıyor</strong>. Silerseniz kullanıldığı yerde görünmez olur. Yine de silmek istiyor musunuz?</>
              : <>“{asset.title}” depolamadan kalıcı olarak silinecek. Bu işlem geri alınamaz.</>}
            onConfirm={async () => {
              const r = await deleteMedia(asset.id, asset.in_use);
              if (r.ok) onDeleted(); else setMsg({ tone: 'danger', text: r.error ?? 'Silinemedi.' });
            }}>
            Sil
          </ConfirmButton>
        </div>
        {msg && <Notice tone={msg.tone}>{msg.text}</Notice>}
      </div>
    </Card>
  );
}
