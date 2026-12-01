'use client';
import { useState } from 'react';
import type { HomeSection, HomepageSettings, MediaRef } from '@/lib/types';
import { SettingsEditor } from '@/components/admin/SettingsEditor';
import { MediaPicker } from '@/components/admin/MediaPicker';
import { L10nInput } from '@/components/admin/L10nInput';
import { Badge, Button, Card, Field, Select, TextInput, Toggle } from '@/components/admin/ui';

const SECTION_NAMES: Record<string, string> = {
  featured: 'Öne çıkan mix (oynatıcı)', music: 'Müzik serileri', video: 'Video', about: 'Hakkında', events: 'Etkinlikler', booking: 'Booking çağrısı',
};

interface MixOpt { id: string; title: string; status: string }

export function HomepageEditor({ initial, unpublished, canPublish, mixes, artistName }: {
  initial: HomepageSettings; unpublished: boolean; canPublish: boolean; mixes: MixOpt[]; artistName: string;
}) {
  const [open, setOpen] = useState<string | null>('hero');
  const [device, setDevice] = useState<'desktop' | 'mobile'>('desktop');

  return (
    <SettingsEditor settingsKey="homepage" initial={initial} unpublished={unpublished} canPublish={canPublish} previewPath="/en">
      {(v, set) => {
        const hero = v.hero;
        const setHero = (patch: Partial<HomepageSettings['hero']>) => set({ ...v, hero: { ...hero, ...patch } });
        const setSection = (i: number, patch: Partial<HomeSection>) =>
          set({ ...v, sections: v.sections.map((s, j) => (j === i ? { ...s, ...patch } : s)) });
        const move = (i: number, d: -1 | 1) => {
          const j = i + d;
          if (j < 0 || j >= v.sections.length) return;
          const next = [...v.sections];
          [next[i], next[j]] = [next[j], next[i]];
          set({ ...v, sections: next });
        };
        const previewImg = device === 'mobile' ? hero.mobile_image ?? hero.image : hero.image;

        return (
          <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_420px]">
            <div className="flex flex-col gap-6">
              {/* HERO */}
              <Card title="Hero — açılış ekranı" description="Sitenin ilk ekranı. Video yalnızca masaüstünde oynar; mobilde ve “hareketi azalt” tercihinde görsel gösterilir."
                actions={<Button type="button" variant="ghost" onClick={() => setOpen(open === 'hero' ? null : 'hero')}>{open === 'hero' ? 'Daralt' : 'Düzenle'}</Button>}>
                {open === 'hero' && (
                  <div className="flex flex-col gap-6">
                    <div className="grid gap-6 md:grid-cols-2">
                      <MediaPicker label="Hero görseli (masaüstü)" value={hero.image} onChange={(m) => setHero({ image: m })} category="background" aspect="16/9"
                        hint="Önerilen: en az 2400×1350 px, yatay, karanlık tonlu." />
                      <MediaPicker label="Hero görseli (mobil, isteğe bağlı)" value={hero.mobile_image} onChange={(m) => setHero({ mobile_image: m })} category="background" aspect="9/16"
                        hint="Boş bırakılırsa masaüstü görseli odak noktasına göre kırpılır." />
                    </div>
                    <div className="grid gap-6 md:grid-cols-2">
                      <MediaPicker label="Arka plan videosu (MP4/WebM)" kind="video" focal={false} alt={false}
                        value={hero.video.url ? { url: hero.video.url } : null}
                        onChange={(m) => setHero({ video: { ...hero.video, url: m?.url ?? null } })} category="performance"
                        aspect={hero.video.fit === 'portrait' ? '18/25' : '16/9'}
                        hint="Sessiz ve döngüde oynar. 5–30 sn, 15 MB altı önerilir. Ses kaldırılır." />
                      <div className="flex flex-col gap-4">
                        <Field label="Video / görsel yerleşimi" hint="Telefonla çekilmiş dikey videolar için “Dikey panel” seçin: masaüstünde sağda dikey bir panelde, mobilde tam ekran oynar.">
                          <Select value={hero.video.fit ?? 'cover'} onChange={(e) => setHero({ video: { ...hero.video, fit: e.target.value as 'cover' | 'portrait' } })}>
                            <option value="cover">Tam ekran (yatay video)</option>
                            <option value="portrait">Dikey panel (dikey video)</option>
                          </Select>
                        </Field>
                        <Field label="veya YouTube bağlantısı" hint="Yüklenmiş video varsa o önceliklidir.">
                          <TextInput type="url" placeholder="https://www.youtube.com/watch?v=…" value={hero.video.youtube_url ?? ''}
                            onChange={(e) => setHero({ video: { ...hero.video, youtube_url: e.target.value || null } })} />
                        </Field>
                        <Toggle label="Sessiz otomatik oynat" checked={hero.video.autoplay}
                          onChange={(c) => setHero({ video: { ...hero.video, autoplay: c } })} description="Tarayıcılar yalnızca sessiz videoları otomatik oynatır." />
                        <Field label={`Karartma: %${Math.round(hero.overlay * 100)}`} hint="Metnin okunabilirliği için görselin üzerine siyah katman.">
                          <input type="range" min={0} max={0.95} step={0.05} value={hero.overlay} onChange={(e) => setHero({ overlay: Number(e.target.value) })} className="accent-[#A9805B]" />
                        </Field>
                        <Toggle label="Hero’da son mix kartını göster" checked={hero.show_latest_mix} onChange={(c) => setHero({ show_latest_mix: c })} />
                      </div>
                    </div>
                    <L10nInput label="Üst etiket" value={hero.eyebrow} onChange={(x) => setHero({ eyebrow: x })} />
                    <L10nInput label="Ana başlık (sanatçı adı)" value={hero.headline} onChange={(x) => setHero({ headline: x })} hint="İlk kelime ilk satıra, kalanı ikinci satıra yazılır." />
                    <L10nInput label="Slogan" value={hero.tagline} onChange={(x) => setHero({ tagline: x })} />
                    <L10nInput label="Alt başlık" value={hero.subtitle} onChange={(x) => setHero({ subtitle: x })} />
                    <div className="grid gap-4 md:grid-cols-2">
                      <div className="flex flex-col gap-3 rounded-lg border border-zinc-800 p-4">
                        <span className="text-xs font-semibold text-zinc-300">Birinci buton</span>
                        <L10nInput label="Metin" value={hero.cta_primary.label} onChange={(x) => setHero({ cta_primary: { ...hero.cta_primary, label: x } })} />
                        <Field label="Bağlantı" hint="/music gibi site içi yol ya da https:// ile tam adres">
                          <TextInput value={hero.cta_primary.href} onChange={(e) => setHero({ cta_primary: { ...hero.cta_primary, href: e.target.value } })} />
                        </Field>
                      </div>
                      <div className="flex flex-col gap-3 rounded-lg border border-zinc-800 p-4">
                        <span className="text-xs font-semibold text-zinc-300">İkinci buton</span>
                        <L10nInput label="Metin (boşsa gizlenir)" value={hero.cta_secondary.label} onChange={(x) => setHero({ cta_secondary: { ...hero.cta_secondary, label: x } })} />
                        <Field label="Bağlantı">
                          <TextInput value={hero.cta_secondary.href} onChange={(e) => setHero({ cta_secondary: { ...hero.cta_secondary, href: e.target.value } })} />
                        </Field>
                      </div>
                    </div>
                  </div>
                )}
              </Card>

              {/* FEATURED MIX */}
              <Card title="Öne çıkan mix" description="Hero kartında ve “Şimdi çalıyor” bölümünde gösterilir. Otomatik seçimde, öne çıkarılmış en yeni mix kullanılır.">
                <Select value={v.featured_mix_id ?? ''} onChange={(e) => set({ ...v, featured_mix_id: e.target.value || null })}>
                  <option value="">Otomatik (öne çıkarılan en yeni mix)</option>
                  {mixes.map((m) => (
                    <option key={m.id} value={m.id} disabled={m.status !== 'published'}>
                      {m.title}{m.status !== 'published' ? ' — taslak' : ''}
                    </option>
                  ))}
                </Select>
              </Card>

              {/* SECTIONS */}
              <Card title="Bölümler" description="Sırayı oklarla değiştirin, anahtarla gizleyin/gösterin. Her bölümün başlığı, arka planı ve butonu düzenlenebilir.">
                <ol className="flex flex-col gap-2">
                  {v.sections.map((s, i) => (
                    <li key={s.id} className={`rounded-lg border ${open === s.id ? 'border-zinc-600 bg-zinc-900' : 'border-zinc-800'} ${s.visible ? '' : 'opacity-60'}`}>
                      <div className="flex items-center gap-2 p-3">
                        <div className="flex flex-col">
                          <button type="button" onClick={() => move(i, -1)} disabled={i === 0} aria-label={`${SECTION_NAMES[s.id]} yukarı taşı`} className="rounded px-1.5 text-zinc-400 hover:text-zinc-100 disabled:opacity-30">▲</button>
                          <button type="button" onClick={() => move(i, 1)} disabled={i === v.sections.length - 1} aria-label={`${SECTION_NAMES[s.id]} aşağı taşı`} className="rounded px-1.5 text-zinc-400 hover:text-zinc-100 disabled:opacity-30">▼</button>
                        </div>
                        <span className="w-5 text-center font-mono text-xs text-zinc-500">{i + 1}</span>
                        <span className="flex-1 text-sm">
                          {SECTION_NAMES[s.id]} <span className="text-zinc-500">— {s.title.en}</span>
                        </span>
                        {!s.visible && <Badge>Gizli</Badge>}
                        <Toggle hideLabel label={`${SECTION_NAMES[s.id]} görünür`} checked={s.visible} onChange={(c) => setSection(i, { visible: c })} />
                        <Button type="button" variant="ghost" onClick={() => setOpen(open === s.id ? null : s.id)}>{open === s.id ? 'Kapat' : 'Düzenle'}</Button>
                      </div>
                      {open === s.id && (
                        <div className="flex flex-col gap-5 border-t border-zinc-800 p-4">
                          <L10nInput label="Bölüm başlığı" value={s.title} onChange={(x) => setSection(i, { title: x })} />
                          {s.button && (
                            <div className="grid gap-4 md:grid-cols-[2fr_1fr]">
                              <L10nInput label="Buton metni" value={s.button.label} onChange={(x) => setSection(i, { button: { ...s.button!, label: x } })} />
                              <Field label="Buton bağlantısı">
                                <TextInput value={s.button.href} onChange={(e) => setSection(i, { button: { ...s.button!, href: e.target.value } })} />
                              </Field>
                            </div>
                          )}
                          <div className="max-w-md">
                            <MediaPicker label="Arka plan görseli (isteğe bağlı)" value={s.background} onChange={(m: MediaRef | null) => setSection(i, { background: m })} category="background" aspect="16/7" alt={false} />
                          </div>
                          {s.id === 'featured' && <p className="text-xs text-zinc-500">Bu bölüm yalnızca yayında en az bir mix varsa görünür.</p>}
                          {s.id === 'video' && <p className="text-xs text-zinc-500">Bu bölüm yalnızca yayında en az bir video varsa görünür.</p>}
                        </div>
                      )}
                    </li>
                  ))}
                </ol>
              </Card>
            </div>

            {/* LIVE PREVIEW */}
            <div className="xl:sticky xl:top-6 xl:self-start">
              <Card title="Canlı önizleme" actions={
                <div role="group" aria-label="Cihaz" className="flex rounded-lg border border-zinc-700 p-0.5 text-xs">
                  {(['desktop', 'mobile'] as const).map((d) => (
                    <button key={d} type="button" aria-pressed={device === d} onClick={() => setDevice(d)}
                      className={`rounded-md px-3 py-1.5 ${device === d ? 'bg-zinc-700 text-zinc-50' : 'text-zinc-400'}`}>{d === 'desktop' ? 'Masaüstü' : 'Mobil'}</button>
                  ))}
                </div>
              }>
                <div className={`mx-auto overflow-hidden rounded-lg border border-zinc-700 bg-black ${device === 'mobile' ? 'w-[230px]' : 'w-full'}`}>
                  <div className="relative" style={{ aspectRatio: device === 'mobile' ? '9/16' : '16/10' }}>
                    <div className={`absolute inset-y-0 right-0 ${hero.video.fit === 'portrait' && device === 'desktop' ? 'aspect-[18/25] [mask-image:linear-gradient(to_right,transparent,black_28%)]' : 'left-0'}`}>
                      {previewImg && (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={previewImg.url} alt="" className="absolute inset-0 h-full w-full object-cover" style={{ objectPosition: `${previewImg.fx ?? 50}% ${previewImg.fy ?? 50}%` }} />
                      )}
                      {(device === 'desktop' || hero.video.fit === 'portrait') && hero.video.url && <video src={hero.video.url} muted loop autoPlay playsInline className="absolute inset-0 h-full w-full object-cover" />}
                    </div>
                    <div className="absolute inset-0" style={{ background: `linear-gradient(90deg,#0A0A0A 0%,rgba(10,10,10,${hero.overlay}) 40%,rgba(10,10,10,${hero.overlay * 0.25}) 75%)` }} />
                    <div className="absolute inset-x-4 bottom-4 flex flex-col gap-2">
                      <span className="font-mono text-[7px] uppercase tracking-[0.2em] text-zinc-400">{hero.eyebrow.en}</span>
                      <span className="font-disp text-[30px] uppercase leading-[0.86]">
                        {(hero.headline.en || artistName).split(' ')[0]}<br />{(hero.headline.en || artistName).split(' ').slice(1).join(' ')}
                      </span>
                      <span className="text-[10px] text-zinc-300">{hero.tagline.en}</span>
                      <span className="self-start bg-[#EDEBE6] px-2.5 py-1.5 text-[7px] font-bold uppercase tracking-[0.2em] text-black">{hero.cta_primary.label.en}</span>
                    </div>
                  </div>
                  <ol className="divide-y divide-zinc-800 border-t border-zinc-800">
                    {v.sections.filter((s) => s.visible).map((s) => (
                      <li key={s.id} className="flex items-center justify-between px-3 py-2 text-[11px]">
                        <span className="font-disp uppercase">{s.title.en}</span>
                        {s.background && <span className="text-[10px] text-zinc-500">arka plan</span>}
                      </li>
                    ))}
                  </ol>
                </div>
                <p className="mt-3 text-[11px] text-zinc-500">Tam önizleme için alttaki “Önizle” düğmesini kullanın: taslak gerçek sitede açılır.</p>
              </Card>
            </div>
          </div>
        );
      }}
    </SettingsEditor>
  );
}
