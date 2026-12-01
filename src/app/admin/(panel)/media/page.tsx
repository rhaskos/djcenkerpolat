import { requireStaff } from '@/lib/auth';
import { createClient } from '@/lib/supabase/server';
import type { MediaAsset } from '@/lib/types';
import { PageTitle } from '@/components/admin/ui';
import { getUsedUrls } from '@/lib/media-usage';
import { MediaLibrary } from './MediaLibrary';

export const metadata = { title: 'Medya kütüphanesi' };

export default async function MediaPage() {
  await requireStaff('media');
  const supabase = await createClient();
  const [{ data }, used] = await Promise.all([
    supabase.from('media_assets').select('*').order('created_at', { ascending: false }).limit(1000),
    getUsedUrls(),
  ]);
  const assets = ((data ?? []) as MediaAsset[]).map((a) => ({ ...a, in_use: used.has(a.public_url) }));
  return (
    <>
      <PageTitle title="Medya kütüphanesi" description="Fotoğraflar, performans videoları, kısa videolar, kapaklar, tanıtım görselleri ve basın fotoğrafları. Görseller yüklenirken otomatik olarak WebP’ye dönüştürülür ve boyutlandırılır." />
      <MediaLibrary assets={assets} />
    </>
  );
}
