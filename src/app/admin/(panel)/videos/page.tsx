import Link from 'next/link';
import { requireStaff } from '@/lib/auth';
import { createClient } from '@/lib/supabase/server';
import { youtubeId } from '@/lib/platforms';
import type { Video } from '@/lib/types';
import { Badge, ButtonLink, EmptyState, PageTitle } from '@/components/admin/ui';

export const metadata = { title: 'Videolar' };
const CATEGORY_TR = { performance: 'DJ performansı', studio: 'Stüdyo seansı', promo: 'Tanıtım', music_video: 'Klip', short: 'Kısa video' } as const;

export default async function VideosAdmin() {
  await requireStaff('videos');
  const supabase = await createClient();
  const { data } = await supabase.from('videos').select('*').order('sort').order('created_at', { ascending: false });
  const videos = (data ?? []) as Video[];
  return (
    <>
      <PageTitle title="Videolar" description="DJ performansları, stüdyo seansları, tanıtım videoları, klipler ve kısa videolar."
        actions={<ButtonLink href="/admin/videos/new" variant="primary">+ Video ekle</ButtonLink>} />
      {videos.length === 0 ? (
        <EmptyState title="Henüz video yok" description="YouTube bağlantısı ekleyin veya video dosyası yükleyin." action={<ButtonLink href="/admin/videos/new" variant="primary">+ Video ekle</ButtonLink>} />
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {videos.map((v) => {
            const id = youtubeId(v.youtube_url);
            const thumb = v.thumbnail_url || (id ? `https://i.ytimg.com/vi/${id}/hqdefault.jpg` : null);
            return (
              <li key={v.id}>
                <Link href={`/admin/videos/${v.id}`} className="group flex flex-col gap-2 rounded-xl border border-zinc-800 p-3 hover:border-zinc-600">
                  <span className="relative block aspect-video overflow-hidden rounded-lg bg-zinc-900">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    {thumb && <img src={thumb} alt="" className="h-full w-full object-cover" loading="lazy" />}
                  </span>
                  <span className="text-sm font-medium group-hover:text-[#C39A73]">{v.title.en || v.title.tr}</span>
                  <span className="flex flex-wrap gap-1">
                    <Badge>{CATEGORY_TR[v.category]}</Badge>
                    <Badge tone={v.status === 'published' ? 'success' : 'neutral'}>{v.status === 'published' ? 'Yayında' : 'Taslak'}</Badge>
                    {v.is_featured && <Badge tone="accent">Öne çıkan</Badge>}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
