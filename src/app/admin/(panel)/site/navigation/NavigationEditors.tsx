'use client';
import type { ContactSettings, NavigationSettings, SeoSettings, SettingsKey } from '@/lib/types';
import { SettingsEditor } from '@/components/admin/SettingsEditor';
import { L10nInput } from '@/components/admin/L10nInput';
import { MediaPicker } from '@/components/admin/MediaPicker';
import { Button, Card, Field, Select, TextInput, Toggle } from '@/components/admin/ui';

const SOCIAL = [
  ['instagram', 'Instagram'], ['soundcloud', 'SoundCloud'], ['mixcloud', 'Mixcloud'], ['youtube', 'YouTube'], ['spotify', 'Spotify'],
  ['apple_music', 'Apple Music'], ['beatport', 'Beatport'], ['tiktok', 'TikTok'], ['facebook', 'Facebook'], ['x', 'X'],
] as const;

export function NavigationEditors({ navigation, contact, seo, unpublished, canPublish }: {
  navigation: NavigationSettings; contact: ContactSettings; seo: SeoSettings; unpublished: SettingsKey[]; canPublish: boolean;
}) {
  return (
    <div className="flex flex-col gap-10">
      <SettingsEditor settingsKey="navigation" initial={navigation} unpublished={unpublished.includes('navigation')} canPublish={canPublish} inline>
        {(v, set) => {
          const setItem = (i: number, patch: Partial<NavigationSettings['items'][number]>) =>
            set({ ...v, items: v.items.map((x, j) => (j === i ? { ...x, ...patch } : x)) });
          const move = (i: number, d: -1 | 1) => {
            const j = i + d;
            if (j < 0 || j >= v.items.length) return;
            const items = [...v.items];
            [items[i], items[j]] = [items[j], items[i]];
            set({ ...v, items });
          };
          return (
            <>
              <Card title="Menü bağlantıları" description="Sırası, adı, adresi ve görünürlüğü değiştirilebilir."
                actions={<Button type="button" onClick={() => set({ ...v, items: [...v.items, { key: `custom-${Date.now()}`, label: { en: 'Link', tr: 'Bağlantı' }, href: 'https://', visible: true }] })}>+ Bağlantı ekle</Button>}>
                <ol className="flex flex-col gap-3">
                  {v.items.map((it, i) => (
                    <li key={it.key} className="grid items-end gap-3 rounded-lg border border-zinc-800 p-3 md:grid-cols-[auto_2fr_1fr_auto]">
                      <div className="flex gap-1 md:flex-col">
                        <button type="button" onClick={() => move(i, -1)} disabled={i === 0} aria-label="Yukarı" className="px-1.5 text-zinc-400 hover:text-zinc-100 disabled:opacity-30">▲</button>
                        <button type="button" onClick={() => move(i, 1)} disabled={i === v.items.length - 1} aria-label="Aşağı" className="px-1.5 text-zinc-400 hover:text-zinc-100 disabled:opacity-30">▼</button>
                      </div>
                      <L10nInput label="Ad" value={it.label} onChange={(x) => setItem(i, { label: x })} />
                      <Field label="Adres"><TextInput value={it.href} onChange={(e) => setItem(i, { href: e.target.value })} /></Field>
                      <div className="flex items-center gap-3 pb-2">
                        <Toggle hideLabel label={`${it.label.tr ?? it.key} görünür`} checked={it.visible} onChange={(c) => setItem(i, { visible: c })} />
                        {it.key.startsWith('custom-') && <Button type="button" variant="ghost" onClick={() => set({ ...v, items: v.items.filter((_, j) => j !== i) })}>Sil</Button>}
                      </div>
                    </li>
                  ))}
                </ol>
              </Card>
              <Card title="Sosyal medya ve platform hesapları" description="Yalnızca geçerli bir adres girilen hesaplar sitede görünür."
                actions={<Button type="button" onClick={() => set({ ...v, social: [...v.social, { platform: 'instagram', url: '' }] })}>+ Hesap ekle</Button>}>
                <div className="flex flex-col gap-3">
                  {v.social.length === 0 && <p className="text-sm text-zinc-400">Henüz hesap eklenmedi.</p>}
                  {v.social.map((s, i) => (
                    <div key={i} className="grid items-end gap-3 md:grid-cols-[180px_1fr_auto]">
                      <Field label="Platform">
                        <Select value={s.platform} onChange={(e) => set({ ...v, social: v.social.map((x, j) => (j === i ? { ...x, platform: e.target.value } : x)) })}>
                          {SOCIAL.map(([k, l]) => <option key={k} value={k}>{l}</option>)}
                        </Select>
                      </Field>
                      <Field label="Adres">
                        <TextInput type="url" placeholder="https://" value={s.url} onChange={(e) => set({ ...v, social: v.social.map((x, j) => (j === i ? { ...x, url: e.target.value } : x)) })} />
                      </Field>
                      <Button type="button" variant="ghost" onClick={() => set({ ...v, social: v.social.filter((_, j) => j !== i) })}>Kaldır</Button>
                    </div>
                  ))}
                </div>
              </Card>
              <Card title="Alt bilgi (footer)">
                <div className="flex flex-col gap-4">
                  <L10nInput label="Alt bilgi sloganı" value={v.footer.tagline} onChange={(x) => set({ ...v, footer: { ...v.footer, tagline: x } })} />
                  <Field label="Telif satırı" hint="{year} otomatik olarak yılla değiştirilir.">
                    <TextInput value={v.footer.copyright} onChange={(e) => set({ ...v, footer: { ...v.footer, copyright: e.target.value } })} />
                  </Field>
                </div>
              </Card>
            </>
          );
        }}
      </SettingsEditor>

      <SettingsEditor settingsKey="contact" initial={contact} unpublished={unpublished.includes('contact')} canPublish={canPublish} inline previewPath="/en/contact">
        {(v, set) => (
          <Card title="İletişim bilgileri">
            <div className="flex flex-col gap-4">
              <div className="grid gap-4 md:grid-cols-3">
                <Field label="Booking e-postası"><TextInput type="email" value={v.booking_email} onChange={(e) => set({ ...v, booking_email: e.target.value })} /></Field>
                <Field label="Genel e-posta"><TextInput type="email" value={v.general_email} onChange={(e) => set({ ...v, general_email: e.target.value })} /></Field>
                <Field label="Telefon (isteğe bağlı)"><TextInput value={v.phone} onChange={(e) => set({ ...v, phone: e.target.value })} /></Field>
              </div>
              <L10nInput label="Konum" value={v.location} onChange={(x) => set({ ...v, location: x })} />
              <L10nInput label="Booking tanıtım metni" multiline rows={3} value={v.booking_intro} onChange={(x) => set({ ...v, booking_intro: x })} />
            </div>
          </Card>
        )}
      </SettingsEditor>

      <SettingsEditor settingsKey="seo" initial={seo} unpublished={unpublished.includes('seo')} canPublish={canPublish} inline>
        {(v, set) => (
          <Card title="Arama motoru ve paylaşım (SEO)" description="Google sonuçlarında ve sosyal medya paylaşımlarında görünen başlık, açıklama ve görsel.">
            <div className="flex flex-col gap-4">
              <L10nInput label="Site başlığı" value={v.title} onChange={(x) => set({ ...v, title: x })} />
              <L10nInput label="Açıklama (en fazla ~160 karakter)" multiline rows={3} value={v.description} onChange={(x) => set({ ...v, description: x })} />
              <div className="max-w-md">
                <MediaPicker label="Paylaşım görseli (1200×630)" value={v.og_image} onChange={(m) => set({ ...v, og_image: m })} category="promo" aspect="1200/630" focal={false} alt={false} />
              </div>
            </div>
          </Card>
        )}
      </SettingsEditor>
    </div>
  );
}
