import Link from 'next/link';
import { requireStaff } from '@/lib/auth';
import { createClient } from '@/lib/supabase/server';
import type { Booking } from '@/lib/types';
import { Badge, EmptyState, PageTitle, STATUS_TR } from '@/components/admin/ui';

export const metadata = { title: 'Booking talepleri' };
const FILTERS = ['', 'new', 'in_review', 'negotiating', 'confirmed', 'declined', 'archived'];

export default async function BookingsAdmin({ searchParams }: { searchParams: Promise<{ s?: string }> }) {
  await requireStaff('bookings');
  const { s } = await searchParams;
  const supabase = await createClient();
  let q = supabase.from('bookings').select('*').order('created_at', { ascending: false }).limit(500);
  if (s && FILTERS.includes(s)) q = q.eq('status', s);
  else q = q.neq('status', 'archived');
  const { data } = await q;
  const list = (data ?? []) as Booking[];

  return (
    <>
      <PageTitle title="Booking talepleri" description="Sitedeki booking formundan gelen talepler. Durumu güncelleyin ve ekip için dahili not ekleyin." />
      <div className="mb-5 flex flex-wrap gap-2">
        {FILTERS.map((f) => (
          <Link key={f || 'active'} href={f ? `/admin/bookings?s=${f}` : '/admin/bookings'}
            className={`rounded-full px-3 py-1.5 text-xs ${(s ?? '') === f ? 'bg-zinc-100 text-zinc-950' : 'bg-zinc-900 text-zinc-400 hover:text-zinc-100'}`}>
            {f ? STATUS_TR[f] : 'Aktif'}
          </Link>
        ))}
      </div>
      {list.length === 0 ? (
        <EmptyState title="Talep yok" description="Yeni talepler geldiğinde burada ve genel bakışta görünür." />
      ) : (
        <div className="overflow-x-auto rounded-xl border border-zinc-800">
          <table className="w-full min-w-[760px] text-sm">
            <thead className="bg-zinc-900 text-left text-xs text-zinc-400"><tr>
              <th className="p-3 font-medium">Gönderen</th><th className="p-3 font-medium">Etkinlik</th><th className="p-3 font-medium">Tarih / yer</th><th className="p-3 font-medium">Durum</th><th className="p-3 font-medium">Alındı</th>
            </tr></thead>
            <tbody className="divide-y divide-zinc-800">
              {list.map((b) => (
                <tr key={b.id} className={`hover:bg-zinc-900/60 ${b.status === 'new' ? 'font-medium' : ''}`}>
                  <td className="p-3"><Link href={`/admin/bookings/${b.id}`} className="flex flex-col hover:text-[#C39A73]"><span>{b.name}</span><span className="text-xs font-normal text-zinc-500">{b.organization ?? b.email}</span></Link></td>
                  <td className="p-3 text-zinc-300">{b.event_type ?? '—'}</td>
                  <td className="p-3 text-zinc-300">{[b.event_date, b.city, b.country].filter(Boolean).join(' · ') || '—'}</td>
                  <td className="p-3"><Badge tone={b.status === 'new' ? 'accent' : b.status === 'confirmed' ? 'success' : b.status === 'declined' ? 'danger' : 'neutral'}>{STATUS_TR[b.status]}</Badge></td>
                  <td className="p-3 font-mono text-xs text-zinc-400">{new Date(b.created_at).toLocaleDateString('tr-TR', { timeZone: 'Europe/Istanbul' })}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
