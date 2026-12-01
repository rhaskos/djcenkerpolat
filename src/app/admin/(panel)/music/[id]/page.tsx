import { notFound } from 'next/navigation';
import { requireStaff, can } from '@/lib/auth';
import { createClient } from '@/lib/supabase/server';
import type { Genre, Mix } from '@/lib/types';
import { PageTitle } from '@/components/admin/ui';
import { MixForm } from './MixForm';

export const metadata = { title: 'Mix düzenle' };

export default async function MixEditPage({ params }: { params: Promise<{ id: string }> }) {
  const profile = await requireStaff('music');
  const { id } = await params;
  const supabase = await createClient();
  const { data: genres } = await supabase.from('genres').select('*').order('sort');
  let mix: (Mix & { artwork_media_id: string | null }) | null = null;
  if (id !== 'new') {
    const { data } = await supabase.from('mixes').select('*').eq('id', id).maybeSingle();
    if (!data) notFound();
    mix = data as Mix & { artwork_media_id: string | null };
  }
  return (
    <>
      <PageTitle back={{ href: '/admin/music', label: 'Müzik' }} title={mix ? mix.title.en || mix.title.tr || 'Mix' : 'Yeni mix'} />
      <MixForm mix={mix} genres={(genres ?? []) as Genre[]} canPublish={can(profile, 'publish')} isManager={profile.role === 'manager'} />
    </>
  );
}
