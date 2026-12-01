import { requireStaff } from '@/lib/auth';
import { createClient } from '@/lib/supabase/server';
import type { Genre } from '@/lib/types';
import { PageTitle } from '@/components/admin/ui';
import { SeriesEditor } from './SeriesEditor';

export const metadata = { title: 'Müzik serileri' };

export default async function SeriesPage() {
  await requireStaff('site');
  const supabase = await createClient();
  const { data } = await supabase.from('genres').select('*').order('sort');
  return (
    <>
      <PageTitle back={{ href: '/admin/music', label: 'Müzik' }} title="Müzik serileri"
        description="Deep Frequency, Afro Journey ve Turkish Reimagined serilerinin adı, açıklaması ve kapak görseli." />
      <SeriesEditor genres={(data ?? []) as Genre[]} />
    </>
  );
}
