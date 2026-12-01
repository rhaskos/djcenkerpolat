'use client';
import type { AboutSettings } from '@/lib/types';
import { SettingsEditor } from '@/components/admin/SettingsEditor';
import { L10nInput } from '@/components/admin/L10nInput';
import { MediaPicker } from '@/components/admin/MediaPicker';
import { Button, Card } from '@/components/admin/ui';

export function AboutEditor({ initial, unpublished, canPublish }: { initial: AboutSettings; unpublished: boolean; canPublish: boolean }) {
  return (
    <SettingsEditor settingsKey="about" initial={initial} unpublished={unpublished} canPublish={canPublish} previewPath="/en/about">
      {(v, set) => (
        <>
          <Card title="Metinler">
            <div className="flex flex-col gap-5">
              <L10nInput label="Alıntı / slogan" multiline rows={2} value={v.quote} onChange={(x) => set({ ...v, quote: x })}
                hint="Her satır ayrı gösterilir; ikinci satır soluk tonda yazılır." />
              <L10nInput label="Kısa biyografi (ana sayfa)" multiline rows={4} value={v.short_bio} onChange={(x) => set({ ...v, short_bio: x })} />
              <L10nInput label="Uzun biyografi (Hakkında sayfası)" multiline rows={12} value={v.long_bio} onChange={(x) => set({ ...v, long_bio: x })}
                hint="Paragrafları boş bir satırla ayırın. Boş bırakılırsa kısa biyografi kullanılır." />
            </div>
          </Card>
          <div className="grid gap-6 md:grid-cols-2">
            <Card title="Hakkında görseli">
              <MediaPicker label="Portre veya atmosferik çekim" value={v.image} onChange={(m) => set({ ...v, image: m })} category="artist" aspect="4/5" />
            </Card>
            <Card title="Galeri" description="Hakkında sayfasının altında gösterilir."
              actions={<Button type="button" onClick={() => set({ ...v, gallery: [...v.gallery, { url: '' }] })}>+ Görsel</Button>}>
              <div className="flex flex-col gap-6">
                {v.gallery.length === 0 && <p className="text-sm text-zinc-400">Galeri boş.</p>}
                {v.gallery.map((g, i) => (
                  <div key={i} className="flex flex-col gap-2 border-b border-zinc-800 pb-6 last:border-0">
                    <MediaPicker label={`Görsel ${i + 1}`} value={g.url ? g : null} category="artist" aspect="1/1"
                      onChange={(m) => set({ ...v, gallery: m ? v.gallery.map((x, j) => (j === i ? m : x)) : v.gallery.filter((_, j) => j !== i) })} />
                    <div className="flex gap-2">
                      <Button type="button" variant="ghost" disabled={i === 0}
                        onClick={() => { const g2 = [...v.gallery]; [g2[i - 1], g2[i]] = [g2[i], g2[i - 1]]; set({ ...v, gallery: g2 }); }}>← Öne al</Button>
                      <Button type="button" variant="ghost" onClick={() => set({ ...v, gallery: v.gallery.filter((_, j) => j !== i) })}>Galeriden çıkar</Button>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        </>
      )}
    </SettingsEditor>
  );
}
