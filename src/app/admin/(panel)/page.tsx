import Link from 'next/link';
import { requireStaff, can } from '@/lib/auth';
import { createClient } from '@/lib/supabase/server';
import { getUnpublishedKeys } from '@/lib/settings';
import { PLATFORMS } from '@/lib/platforms';
import type { Booking, L10n } from '@/lib/types';
import { Badge, ButtonLink, Card, EmptyState, Notice, PageTitle, Stat, STATUS_TR } from '@/components/admin/ui';

export const metadata = { title: 'Genel bakış' };

interface Overview {
  visits: number; unique_visitors: number; clicks_total: number;
  clicks_by_platform: Record<string, number>;
  top_mixes: { id: string; slug: string; title: L10n; views: number; clicks: number }[];
  daily: { day: string; visits: number }[];
}

const ENTITY_TR: Record<string, string> = {
  mixes: 'Müzik', videos: 'Video', events: 'Etkinlik', media_assets: 'Medya', site_settings: 'Site ayarı',
  releases: 'Yayın planı', content_items: 'İçerik takvimi',
};
const ACTION_TR: Record<string, string> = { insert: 'eklendi', update: 'güncellendi', delete: 'silindi' };
const SETTINGS_TR: Record<string, string> = {
  brand: 'Marka ve logolar', theme: 'Renk ve yazı tipleri', homepage: 'Ana sayfa', navigation: 'Menü ve alt bilgi',
  about: 'Biyografi', contact: 'İletişim', seo: 'SEO',
};

export default async function Dashboard({ searchParams }: { searchParams: Promise<{ denied?: string }> }) {
  const profile = await requireStaff();
  const { denied } = await searchParams;
  const supabase = await createClient();
  const to = new Date();
  const from = new Date(to.getTime() - 30 * 86400000);

  const [overviewRes, bookingsRes, activityRes, unpublished] = await Promise.all([
    can(profile, 'stats') ? supabase.rpc('stats_overview', { p_from: from.toISOString(), p_to: to.toISOString() }) : Promise.resolve({ data: null }),
    can(profile, 'bookings') ? supabase.from('bookings').select('id, name, city, event_date, status, created_at').order('created_at', { ascending: false }).limit(5) : Promise.resolve({ data: null }),
    supabase.from('activity_log').select('id, entity, action, label, created_at').order('created_at', { ascending: false }).limit(8),
    can(profile, 'site') ? getUnpublishedKeys() : Promise.resolve([]),
  ]);
  const o = overviewRes.data as Overview | null;
  const bookings = (bookingsRes.data ?? []) as Pick<Booking, 'id' | 'name' | 'city' | 'event_date' | 'status' | 'created_at'>[];
  const activity = activityRes.data ?? [];
  const max = Math.max(1, ...(o?.daily ?? []).map((d) => d.visits));

  return (
    <>
      <PageTitle title={`Hoş geldiniz${profile.full_name ? `, ${profile.full_name.split(' ')[0]}` : ''}`}
        description="Son 30 günün özeti. Tüm sayılar sitenin kendi kayıtlarından hesaplanır."
        actions={<ButtonLink href="/" variant="ghost">Siteyi aç ↗</ButtonLink>} />

      <div className="flex flex-col gap-6">
        {denied && <Notice tone="warning">Bu sayfaya erişim yetkiniz yok. Gerekirse kariyer yöneticisinden yetki isteyin.</Notice>}
        {unpublished.length > 0 && (
          <Notice tone="warning">
            Yayınlanmamış değişiklikler: {unpublished.map((k) => SETTINGS_TR[k] ?? k).join(', ')}.{' '}
            <Link href="/admin/site" className="underline underline-offset-2">Düzenleyiciye git</Link>
          </Notice>
        )}

        {o && (
          <>
            <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
              <Stat label="Ziyaret (30 gün)" value={o.visits.toLocaleString('tr-TR')} />
              <Stat label="Tekil ziyaretçi" value={o.unique_visitors.toLocaleString('tr-TR')} hint="Günlük anonim tahmin, çerezsiz" />
              <Stat label="Platform tıklaması" value={o.clicks_total.toLocaleString('tr-TR')} hint="Spotify, SoundCloud vb. çıkışlar" />
              <Stat label="Yeni booking talebi" value={bookings.filter((b) => b.status === 'new').length} />
            </div>

            <Card title="Günlük ziyaret" description="Son 30 gün">
              {o.visits === 0 ? (
                <p className="text-sm text-zinc-400">Henüz ziyaret kaydı yok. Site yayına alındığında burada görünecek.</p>
              ) : (
                <div className="flex h-36 items-end gap-1" role="img" aria-label="Son 30 günün günlük ziyaret grafiği">
                  {o.daily.map((d) => (
                    <div key={d.day} title={`${d.day}: ${d.visits}`} className="flex-1 rounded-t bg-[#A9805B]/70 hover:bg-[#A9805B]"
                      style={{ height: `${Math.max(2, (d.visits / max) * 100)}%` }} />
                  ))}
                </div>
              )}
            </Card>

            <div className="grid gap-6 lg:grid-cols-2">
              <Card title="Popüler müzik" description="Detay sayfası görüntülenmesi ve platform tıklamaları">
                {o.top_mixes.length === 0 ? <p className="text-sm text-zinc-400">Henüz veri yok.</p> : (
                  <ul className="divide-y divide-zinc-800">
                    {o.top_mixes.map((m) => (
                      <li key={m.id} className="flex items-center justify-between gap-4 py-2.5 text-sm">
                        <Link href={`/admin/music/${m.id}`} className="truncate hover:text-[#C39A73]">{m.title?.en || m.slug}</Link>
                        <span className="flex-none font-mono text-xs text-zinc-400">{m.views} görüntülenme · {m.clicks} tıklama</span>
                      </li>
                    ))}
                  </ul>
                )}
              </Card>
              <Card title="Platform tıklamaları">
                {Object.keys(o.clicks_by_platform).length === 0 ? <p className="text-sm text-zinc-400">Henüz tıklama yok.</p> : (
                  <ul className="flex flex-col gap-2.5">
                    {Object.entries(o.clicks_by_platform).sort((a, b) => b[1] - a[1]).map(([p, n]) => (
                      <li key={p} className="flex items-center gap-3 text-sm">
                        <span className="w-28 flex-none text-zinc-300">{PLATFORMS[p as keyof typeof PLATFORMS]?.label ?? p}</span>
                        <span className="h-2 flex-1 overflow-hidden rounded bg-zinc-800">
                          <span className="block h-full bg-[#A9805B]" style={{ width: `${(n / Math.max(1, o.clicks_total)) * 100}%` }} />
                        </span>
                        <span className="w-10 text-right font-mono text-xs">{n}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </Card>
            </div>
          </>
        )}

        <div className="grid gap-6 lg:grid-cols-2">
          {can(profile, 'bookings') && (
            <Card title="Son booking talepleri" actions={<Link href="/admin/bookings" className="text-xs text-zinc-400 hover:text-zinc-100">Tümü →</Link>}>
              {bookings.length === 0 ? <EmptyState title="Henüz talep yok" description="Booking formundan gelen talepler burada listelenir." /> : (
                <ul className="divide-y divide-zinc-800">
                  {bookings.map((b) => (
                    <li key={b.id}>
                      <Link href={`/admin/bookings/${b.id}`} className="flex items-center justify-between gap-3 py-2.5 text-sm hover:text-[#C39A73]">
                        <span className="truncate">{b.name}{b.city ? ` · ${b.city}` : ''}</span>
                        <Badge tone={b.status === 'new' ? 'accent' : 'neutral'}>{STATUS_TR[b.status]}</Badge>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </Card>
          )}
          <Card title="Son içerik güncellemeleri">
            {activity.length === 0 ? <p className="text-sm text-zinc-400">Henüz bir değişiklik yapılmadı.</p> : (
              <ul className="divide-y divide-zinc-800">
                {activity.map((a: Record<string, any>) => (
                  <li key={a.id} className="flex items-center justify-between gap-3 py-2.5 text-sm">
                    <span className="truncate">
                      <span className="text-zinc-400">{ENTITY_TR[a.entity] ?? a.entity}:</span>{' '}
                      {a.entity === 'site_settings' ? SETTINGS_TR[a.label ?? ''] ?? a.label : a.label} {ACTION_TR[a.action] ?? a.action}
                    </span>
                    <time className="flex-none font-mono text-[11px] text-zinc-500" dateTime={a.created_at}>
                      {new Date(a.created_at).toLocaleString('tr-TR', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Istanbul' })}
                    </time>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>

        <Card title="Hızlı işlemler">
          <div className="flex flex-wrap gap-2">
            {can(profile, 'music') && <ButtonLink href="/admin/music/new" variant="primary">+ Yeni mix</ButtonLink>}
            {can(profile, 'site') && <ButtonLink href="/admin/site">Ana sayfayı düzenle</ButtonLink>}
            {can(profile, 'media') && <ButtonLink href="/admin/media">Görsel yükle</ButtonLink>}
            {can(profile, 'events') && <ButtonLink href="/admin/events/new">+ Etkinlik</ButtonLink>}
            {profile.role === 'manager' && <ButtonLink href="/admin/management/calendar">İçerik takvimi</ButtonLink>}
          </div>
        </Card>
      </div>
    </>
  );
}
