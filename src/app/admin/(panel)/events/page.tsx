import Link from 'next/link';
import { requireStaff } from '@/lib/auth';
import { createClient } from '@/lib/supabase/server';
import type { EventRow } from '@/lib/types';
import { Badge, ButtonLink, EmptyState, Notice, PageTitle, STATUS_TR } from '@/components/admin/ui';

export const metadata = { title: 'Etkinlikler' };

export default async function EventsAdmin() {
  await requireStaff('events');
  const supabase = await createClient();
  const { data } = await supabase.from('events').select('*').order('starts_at', { ascending: false });
  const events = (data ?? []) as EventRow[];
  const now = Date.now();
  const fmt = (iso: string) => new Date(iso).toLocaleString('tr-TR', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Istanbul' });

  return (
    <>
      <PageTitle title="Etkinlikler" description="Yalnızca gerçekleşmiş veya onaylanmış etkinlikleri ekleyin. Geçmiş tarihler sitede otomatik olarak “Geçmiş” bölümüne taşınır."
        actions={<ButtonLink href="/admin/events/new" variant="primary">+ Etkinlik ekle</ButtonLink>} />
      <div className="mb-5"><Notice tone="info">Etkinlikler “Sitede göster” açılana kadar yalnızca bu panelde görünür.</Notice></div>
      {events.length === 0 ? (
        <EmptyState title="Henüz etkinlik yok" description="Sitede “Henüz duyurulan tarih yok” mesajı ve booking bağlantısı gösterilir." />
      ) : (
        <div className="overflow-x-auto rounded-xl border border-zinc-800">
          <table className="w-full min-w-[720px] text-sm">
            <thead className="bg-zinc-900 text-left text-xs text-zinc-400"><tr>
              <th className="p-3 font-medium">Tarih</th><th className="p-3 font-medium">Etkinlik</th><th className="p-3 font-medium">Mekân</th><th className="p-3 font-medium">Durum</th>
            </tr></thead>
            <tbody className="divide-y divide-zinc-800">
              {events.map((e) => (
                <tr key={e.id} className={`hover:bg-zinc-900/60 ${new Date(e.starts_at).getTime() < now ? 'text-zinc-500' : ''}`}>
                  <td className="p-3 font-mono text-xs">{fmt(e.starts_at)}</td>
                  <td className="p-3"><Link href={`/admin/events/${e.id}`} className="font-medium hover:text-[#C39A73]">{e.name}</Link></td>
                  <td className="p-3">{e.venue} · {e.city}, {e.country}</td>
                  <td className="p-3"><span className="flex flex-wrap gap-1">
                    <Badge tone={e.published ? 'success' : 'neutral'}>{e.published ? 'Sitede' : 'Gizli'}</Badge>
                    {e.status !== 'announced' && <Badge tone="warning">{STATUS_TR[e.status]}</Badge>}
                    {new Date(e.starts_at).getTime() < now && <Badge>Geçmiş</Badge>}
                  </span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
