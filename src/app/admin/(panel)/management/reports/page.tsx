import { requireStaff } from '@/lib/auth';
import { createClient } from '@/lib/supabase/server';
import { PLATFORMS } from '@/lib/platforms';
import type { L10n } from '@/lib/types';
import { Card, PageTitle, Stat } from '@/components/admin/ui';
import { MonthPicker, SocialStatsForm } from './ReportControls';

export const metadata = { title: 'Aylık raporlar' };

interface Overview {
  visits: number; unique_visitors: number; clicks_total: number; clicks_by_platform: Record<string, number>;
  top_pages: { path: string; views: number }[]; top_mixes: { id: string; slug: string; title: L10n; views: number; clicks: number }[];
  referrers: { referrer_host: string; n: number }[];
}

function monthRange(ym: string) {
  const [y, m] = ym.split('-').map(Number);
  return { from: new Date(Date.UTC(y, m - 1, 1)), to: new Date(Date.UTC(y, m, 1)) };
}
const pct = (a: number, b: number) => (b ? `${a >= b ? '+' : ''}${Math.round(((a - b) / b) * 100)}%` : '—');

export default async function ReportsPage({ searchParams }: { searchParams: Promise<{ m?: string }> }) {
  const profile = await requireStaff('stats');
  const { m } = await searchParams;
  const month = m && /^\d{4}-\d{2}$/.test(m) ? m : new Date().toISOString().slice(0, 7);
  const { from, to } = monthRange(month);
  const prev = new Date(Date.UTC(from.getUTCFullYear(), from.getUTCMonth() - 1, 1));
  const supabase = await createClient();

  const [cur, before, social, content, releases] = await Promise.all([
    supabase.rpc('stats_overview', { p_from: from.toISOString(), p_to: to.toISOString() }),
    supabase.rpc('stats_overview', { p_from: prev.toISOString(), p_to: from.toISOString() }),
    supabase.from('social_stats').select('*').in('month', [`${month}-01`, prev.toISOString().slice(0, 10)]),
    profile.role === 'manager'
      ? supabase.from('content_items').select('kind, status, planned_date').gte('planned_date', from.toISOString().slice(0, 10)).lt('planned_date', to.toISOString().slice(0, 10))
      : Promise.resolve({ data: [] as { kind: string; status: string }[] }),
    supabase.from('mixes').select('id').eq('status', 'published').gte('release_date', from.toISOString().slice(0, 10)).lt('release_date', to.toISOString().slice(0, 10)),
  ]);
  const o = cur.data as Overview | null;
  const p = before.data as Overview | null;
  const socialRows = (social.data ?? []) as { platform: string; month: string; followers: number | null; posts: number | null; reach: number | null; notes: string | null }[];
  const thisSocial = socialRows.filter((r) => r.month.startsWith(month));
  const prevSocial = (pl: string) => socialRows.find((r) => r.platform === pl && !r.month.startsWith(month));
  const contentRows = (content.data ?? []) as { kind: string; status: string }[];
  const monthLabel = from.toLocaleDateString('tr-TR', { month: 'long', year: 'numeric', timeZone: 'UTC' });

  return (
    <>
      <PageTitle title={`Aylık rapor — ${monthLabel}`} description="Web sitesi ve platform verileri sitenin kendi kayıtlarından hesaplanır. Sosyal medya sayıları, platformlardan bakılarak elle girilir; tahmin yapılmaz."
        actions={<MonthPicker value={month} />} />
      {!o ? <p className="text-sm text-zinc-400">Veri alınamadı.</p> : (
        <div className="flex flex-col gap-6">
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            <Stat label="Web sitesi ziyareti" value={o.visits.toLocaleString('tr-TR')} hint={`Önceki aya göre ${pct(o.visits, p?.visits ?? 0)}`} />
            <Stat label="Tekil ziyaretçi (günlük tahmin)" value={o.unique_visitors.toLocaleString('tr-TR')} hint={`Önceki aya göre ${pct(o.unique_visitors, p?.unique_visitors ?? 0)}`} />
            <Stat label="Müzik platformu tıklaması" value={o.clicks_total.toLocaleString('tr-TR')} hint={`Önceki aya göre ${pct(o.clicks_total, p?.clicks_total ?? 0)}`} />
            <Stat label="Bu ay yayınlanan mix" value={(releases.data ?? []).length} />
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <Card title="Müzik platformu trafiği">
              {Object.keys(o.clicks_by_platform).length === 0 ? <p className="text-sm text-zinc-400">Bu ay tıklama yok.</p> : (
                <table className="w-full text-sm"><tbody className="divide-y divide-zinc-800">
                  {Object.entries(o.clicks_by_platform).sort((a, b) => b[1] - a[1]).map(([k, n]) => (
                    <tr key={k}><td className="py-2">{PLATFORMS[k as keyof typeof PLATFORMS]?.label ?? k}</td><td className="py-2 text-right font-mono">{n}</td>
                      <td className="py-2 text-right font-mono text-xs text-zinc-500">{pct(n, p?.clicks_by_platform?.[k] ?? 0)}</td></tr>
                  ))}
                </tbody></table>
              )}
            </Card>
            <Card title="İçerik performansı" description="En çok ilgi gören mixler">
              {o.top_mixes.length === 0 ? <p className="text-sm text-zinc-400">Bu ay veri yok.</p> : (
                <table className="w-full text-sm"><tbody className="divide-y divide-zinc-800">
                  {o.top_mixes.map((x) => <tr key={x.id}><td className="py-2">{x.title?.en || x.slug}</td><td className="py-2 text-right font-mono text-xs">{x.views} görüntülenme · {x.clicks} tıklama</td></tr>)}
                </tbody></table>
              )}
            </Card>
            <Card title="En çok ziyaret edilen sayfalar">
              {o.top_pages.length === 0 ? <p className="text-sm text-zinc-400">Bu ay veri yok.</p> : (
                <table className="w-full text-sm"><tbody className="divide-y divide-zinc-800">
                  {o.top_pages.map((x) => <tr key={x.path}><td className="py-2 font-mono text-xs">{x.path}</td><td className="py-2 text-right font-mono">{x.views}</td></tr>)}
                </tbody></table>
              )}
            </Card>
            <Card title="Ziyaretçi kaynakları (kitle gelişimi)">
              {o.referrers.length === 0 ? <p className="text-sm text-zinc-400">Dış kaynaklı ziyaret kaydı yok.</p> : (
                <table className="w-full text-sm"><tbody className="divide-y divide-zinc-800">
                  {o.referrers.map((x) => <tr key={x.referrer_host}><td className="py-2">{x.referrer_host}</td><td className="py-2 text-right font-mono">{x.n}</td></tr>)}
                </tbody></table>
              )}
            </Card>
          </div>

          {profile.role === 'manager' && (
            <Card title="İçerik üretimi" description="Bu ay planlanan içeriklerin durumu">
              {contentRows.length === 0 ? <p className="text-sm text-zinc-400">Bu ay için planlanmış içerik yok.</p> : (
                <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                  {(['IDEA', 'IN_PRODUCTION', 'READY', 'PUBLISHED'] as const).map((s) => (
                    <Stat key={s} label={{ IDEA: 'Fikir', IN_PRODUCTION: 'Yapımda', READY: 'Hazır', PUBLISHED: 'Yayınlandı' }[s]} value={contentRows.filter((c) => c.status === s).length} />
                  ))}
                </div>
              )}
            </Card>
          )}

          <Card title="Sosyal medya istatistikleri" description="Platformların kendi analiz ekranlarından alınan gerçek sayılar. Girilmeyen değerler boş gösterilir.">
            {thisSocial.length === 0 ? <p className="mb-4 text-sm text-zinc-400">Bu ay için girilmiş veri yok.</p> : (
              <div className="mb-6 overflow-x-auto">
                <table className="w-full min-w-[520px] text-sm">
                  <thead className="text-left text-xs text-zinc-400"><tr><th className="py-2">Platform</th><th className="py-2 text-right">Takipçi</th><th className="py-2 text-right">Değişim</th><th className="py-2 text-right">Paylaşım</th><th className="py-2 text-right">Erişim</th></tr></thead>
                  <tbody className="divide-y divide-zinc-800">
                    {thisSocial.map((r) => {
                      const pr = prevSocial(r.platform);
                      return (
                        <tr key={r.platform}>
                          <td className="py-2">{r.platform}</td>
                          <td className="py-2 text-right font-mono">{r.followers?.toLocaleString('tr-TR') ?? '—'}</td>
                          <td className="py-2 text-right font-mono text-xs text-zinc-400">{r.followers != null && pr?.followers != null ? `${r.followers - pr.followers >= 0 ? '+' : ''}${(r.followers - pr.followers).toLocaleString('tr-TR')}` : '—'}</td>
                          <td className="py-2 text-right font-mono">{r.posts ?? '—'}</td>
                          <td className="py-2 text-right font-mono">{r.reach?.toLocaleString('tr-TR') ?? '—'}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
            {profile.role === 'manager' && <SocialStatsForm month={month} />}
          </Card>
          <p className="text-xs text-zinc-500">Yazdırmak veya PDF olarak kaydetmek için tarayıcınızın Yazdır komutunu kullanabilirsiniz.</p>
        </div>
      )}
    </>
  );
}
