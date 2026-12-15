import { requireStaff, can } from '@/lib/auth';
import { getDraft, getUnpublishedKeys } from '@/lib/settings';
import { createClient } from '@/lib/supabase/server';
import { PageTitle } from '@/components/admin/ui';
import { HomepageEditor } from './HomepageEditor';

export const metadata = { title: 'Görsel site düzenleyici' };

export default async function SiteEditorPage() {
  const profile = await requireStaff('site');
  const supabase = await createClient();
  const [homepage, brand, unpublished, { data: mixes }] = await Promise.all([
    getDraft('homepage'),
    getDraft('brand'),
    getUnpublishedKeys(),
    supabase.from('mixes').select('id, title, status').order('created_at', { ascending: false }),
  ]);
  return (
    <>
      <PageTitle title="Ana sayfa" description="Hero görseli/videosu, metinler, öne çıkan mix ve bölümlerin sırası. Değişiklikler önce taslak olarak kaydedilir, önizlenir ve sonra yayınlanır." />
      <HomepageEditor initial={homepage} artistName={brand.artist_name}
        unpublished={unpublished.includes('homepage')} canPublish={can(profile, 'publish')}
        mixes={(mixes ?? []).map((m: Record<string, any>) => ({ id: m.id as string, title: (m.title as { en?: string })?.en ?? '', status: m.status as string }))} />
    </>
  );
}
