import { requireManager } from '@/lib/auth';
import { createClient } from '@/lib/supabase/server';
import type { Genre, Release } from '@/lib/types';
import { PageTitle } from '@/components/admin/ui';
import { ReleasePlanner } from './ReleasePlanner';

export const metadata = { title: 'Yayın planlayıcı' };

export default async function ReleasesPage() {
  await requireManager();
  const supabase = await createClient();
  const [{ data: releases }, { data: genres }, { data: mixes }] = await Promise.all([
    supabase.from('releases').select('*').order('planned_date', { ascending: true, nullsFirst: false }),
    supabase.from('genres').select('*').order('sort'),
    supabase.from('mixes').select('id, title').order('created_at', { ascending: false }),
  ]);
  return (
    <>
      <PageTitle title="Yayın planlayıcı" description="Gelecek mix ve remix yayınlarını planlayın. Bir yayın hazır olduğunda “Müzik” bölümünde sitede yayınlanacak mixe bağlayın." />
      <ReleasePlanner releases={(releases ?? []) as Release[]} genres={(genres ?? []) as Genre[]}
        mixes={(mixes ?? []).map((m: Record<string, any>) => ({ id: m.id as string, title: (m.title as { en?: string })?.en ?? '' }))} />
    </>
  );
}
