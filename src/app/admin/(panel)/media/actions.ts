'use server';
import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';
import { assertPerm } from '@/lib/auth';
import type { L10n, MediaCategory } from '@/lib/types';
import { getUsedUrls } from '@/lib/media-usage';

export type Result = { ok: boolean; error?: string };

export async function updateMedia(id: string, patch: { title?: string; alt?: L10n; category?: MediaCategory; focal_x?: number; focal_y?: number }): Promise<Result> {
  try {
    await assertPerm('media');
    const supabase = await createClient();
    const { error } = await supabase.from('media_assets').update({
      ...(patch.title !== undefined && { title: patch.title.slice(0, 160) }),
      ...(patch.alt && { alt: { en: patch.alt.en?.slice(0, 300) ?? '', tr: patch.alt.tr?.slice(0, 300) ?? '' } }),
      ...(patch.category && { category: patch.category }),
      ...(patch.focal_x !== undefined && { focal_x: Math.max(0, Math.min(100, patch.focal_x)) }),
      ...(patch.focal_y !== undefined && { focal_y: Math.max(0, Math.min(100, patch.focal_y)) }),
    }).eq('id', id);
    if (error) throw new Error(error.message);
    revalidatePath('/admin/media');
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : 'Hata' };
  }
}

export async function deleteMedia(id: string, force = false): Promise<Result & { inUse?: boolean }> {
  try {
    await assertPerm('media');
    const supabase = await createClient();
    const { data: asset } = await supabase.from('media_assets').select('path, public_url').eq('id', id).single();
    if (!asset) throw new Error('Dosya bulunamadı.');
    if (!force && (await getUsedUrls()).has(asset.public_url)) {
      return { ok: false, inUse: true, error: 'Bu dosya sitede kullanılıyor. Önce kullanıldığı yerden kaldırın.' };
    }
    const { error: sErr } = await supabase.storage.from('media').remove([asset.path]);
    if (sErr) throw new Error(sErr.message);
    const { error } = await supabase.from('media_assets').delete().eq('id', id);
    if (error) throw new Error(error.message);
    revalidatePath('/admin/media');
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : 'Silinemedi.' };
  }
}
