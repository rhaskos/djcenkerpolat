import { requireStaff } from '@/lib/auth';
import { createClient } from '@/lib/supabase/server';
import type { Goal } from '@/lib/types';
import { PageTitle } from '@/components/admin/ui';
import { GoalsBoard } from './GoalsBoard';

export const metadata = { title: 'Kariyer hedefleri' };

export default async function GoalsPage() {
  const profile = await requireStaff('stats');
  const supabase = await createClient();
  const { data } = await supabase.from('goals').select('*').order('completed_at', { ascending: true, nullsFirst: true }).order('sort').order('target_date');
  return (
    <>
      <PageTitle title="Kariyer hedefleri" description="Hedefler, kilometre taşları ve ilerleme. Tamamlanan hedefler arşivde kalır." />
      <GoalsBoard goals={(data ?? []) as Goal[]} isManager={profile.role === 'manager'} />
    </>
  );
}
