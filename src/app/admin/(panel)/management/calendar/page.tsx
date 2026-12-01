import { requireStaff } from '@/lib/auth';
import { createClient } from '@/lib/supabase/server';
import type { ContentItem, Profile } from '@/lib/types';
import { PageTitle } from '@/components/admin/ui';
import { ContentBoard } from './ContentBoard';

export const metadata = { title: 'İçerik takvimi' };

export default async function CalendarPage() {
  const profile = await requireStaff('calendar');
  const supabase = await createClient();
  const [{ data: items }, { data: people }] = await Promise.all([
    supabase.from('content_items').select('*').order('planned_date', { ascending: true, nullsFirst: false }),
    supabase.from('profiles').select('id, full_name, email, role').neq('role', 'pending'),
  ]);
  return (
    <>
      <PageTitle title="İçerik takvimi"
        description={profile.role === 'manager'
          ? 'Video, fotoğraf çekimi, yayın ve paylaşım planı. Fikirden yayına kadar her içeriğin durumunu takip edin.'
          : 'Size atanan içerikler. Durumu ve açıklama metnini güncelleyebilirsiniz.'} />
      <ContentBoard items={(items ?? []) as ContentItem[]} people={(people ?? []) as Profile[]} isManager={profile.role === 'manager'} />
    </>
  );
}
