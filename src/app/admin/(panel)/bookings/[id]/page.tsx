import { notFound } from 'next/navigation';
import { requireStaff } from '@/lib/auth';
import { createClient } from '@/lib/supabase/server';
import type { Booking } from '@/lib/types';
import { Card, PageTitle } from '@/components/admin/ui';
import { BookingControls } from './BookingControls';

export const metadata = { title: 'Booking talebi' };

export default async function BookingDetail({ params }: { params: Promise<{ id: string }> }) {
  const profile = await requireStaff('bookings');
  const { id } = await params;
  const supabase = await createClient();
  const [{ data }, { data: notes }] = await Promise.all([
    supabase.from('bookings').select('*').eq('id', id).maybeSingle(),
    supabase.from('booking_notes').select('id, body, created_at, profiles(full_name, email)').eq('booking_id', id).order('created_at'),
  ]);
  if (!data) notFound();
  const b = data as Booking;
  const rows: [string, string | null][] = [
    ['E-posta', b.email], ['Telefon', b.phone], ['Şirket / mekân', b.organization], ['Etkinlik türü', b.event_type],
    ['Etkinlik tarihi', b.event_date], ['Mekân', b.venue], ['Şehir', b.city], ['Ülke', b.country], ['Bütçe', b.budget],
    ['Form dili', b.locale?.toUpperCase() ?? null],
  ];

  return (
    <>
      <PageTitle back={{ href: '/admin/bookings', label: 'Booking talepleri' }} title={b.name}
        description={`Alındı: ${new Date(b.created_at).toLocaleString('tr-TR', { timeZone: 'Europe/Istanbul' })}`} />
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="flex flex-col gap-6">
          <Card title="Mesaj"><p className="whitespace-pre-line text-sm leading-relaxed text-zinc-200">{b.message}</p></Card>
          <Card title="Ayrıntılar">
            <dl className="grid gap-x-6 gap-y-3 text-sm sm:grid-cols-2">
              {rows.filter(([, v]) => v).map(([k, v]) => (
                <div key={k} className="flex flex-col gap-0.5"><dt className="text-xs text-zinc-500">{k}</dt>
                  <dd>{k === 'E-posta' ? <a href={`mailto:${v}`} className="text-[#C39A73] hover:underline">{v}</a> : v}</dd></div>
              ))}
            </dl>
          </Card>
        </div>
        <BookingControls id={b.id} status={b.status} isManager={profile.role === 'manager'} email={b.email}
          notes={(notes ?? []).map((n: Record<string, any>) => ({ id: n.id as string, body: n.body as string, created_at: n.created_at as string,
            author: ((n.profiles as { full_name?: string; email?: string } | null)?.full_name ?? (n.profiles as { email?: string } | null)?.email) ?? '—' }))} />
      </div>
    </>
  );
}
