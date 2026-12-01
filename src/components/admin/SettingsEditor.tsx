'use client';
import { useEffect, useMemo, useState, useTransition, type ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import type { SettingsKey, SettingsMap } from '@/lib/types';
import { discardSettingsDraft, publishSettings, saveSettingsDraft } from '@/app/admin/(panel)/site/actions';
import { Button, Notice } from './ui';
import { ConfirmButton } from './ConfirmDialog';

interface Props<K extends SettingsKey> {
  settingsKey: K;
  initial: SettingsMap[K];
  unpublished: boolean;
  canPublish: boolean;
  previewPath?: string;
  /** render the save bar inline (for several editors on one page) */
  inline?: boolean;
  children: (value: SettingsMap[K], set: (v: SettingsMap[K]) => void) => ReactNode;
}

/**
 * Draft → preview → publish workflow shared by every visual editor.
 * Changes are kept locally until "Taslağı kaydet"; the live site only
 * changes on "Yayınla".
 */
export function SettingsEditor<K extends SettingsKey>({ settingsKey, initial, unpublished, canPublish, previewPath = '/en', inline, children }: Props<K>) {
  const router = useRouter();
  const [value, setValue] = useState<SettingsMap[K]>(initial);
  const [saved, setSaved] = useState(JSON.stringify(initial));
  const [msg, setMsg] = useState<{ tone: 'success' | 'danger'; text: string } | null>(null);
  const [pending, start] = useTransition();
  const dirty = useMemo(() => JSON.stringify(value) !== saved, [value, saved]);

  useEffect(() => {
    const warn = (e: BeforeUnloadEvent) => { if (dirty) { e.preventDefault(); e.returnValue = ''; } };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);

  const save = (then?: () => void) => start(async () => {
    const r = await saveSettingsDraft(settingsKey, value);
    if (!r.ok) { setMsg({ tone: 'danger', text: r.error ?? 'Kaydedilemedi.' }); return; }
    setSaved(JSON.stringify(value));
    setMsg({ tone: 'success', text: 'Taslak kaydedildi. Canlı site henüz değişmedi.' });
    router.refresh();
    then?.();
  });

  const publish = () => start(async () => {
    if (dirty) {
      const r = await saveSettingsDraft(settingsKey, value);
      if (!r.ok) { setMsg({ tone: 'danger', text: r.error ?? 'Kaydedilemedi.' }); return; }
      setSaved(JSON.stringify(value));
    }
    const p = await publishSettings([settingsKey]);
    setMsg(p.ok ? { tone: 'success', text: 'Yayınlandı. Değişiklikler canlı sitede.' } : { tone: 'danger', text: p.error ?? 'Yayınlanamadı.' });
    router.refresh();
  });

  const preview = () => save(() => window.open(`/api/preview?to=${encodeURIComponent(previewPath)}`, '_blank', 'noopener'));

  return (
    <div className={`flex flex-col gap-6 ${inline ? '' : 'pb-24'}`}>
      {children(value, setValue)}

      <div className={inline ? 'rounded-lg border border-zinc-800 bg-zinc-950' : 'fixed inset-x-0 bottom-0 z-30 border-t border-zinc-800 bg-zinc-950/95 backdrop-blur lg:left-64'}>
        <div className={`flex flex-wrap items-center gap-3 py-3 ${inline ? 'px-4' : 'mx-auto max-w-6xl px-4 sm:px-8'}`}>
          <span className="mr-auto flex items-center gap-2 text-xs text-zinc-400">
            <span className={`h-2 w-2 rounded-full ${dirty ? 'bg-amber-400' : unpublished ? 'bg-[#A9805B]' : 'bg-emerald-500'}`} aria-hidden="true" />
            {dirty ? 'Kaydedilmemiş değişiklikler' : unpublished ? 'Taslak kaydedildi — yayınlanmadı' : 'Canlı siteyle aynı'}
          </span>
          {msg && <span className={`text-xs ${msg.tone === 'success' ? 'text-emerald-400' : 'text-red-400'}`} role="status">{msg.text}</span>}
          {(unpublished || dirty) && (
            <ConfirmButton variant="ghost" title="Değişiklikler geri alınsın mı?" confirmLabel="Geri al"
              message="Yayınlanmamış tüm değişiklikler silinir ve bu bölüm canlı sitedeki haline döner."
              onConfirm={async () => {
                const r = await discardSettingsDraft([settingsKey]);
                if (r.ok) { router.refresh(); window.location.reload(); } else setMsg({ tone: 'danger', text: r.error ?? 'Hata' });
              }}>
              Geri al
            </ConfirmButton>
          )}
          <Button type="button" variant="ghost" onClick={preview} disabled={pending}>Önizle</Button>
          <Button type="button" onClick={() => save()} disabled={pending || !dirty}>{pending ? 'Kaydediliyor…' : 'Taslağı kaydet'}</Button>
          {canPublish && (
            <Button type="button" variant="primary" onClick={publish} disabled={pending || (!dirty && !unpublished)}>Yayınla</Button>
          )}
        </div>
      </div>
      {!canPublish && <Notice tone="info">Değişiklikleriniz taslak olarak kaydedilir; yayınlama için yöneticinin onayı gerekir.</Notice>}
    </div>
  );
}
