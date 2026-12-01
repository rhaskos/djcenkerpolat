'use client';
import { useState } from 'react';
import type { BrandSettings, LogoKey } from '@/lib/types';
import { SettingsEditor } from '@/components/admin/SettingsEditor';
import { MediaPicker } from '@/components/admin/MediaPicker';
import { Card, Field, Select, TextInput, Toggle } from '@/components/admin/ui';

const LOGOS: { key: LogoKey; label: string; hint: string; aspect: string }[] = [
  { key: 'primary', label: 'Ana logo (wordmark)', hint: 'Geniş yazı logosu. Şeffaf arka planlı SVG/PNG.', aspect: '4/1' },
  { key: 'alternate', label: 'Alternatif logo (yatay)', hint: 'Monogram + isim yan yana.', aspect: '4/1' },
  { key: 'monogram', label: 'CE monogramı', hint: 'Kare. Menüde ve alt bilgide kullanılır.', aspect: '1/1' },
  { key: 'mobile', label: 'Mobil logo (kompakt)', hint: 'Dar ekranlar için.', aspect: '5/2' },
  { key: 'favicon', label: 'Favicon', hint: 'Tarayıcı sekmesi simgesi. Kare SVG veya 512×512 PNG.', aspect: '1/1' },
  { key: 'avatar', label: 'Sosyal medya avatarı', hint: 'Paylaşım önizlemesi ve Apple simgesi. 1080×1080.', aspect: '1/1' },
  { key: 'watermark', label: 'Video filigranı', hint: 'Videolarda kullanılmak üzere saklanır.', aspect: '5/1' },
];

export function BrandEditor({ initial, unpublished, canPublish }: { initial: BrandSettings; unpublished: boolean; canPublish: boolean }) {
  const [device, setDevice] = useState<'desktop' | 'mobile'>('desktop');
  return (
    <SettingsEditor settingsKey="brand" initial={initial} unpublished={unpublished} canPublish={canPublish}>
      {(v, set) => {
        const navLogo = v.logos[v.nav_logo] ?? v.logos.monogram;
        const h = device === 'desktop' ? v.nav_logo_height.desktop : v.nav_logo_height.mobile;
        return (
          <>
            <Card title="Menü önizlemesi" description="Logonun sitenin üst menüsünde nasıl göründüğü."
              actions={
                <div role="group" aria-label="Cihaz" className="flex rounded-lg border border-zinc-700 p-0.5 text-xs">
                  {(['desktop', 'mobile'] as const).map((d) => (
                    <button key={d} type="button" aria-pressed={device === d} onClick={() => setDevice(d)}
                      className={`rounded-md px-3 py-1.5 ${device === d ? 'bg-zinc-700 text-zinc-50' : 'text-zinc-400'}`}>{d === 'desktop' ? 'Masaüstü' : 'Mobil'}</button>
                  ))}
                </div>
              }>
              <div className={`mx-auto overflow-hidden rounded-lg border border-zinc-700 bg-[#0A0A0A] ${device === 'mobile' ? 'max-w-[390px]' : ''}`}>
                <div className={`flex items-center gap-6 px-5 py-5 ${v.nav_logo_placement === 'center' && device === 'desktop' ? 'justify-center' : 'justify-between'}`}>
                  <span className="flex items-center gap-3">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    {navLogo?.url && <img src={navLogo.url} alt="" style={{ height: h }} className="w-auto" />}
                    {v.show_name_in_nav && device === 'desktop' && <span className="font-disp text-[12px] tracking-[0.32em]">{v.artist_name}</span>}
                  </span>
                  {device === 'desktop' && v.nav_logo_placement === 'left' && (
                    <span className="flex gap-6 text-[11px] tracking-[0.24em] text-zinc-300">MUSIC VIDEO ABOUT EVENTS</span>
                  )}
                  {device === 'mobile' && <span className="flex flex-col items-end gap-1.5" aria-hidden="true"><span className="h-px w-6 bg-white" /><span className="h-px w-4 bg-[#A9805B]" /><span className="h-px w-6 bg-white" /></span>}
                </div>
              </div>
            </Card>

            <Card title="Menü ayarları">
              <div className="grid gap-5 md:grid-cols-2">
                <Field label="Sanatçı adı">
                  <TextInput value={v.artist_name} onChange={(e) => set({ ...v, artist_name: e.target.value })} />
                </Field>
                <Field label="Menüde kullanılan logo">
                  <Select value={v.nav_logo} onChange={(e) => set({ ...v, nav_logo: e.target.value as LogoKey })}>
                    {LOGOS.filter((l) => !['favicon', 'avatar', 'watermark'].includes(l.key)).map((l) => <option key={l.key} value={l.key}>{l.label}</option>)}
                  </Select>
                </Field>
                <Field label={`Logo yüksekliği — masaüstü: ${v.nav_logo_height.desktop}px`}>
                  <input type="range" min={20} max={80} value={v.nav_logo_height.desktop} className="accent-[#A9805B]"
                    onChange={(e) => set({ ...v, nav_logo_height: { ...v.nav_logo_height, desktop: Number(e.target.value) } })} />
                </Field>
                <Field label={`Logo yüksekliği — mobil: ${v.nav_logo_height.mobile}px`}>
                  <input type="range" min={20} max={64} value={v.nav_logo_height.mobile} className="accent-[#A9805B]"
                    onChange={(e) => set({ ...v, nav_logo_height: { ...v.nav_logo_height, mobile: Number(e.target.value) } })} />
                </Field>
                <Field label="Logo konumu (masaüstü)">
                  <Select value={v.nav_logo_placement} onChange={(e) => set({ ...v, nav_logo_placement: e.target.value as 'left' | 'center' })}>
                    <option value="left">Solda</option>
                    <option value="center">Ortada (menü iki yana bölünür)</option>
                  </Select>
                </Field>
                <div className="pt-6"><Toggle label="Logonun yanında sanatçı adını göster" checked={v.show_name_in_nav} onChange={(c) => set({ ...v, show_name_in_nav: c })} /></div>
              </div>
            </Card>

            <div className="grid gap-6 md:grid-cols-2">
              {LOGOS.map((l) => (
                <Card key={l.key} title={l.label}>
                  <MediaPicker label="Dosya" value={v.logos[l.key] ?? null} checker focal={false} alt={l.key !== 'favicon' && l.key !== 'watermark'}
                    category="brand" aspect={l.aspect} hint={l.hint}
                    onChange={(m) => set({ ...v, logos: { ...v.logos, [l.key]: m } })} />
                </Card>
              ))}
            </div>
          </>
        );
      }}
    </SettingsEditor>
  );
}
