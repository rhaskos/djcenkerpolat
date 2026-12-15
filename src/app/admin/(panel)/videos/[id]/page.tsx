import { notFound } from 'next/navigation';
import { requireStaff } from '@/lib/auth';
import { createClient } from '@/lib/supabase/server';
import type { Video } from '@/lib/types';
import { PageTitle } from '@/components/admin/ui';
import { VideoForm } from './VideoForm';

export const metadata = { title: 'Video düzenle' };

export default async function VideoEdit({ params }: { params: Promise<{ id: string }> }) {
  await requireStaff('videos');
  const { id } = await params;
  let video: Video | null = null;
  if (id !== 'new') {
    const supabase = await createClient();
    const { data } = await supabase.from('videos').select('*').eq('id', id).maybeSingle();
    if (!data) notFound();
    video = data as Video;
  }
  return (
    <>
      <PageTitle back={{ href: '/admin/videos', label: 'Videolar' }} title={video ? video.title.en || 'Video' : 'Yeni video'} />
      <VideoForm video={video} />
    </>
  );
}
