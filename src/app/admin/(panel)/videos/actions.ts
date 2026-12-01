'use server';
import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';
import { assertPerm } from '@/lib/auth';
import { isValidPlatformUrl } from '@/lib/platforms';
import type { L10n, VideoCategory } from '@/lib/types';

export type Result = { ok: boolean; error?: string; id?: string };
const CATS: VideoCategory[] = ['performance', 'studio', 'promo', 'music_video', 'short'];

export interface VideoInput {
  id?: string; title: L10n; description: L10n; category: VideoCategory; youtube_url: string | null; video_url: string | null;
  thumbnail_url: string | null; status: 'draft' | 'published'; is_featured: boolean; sort: number; published_at: string | null;
}

const l10n = (v: L10n | undefined, max: number): L10n => ({ en: (v?.en ?? '').trim().slice(0, max), tr: (v?.tr ?? '').trim().slice(0, max) });
const revalidate = () => { revalidatePath('/admin/videos'); revalidatePath('/[locale]', 'page'); revalidatePath('/[locale]/video', 'page'); };

export async function saveVideo(input: VideoInput): Promise<Result> {
  try {
    await assertPerm('videos');
    const title = l10n(input.title, 200);
    if (!title.en && !title.tr) return { ok: false, error: 'Başlık zorunlu.' };
    const yt = input.youtube_url?.trim() || null;
    if (yt && !isValidPlatformUrl('youtube', yt)) return { ok: false, error: 'Geçerli bir YouTube bağlantısı girin.' };
    if (!yt && !input.video_url) return { ok: false, error: 'Bir YouTube bağlantısı girin veya video dosyası yükleyin.' };
    const row = {
      title, description: l10n(input.description, 3000), category: CATS.includes(input.category) ? input.category : 'performance',
      youtube_url: yt, video_url: input.video_url || null, thumbnail_url: input.thumbnail_url || null,
      status: input.status === 'published' ? 'published' : 'draft', is_featured: Boolean(input.is_featured),
      sort: Math.round(input.sort || 0), published_at: input.published_at || null,
    };
    const supabase = await createClient();
    if (input.id) {
      const { error } = await supabase.from('videos').update(row).eq('id', input.id);
      if (error) throw error;
      revalidate();
      return { ok: true, id: input.id };
    }
    const { data, error } = await supabase.from('videos').insert(row).select('id').single();
    if (error) throw error;
    revalidate();
    return { ok: true, id: data.id };
  } catch (e) {
    return { ok: false, error: (e as { message?: string })?.message ?? 'Kaydedilemedi.' };
  }
}

export async function deleteVideo(id: string): Promise<Result> {
  try {
    await assertPerm('videos');
    const supabase = await createClient();
    const { error } = await supabase.from('videos').delete().eq('id', id);
    if (error) throw error;
    revalidate();
    return { ok: true };
  } catch (e) {
    return { ok: false, error: (e as { message?: string })?.message ?? 'Silinemedi.' };
  }
}
