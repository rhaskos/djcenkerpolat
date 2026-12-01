'use server';
import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';
import { getCurrentProfile, requireManager } from '@/lib/auth';
import { isValidPlatformUrl } from '@/lib/platforms';
import { PLATFORM_KEYS, type ContentItem, type ContentStatus, type Goal, type PlatformLinks, type Release, type ReleaseStatus } from '@/lib/types';

export type Result = { ok: boolean; error?: string; id?: string };
const err = (e: unknown): Result => ({ ok: false, error: (e as { message?: string })?.message ?? 'Hata' });
const CONTENT_STATUS: ContentStatus[] = ['IDEA', 'IN_PRODUCTION', 'READY', 'PUBLISHED'];
const RELEASE_STATUS: ReleaseStatus[] = ['PLANNED', 'IN_PRODUCTION', 'READY', 'RELEASED'];
const date = (v: string | null | undefined) => (v && /^\d{4}-\d{2}-\d{2}$/.test(v) ? v : null);

/* ---------- Content calendar ---------- */
export async function saveContent(input: Partial<ContentItem> & { title: string }): Promise<Result> {
  try {
    const profile = await getCurrentProfile();
    if (!profile || profile.role === 'pending') throw new Error('Yetki yok');
    const supabase = await createClient();
    const base = {
      status: CONTENT_STATUS.includes(input.status as ContentStatus) ? input.status : 'IDEA',
      caption: input.caption?.slice(0, 5000) || null,
      notes: input.notes?.slice(0, 5000) || null,
    };
    // Managers edit everything; an artist may only update status, caption and notes of assigned items (RLS)
    const row = profile.role === 'manager' ? {
      ...base,
      title: input.title.trim().slice(0, 200),
      kind: ['video', 'short', 'photo', 'release', 'post', 'other'].includes(input.kind ?? '') ? input.kind : 'other',
      planned_date: date(input.planned_date),
      platform: input.platform?.slice(0, 60) || null,
      assignee_id: input.assignee_id || null,
    } : base;
    if (profile.role === 'manager' && !input.title.trim()) return { ok: false, error: 'Başlık zorunlu.' };
    if (input.id) {
      const { error } = await supabase.from('content_items').update(row).eq('id', input.id);
      if (error) throw error;
    } else {
      if (profile.role !== 'manager') throw new Error('Yalnızca yönetici yeni içerik ekleyebilir.');
      const { error } = await supabase.from('content_items').insert(row);
      if (error) throw error;
    }
    revalidatePath('/admin/management/calendar');
    return { ok: true };
  } catch (e) { return err(e); }
}

export async function deleteContent(id: string): Promise<Result> {
  try {
    await requireManager();
    const supabase = await createClient();
    const { error } = await supabase.from('content_items').delete().eq('id', id);
    if (error) throw error;
    revalidatePath('/admin/management/calendar');
    return { ok: true };
  } catch (e) { return err(e); }
}

/* ---------- Release planner ---------- */
export async function saveRelease(input: Partial<Release> & { title: string }): Promise<Result> {
  try {
    await requireManager();
    if (!input.title.trim()) return { ok: false, error: 'Başlık zorunlu.' };
    const links: PlatformLinks = {};
    for (const p of PLATFORM_KEYS) {
      const u = input.links?.[p]?.trim();
      if (u) { if (!isValidPlatformUrl(p, u)) return { ok: false, error: `Geçersiz bağlantı: ${p}` }; links[p] = u; }
    }
    const row = {
      title: input.title.trim().slice(0, 200), genre_id: input.genre_id || null, cover_url: input.cover_url || null,
      planned_date: date(input.planned_date), links, description: input.description?.slice(0, 5000) || null,
      status: RELEASE_STATUS.includes(input.status as ReleaseStatus) ? input.status : 'PLANNED', mix_id: input.mix_id || null,
    };
    const supabase = await createClient();
    const { error } = input.id ? await supabase.from('releases').update(row).eq('id', input.id) : await supabase.from('releases').insert(row);
    if (error) throw error;
    revalidatePath('/admin/management/releases');
    return { ok: true };
  } catch (e) { return err(e); }
}

export async function deleteRelease(id: string): Promise<Result> {
  try {
    await requireManager();
    const supabase = await createClient();
    const { error } = await supabase.from('releases').delete().eq('id', id);
    if (error) throw error;
    revalidatePath('/admin/management/releases');
    return { ok: true };
  } catch (e) { return err(e); }
}

/* ---------- Career goals ---------- */
export async function saveGoal(input: Partial<Goal> & { title: string }): Promise<Result> {
  try {
    await requireManager();
    if (!input.title.trim()) return { ok: false, error: 'Hedef başlığı zorunlu.' };
    const milestones = (input.milestones ?? []).filter((m) => m.title.trim()).slice(0, 50).map((m) => ({ title: m.title.trim().slice(0, 200), done: Boolean(m.done) }));
    const progress = Math.max(0, Math.min(100, Math.round(input.progress ?? 0)));
    const completed = progress === 100;
    const row = {
      title: input.title.trim().slice(0, 200), description: input.description?.slice(0, 3000) || null,
      category: input.category?.slice(0, 60) || 'career', target_date: date(input.target_date), progress, milestones,
      completed_at: completed ? input.completed_at ?? new Date().toISOString() : null, sort: input.sort ?? 0,
    };
    const supabase = await createClient();
    const { error } = input.id ? await supabase.from('goals').update(row).eq('id', input.id) : await supabase.from('goals').insert(row);
    if (error) throw error;
    revalidatePath('/admin/management/goals');
    return { ok: true };
  } catch (e) { return err(e); }
}

export async function deleteGoal(id: string): Promise<Result> {
  try {
    await requireManager();
    const supabase = await createClient();
    const { error } = await supabase.from('goals').delete().eq('id', id);
    if (error) throw error;
    revalidatePath('/admin/management/goals');
    return { ok: true };
  } catch (e) { return err(e); }
}

/* ---------- Manually entered social statistics ---------- */
export async function saveSocialStat(input: { month: string; platform: string; followers: number | null; posts: number | null; reach: number | null; notes: string }): Promise<Result> {
  try {
    const me = await requireManager();
    if (!/^\d{4}-\d{2}$/.test(input.month)) return { ok: false, error: 'Ay geçersiz.' };
    const n = (v: number | null) => (v === null || Number.isNaN(v) ? null : Math.max(0, Math.round(v)));
    const supabase = await createClient();
    const { error } = await supabase.from('social_stats').upsert({
      month: `${input.month}-01`, platform: input.platform.slice(0, 40), followers: n(input.followers), posts: n(input.posts),
      reach: n(input.reach), notes: input.notes.slice(0, 1000) || null, created_by: me.id,
    }, { onConflict: 'month,platform' });
    if (error) throw error;
    revalidatePath('/admin/management/reports');
    return { ok: true };
  } catch (e) { return err(e); }
}
