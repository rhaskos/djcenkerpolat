'use client';
import { useEffect, useRef, useState, type MouseEvent } from 'react';
import { createClient } from '@/lib/supabase/client';
import type { MediaAsset, MediaCategory, MediaRef } from '@/lib/types';
import { formatBytes } from '@/lib/format';
import { uploadMedia } from './upload';
import { Button } from './ui';
import { L10nInput } from './L10nInput';

type Kind = 'image' | 'video';

interface Props {
  label: string;
  value: MediaRef | null | undefined;
  onChange: (v: MediaRef | null) => void;
  category: MediaCategory;
  kind?: Kind;
  /** preview aspect ratio, e.g. '16/9' */
  aspect?: string;
  focal?: boolean;
  alt?: boolean;
  hint?: string;
  /** light background for previewing dark logos */
  checker?: boolean;
}

/**
 * Pick an image/video from the library or upload a new one.
 * New files are previewed first and only uploaded after "Yükle ve kullan".
 */
export function MediaPicker({ label, value, onChange, category, kind = 'image', aspect = '16/9', focal = true, alt = true, hint, checker }: Props) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [pending, setPending] = useState<{ file: File; url: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [libraryOpen, setLibraryOpen] = useState(false);

  useEffect(() => () => { if (pending) URL.revokeObjectURL(pending.url); }, [pending]);

  const choose = (f: File | undefined) => {
    setError(null);
    if (!f) return;
    const ok = kind === 'video' ? f.type.startsWith('video/') : f.type.startsWith('image/');
    if (!ok) { setError(kind === 'video' ? 'Lütfen bir video dosyası seçin (MP4/WebM).' : 'Lütfen bir görsel seçin (JPG, PNG, WebP, SVG).'); return; }
    setPending({ file: f, url: URL.createObjectURL(f) });
  };

  const confirmUpload = async () => {
    if (!pending) return;
    setBusy(true);
    setError(null);
    try {
      const asset = await uploadMedia(pending.file, category);
      onChange({ id: asset.id, url: asset.public_url, width: asset.width, height: asset.height, alt: value?.alt ?? {}, fx: 50, fy: 50 });
      setPending(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Yükleme başarısız.');
    } finally {
      setBusy(false);
    }
  };

  const setFocal = (e: MouseEvent<HTMLDivElement>) => {
    if (!focal || !value || kind !== 'image') return;
    const r = e.currentTarget.getBoundingClientRect();
    const fx = Math.round(((e.clientX - r.left) / r.width) * 100);
    const fy = Math.round(((e.clientY - r.top) / r.height) * 100);
    onChange({ ...value, fx, fy });
  };

  const shownUrl = pending?.url ?? value?.url;
  const bg = checker ? 'bg-[repeating-conic-gradient(#3f3f46_0%_25%,#27272a_0%_50%)] bg-[length:16px_16px]' : 'bg-zinc-950';

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-baseline justify-between gap-2">
        <span className="text-xs font-medium text-zinc-300">{label}</span>
        {value && !pending && focal && kind === 'image' && <span className="text-[11px] text-zinc-500">Odak noktası için görsele tıklayın</span>}
      </div>

      <div className={`relative w-full overflow-hidden rounded-lg border border-zinc-700 ${bg} ${pending ? 'ring-2 ring-[#A9805B]' : ''}`}
        style={{ aspectRatio: aspect }} onClick={pending ? undefined : setFocal}
        role={focal && value && !pending ? 'button' : undefined} aria-label={focal && value && !pending ? 'Odak noktasını ayarla' : undefined}>
        {shownUrl ? (
          kind === 'video' ? (
            <video src={shownUrl} className="h-full w-full object-cover" muted loop autoPlay playsInline />
          ) : (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={shownUrl} alt="" className={`h-full w-full ${checker ? 'object-contain p-4' : 'object-cover'}`}
              style={{ objectPosition: pending ? '50% 50%' : `${value?.fx ?? 50}% ${value?.fy ?? 50}%` }} />
          )
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-1 text-center text-xs text-zinc-500">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="2" /><circle cx="9" cy="10" r="2" /><path d="m21 16-5-5-9 9" /></svg>
            Henüz {kind === 'video' ? 'video' : 'görsel'} yok
          </div>
        )}
        {value && !pending && focal && kind === 'image' && (
          <span className="pointer-events-none absolute h-5 w-5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white shadow-[0_0_0_2px_rgba(0,0,0,.6)]"
            style={{ left: `${value.fx ?? 50}%`, top: `${value.fy ?? 50}%` }} />
        )}
        {pending && (
          <span className="absolute left-2 top-2 rounded bg-[#A9805B] px-2 py-0.5 text-[11px] font-semibold text-zinc-950">Önizleme — henüz kaydedilmedi</span>
        )}
      </div>

      {pending ? (
        <div className="flex flex-wrap items-center gap-2">
          <span className="mr-auto truncate text-xs text-zinc-400">{pending.file.name} · {formatBytes(pending.file.size)}</span>
          <Button type="button" variant="ghost" onClick={() => setPending(null)} disabled={busy}>Vazgeç</Button>
          <Button type="button" variant="primary" onClick={confirmUpload} disabled={busy}>{busy ? 'Yükleniyor…' : 'Yükle ve kullan'}</Button>
        </div>
      ) : (
        <div className="flex flex-wrap gap-2">
          <Button type="button" onClick={() => fileRef.current?.click()}>{value ? 'Değiştir' : 'Dosya yükle'}</Button>
          <Button type="button" variant="ghost" onClick={() => setLibraryOpen(true)}>Kütüphaneden seç</Button>
          {value && <Button type="button" variant="ghost" onClick={() => onChange(null)}>Kaldır</Button>}
        </div>
      )}
      <input ref={fileRef} type="file" hidden accept={kind === 'video' ? 'video/mp4,video/webm' : 'image/jpeg,image/png,image/webp,image/avif,image/svg+xml,image/gif,image/x-icon'}
        onChange={(e) => { choose(e.target.files?.[0]); e.target.value = ''; }} />
      {error && <p className="text-xs text-red-400" role="alert">{error}</p>}
      {hint && <p className="text-[11px] text-zinc-500">{hint}</p>}
      {alt && value && kind === 'image' && (
        <L10nInput label="Alternatif metin (erişilebilirlik ve SEO)" value={value.alt} onChange={(a) => onChange({ ...value, alt: a })}
          placeholder="Görselde ne var?" />
      )}

      {libraryOpen && (
        <LibraryDialog kind={kind} onClose={() => setLibraryOpen(false)}
          onPick={(a) => { onChange({ id: a.id, url: a.public_url, width: a.width, height: a.height, alt: a.alt ?? {}, fx: Number(a.focal_x), fy: Number(a.focal_y) }); setLibraryOpen(false); }} />
      )}
    </div>
  );
}

function LibraryDialog({ kind, onClose, onPick }: { kind: Kind; onClose: () => void; onPick: (a: MediaAsset) => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [items, setItems] = useState<MediaAsset[] | null>(null);
  const [q, setQ] = useState('');

  useEffect(() => {
    ref.current?.showModal();
    createClient().from('media_assets').select('*').eq('kind', kind).order('created_at', { ascending: false }).limit(200)
      .then(({ data }: { data: unknown }) => setItems((data as MediaAsset[]) ?? []));
  }, [kind]);

  const filtered = (items ?? []).filter((i) => !q || (i.title ?? '').toLowerCase().includes(q.toLowerCase()) || i.category.includes(q.toLowerCase()));

  return (
    <dialog ref={ref} onClose={onClose} className="h-[min(86vh,760px)] w-[min(94vw,980px)] rounded-xl border border-zinc-700 bg-zinc-900 p-0 text-zinc-100 backdrop:bg-black/70">
      <div className="flex h-full flex-col">
        <div className="flex items-center gap-3 border-b border-zinc-800 p-4">
          <h2 className="mr-auto text-sm font-semibold">Medya kütüphanesi</h2>
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Ara…" aria-label="Ara"
            className="w-48 rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm outline-none focus:border-[#A9805B]" />
          <Button type="button" variant="ghost" onClick={onClose}>Kapat</Button>
        </div>
        <div className="flex-1 overflow-y-auto p-4">
          {items === null ? (
            <p className="text-sm text-zinc-400">Yükleniyor…</p>
          ) : filtered.length === 0 ? (
            <p className="text-sm text-zinc-400">Kütüphanede uygun dosya yok. “Dosya yükle” ile ekleyebilirsiniz.</p>
          ) : (
            <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
              {filtered.map((a) => (
                <li key={a.id}>
                  <button type="button" onClick={() => onPick(a)} className="group flex w-full flex-col gap-1.5 text-left">
                    <span className="relative block aspect-square w-full overflow-hidden rounded-lg border border-zinc-700 bg-zinc-950 group-hover:border-[#A9805B]">
                      {a.kind === 'video'
                        ? <video src={a.public_url} className="h-full w-full object-cover" muted preload="metadata" />
                        : /* eslint-disable-next-line @next/next/no-img-element */ <img src={a.public_url} alt="" loading="lazy" className="h-full w-full object-cover" />}
                    </span>
                    <span className="truncate text-[11px] text-zinc-400">{a.title || a.path.split('/').pop()}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </dialog>
  );
}
