'use client';
import type { ThemeSettings } from '@/lib/types';
import { DEFAULT_SETTINGS } from '@/lib/defaults';
import { SUPPORTED_FONTS, googleFontsHref, isHexColor } from '@/lib/theme';
import { SettingsEditor } from '@/components/admin/SettingsEditor';
import { Button, Card, Field, Select, TextInput } from '@/components/admin/ui';

const COLORS: { key: keyof ThemeSettings['colors']; label: string; hint: string }[] = [
  { key: 'black', label: 'Ana arka plan (siyah)', hint: 'Sayfa zemini' },
  { key: 'charcoal', label: 'İkincil arka plan (kömür)', hint: 'Dönüşümlü bölümler' },
  { key: 'graphite', label: 'Çizgi ve kenarlar (grafit)', hint: 'Ayraçlar, çerçeveler' },
  { key: 'offwhite', label: 'Metin (kırık beyaz)', hint: 'Ana metin ve butonlar' },
  { key: 'silver', label: 'Metalik gümüş', hint: 'Etiketler' },
  { key: 'accent', label: 'Vurgu (bronz)', hint: 'Bağlantılar, aktif durumlar' },
  { key: 'muted', label: 'Soluk metin', hint: 'Açıklamalar' },
];

export function ThemeEditor({ initial, unpublished, canPublish }: { initial: ThemeSettings; unpublished: boolean; canPublish: boolean }) {
  return (
    <SettingsEditor settingsKey="theme" initial={initial} unpublished={unpublished} canPublish={canPublish}>
      {(v, set) => {
        const c = v.colors;
        const setColor = (k: keyof ThemeSettings['colors'], val: string) => set({ ...v, colors: { ...c, [k]: val } });
        return (
          <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_440px]">
            <div className="flex flex-col gap-6">
              <Card title="Renkler" actions={<Button type="button" variant="ghost" onClick={() => set({ ...v, colors: DEFAULT_SETTINGS.theme.colors })}>Varsayılana dön</Button>}>
                <div className="grid gap-4 sm:grid-cols-2">
                  {COLORS.map((col) => (
                    <Field key={col.key} label={col.label} hint={col.hint} error={isHexColor(c[col.key]) ? undefined : 'Örnek biçim: #A9805B'}>
                      <div className="flex gap-2">
                        <input type="color" value={isHexColor(c[col.key]) && c[col.key].length === 7 ? c[col.key] : '#000000'}
                          onChange={(e) => setColor(col.key, e.target.value.toUpperCase())} aria-label={col.label}
                          className="h-[42px] w-12 flex-none cursor-pointer rounded-lg border border-zinc-700 bg-transparent" />
                        <TextInput value={c[col.key]} onChange={(e) => setColor(col.key, e.target.value)} className="font-mono" />
                      </div>
                    </Field>
                  ))}
                </div>
              </Card>

              <Card title="Yazı tipleri">
                <div className="grid gap-4 sm:grid-cols-3">
                  <Field label="Başlık (marka)">
                    <Select value={v.fonts.display} onChange={(e) => set({ ...v, fonts: { ...v.fonts, display: e.target.value } })}>
                      {SUPPORTED_FONTS.display.map((f) => <option key={f}>{f}</option>)}
                    </Select>
                  </Field>
                  <Field label="Gövde metni">
                    <Select value={v.fonts.body} onChange={(e) => set({ ...v, fonts: { ...v.fonts, body: e.target.value } })}>
                      {SUPPORTED_FONTS.body.map((f) => <option key={f}>{f}</option>)}
                    </Select>
                  </Field>
                  <Field label="Etiket / mono">
                    <Select value={v.fonts.mono} onChange={(e) => set({ ...v, fonts: { ...v.fonts, mono: e.target.value } })}>
                      {SUPPORTED_FONTS.mono.map((f) => <option key={f}>{f}</option>)}
                    </Select>
                  </Field>
                </div>
              </Card>

              <Card title="Boyut, kalınlık ve hizalama">
                <div className="grid gap-5 sm:grid-cols-2">
                  <Field label={`Hero başlık en büyük boyut: ${v.sizes.hero_max}px`}>
                    <input type="range" min={80} max={240} value={v.sizes.hero_max} className="accent-[#A9805B]"
                      onChange={(e) => set({ ...v, sizes: { ...v.sizes, hero_max: Number(e.target.value) } })} />
                  </Field>
                  <Field label={`Bölüm başlığı en büyük boyut: ${v.sizes.h2_max}px`}>
                    <input type="range" min={48} max={140} value={v.sizes.h2_max} className="accent-[#A9805B]"
                      onChange={(e) => set({ ...v, sizes: { ...v.sizes, h2_max: Number(e.target.value) } })} />
                  </Field>
                  <Field label={`Gövde metni: ${v.sizes.body}px`}>
                    <input type="range" min={14} max={20} value={v.sizes.body} className="accent-[#A9805B]"
                      onChange={(e) => set({ ...v, sizes: { ...v.sizes, body: Number(e.target.value) } })} />
                  </Field>
                  {v.fonts.display === 'Archivo' && (
                    <Field label={`Başlık genişliği: %${v.display_width}`} hint="Archivo genişlik eksenini destekler">
                      <input type="range" min={75} max={125} step={5} value={v.display_width} className="accent-[#A9805B]"
                        onChange={(e) => set({ ...v, display_width: Number(e.target.value) })} />
                    </Field>
                  )}
                  <Field label="Başlık kalınlığı">
                    <Select value={v.weights.display} onChange={(e) => set({ ...v, weights: { ...v.weights, display: Number(e.target.value) } })}>
                      {[400, 500, 600, 700, 800, 900].map((w) => <option key={w} value={w}>{w}</option>)}
                    </Select>
                  </Field>
                  <Field label="Gövde kalınlığı">
                    <Select value={v.weights.body} onChange={(e) => set({ ...v, weights: { ...v.weights, body: Number(e.target.value) } })}>
                      {[300, 400, 500].map((w) => <option key={w} value={w}>{w}</option>)}
                    </Select>
                  </Field>
                  <Field label="Hero hizalaması">
                    <Select value={v.align.hero} onChange={(e) => set({ ...v, align: { ...v.align, hero: e.target.value as 'left' | 'center' } })}>
                      <option value="left">Sola</option><option value="center">Ortaya</option>
                    </Select>
                  </Field>
                  <Field label="Bölüm başlıkları hizalaması">
                    <Select value={v.align.headings} onChange={(e) => set({ ...v, align: { ...v.align, headings: e.target.value as 'left' | 'center' } })}>
                      <option value="left">Sola</option><option value="center">Ortaya</option>
                    </Select>
                  </Field>
                </div>
              </Card>
            </div>

            <div className="xl:sticky xl:top-6 xl:self-start">
              <link rel="stylesheet" href={googleFontsHref(v)} />
              <Card title="Önizleme">
                <div className="flex flex-col gap-5 rounded-lg p-6" style={{ background: c.black, color: c.offwhite, fontFamily: `'${v.fonts.body}', sans-serif`, fontWeight: v.weights.body, fontSize: v.sizes.body }}>
                  <span style={{ fontFamily: `'${v.fonts.mono}', monospace`, color: c.silver, fontSize: 10, letterSpacing: '.24em' }}>ELECTRONIC MUSIC ARTIST</span>
                  <span style={{ fontFamily: `'${v.fonts.display}', sans-serif`, fontWeight: v.weights.display, fontStretch: `${v.display_width}%`, fontSize: 44, lineHeight: 0.88, textAlign: v.align.hero }}>CENK<br />ERPOLAT</span>
                  <span style={{ opacity: 0.85 }}>Curating emotions through sound.</span>
                  <div className="flex gap-2">
                    <span style={{ background: c.offwhite, color: c.black, padding: '10px 16px', fontSize: 10, fontWeight: 700, letterSpacing: '.24em' }}>LISTEN NOW</span>
                    <span style={{ border: `1px solid ${c.graphite}`, padding: '10px 16px', fontSize: 10, letterSpacing: '.24em' }}>BOOKING</span>
                  </div>
                  <div style={{ background: c.charcoal, borderTop: `1px solid ${c.graphite}`, padding: 16, display: 'flex', flexDirection: 'column', gap: 6 }}>
                    <span style={{ color: c.accent, fontFamily: `'${v.fonts.mono}', monospace`, fontSize: 10, letterSpacing: '.2em' }}>DEEP HOUSE · 62:14</span>
                    <span style={{ fontFamily: `'${v.fonts.display}', sans-serif`, fontWeight: v.weights.display, fontStretch: `${v.display_width}%`, fontSize: 18 }}>DEEP FREQUENCY</span>
                    <span style={{ color: c.muted, fontSize: 13 }}>Deep house mixes</span>
                    <span style={{ borderBottom: `1px solid ${c.accent}`, alignSelf: 'flex-start', fontSize: 10, letterSpacing: '.24em', paddingBottom: 4 }}>FULL LIBRARY</span>
                  </div>
                </div>
              </Card>
            </div>
          </div>
        );
      }}
    </SettingsEditor>
  );
}
