import { notFound } from 'next/navigation';
import { requireStaff } from '@/lib/auth';
import { createClient } from '@/lib/supabase/server';
import type { EventRow } from '@/lib/types';
import { PageTitle } from '@/components/admin/ui';
import { EventForm } from './EventForm';

export const metadata = { title: 'Etkinlik' };

export default async function EventEdit({ params }: { params: Promise<{ id: string }> }) {
  await requireStaff('events');
  const { id } = await params;
  let event: EventRow | null = null;
  if (id !== 'new') {
    const supabase = await createClient();
    const { data } = await supabase.from('events').select('*').eq('id', id).maybeSingle();
    if (!data) notFound();
    event = data as EventRow;
  }
  return (
    <>
      <PageTitle back={{ href: '/admin/events', label: 'Etkinlikler' }} title={event?.name ?? 'Yeni etkinlik'} />
      <EventForm event={event} />
    </>
  );
}
