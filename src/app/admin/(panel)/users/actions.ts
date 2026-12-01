'use server';
import { revalidatePath } from 'next/cache';
import { createClient, createServiceClient } from '@/lib/supabase/server';
import { requireManager, getCurrentProfile } from '@/lib/auth';
import { PERMISSION_KEYS, type PermissionKey, type Role } from '@/lib/types';

export type Result = { ok: boolean; error?: string };

/** Sensible starting permissions for the artist role. */
const DEFAULT_ARTIST_PERMS: Partial<Record<PermissionKey, boolean>> = {
  music: true, profile: true, stats: true, calendar: true, media: false, publish: false,
};

function cleanPerms(p: Partial<Record<PermissionKey, boolean>>) {
  const out: Partial<Record<PermissionKey, boolean>> = {};
  for (const k of PERMISSION_KEYS) out[k] = Boolean(p[k]);
  return out;
}

export async function updateUser(id: string, role: Role, permissions: Partial<Record<PermissionKey, boolean>>): Promise<Result> {
  try {
    await requireManager();
    if (!['manager', 'artist', 'pending'].includes(role)) throw new Error('Geçersiz rol');
    const supabase = await createClient();
    const { error } = await supabase.from('profiles').update({ role, permissions: cleanPerms(permissions) }).eq('id', id);
    if (error) throw new Error(error.message.includes('At least one manager') ? 'En az bir yönetici kalmalı.' : error.message);
    revalidatePath('/admin/users');
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : 'Hata' };
  }
}

export async function inviteUser(email: string, fullName: string, role: Role): Promise<Result> {
  try {
    await requireManager();
    const clean = email.trim().toLowerCase();
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(clean)) throw new Error('Geçerli bir e-posta girin.');
    const admin = createServiceClient();
    const site = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';
    const { data, error } = await admin.auth.admin.inviteUserByEmail(clean, {
      data: { full_name: fullName.trim().slice(0, 120) },
      redirectTo: `${site}/admin/auth/callback?next=/admin/account`,
    });
    if (error) throw new Error(error.message);
    // Role is set server-side with the service key — never from signup metadata
    const { error: pErr } = await admin.from('profiles').update({
      role: role === 'manager' ? 'manager' : 'artist',
      permissions: role === 'manager' ? {} : DEFAULT_ARTIST_PERMS,
      full_name: fullName.trim().slice(0, 120) || null,
    }).eq('id', data.user.id);
    if (pErr) throw new Error(pErr.message);
    revalidatePath('/admin/users');
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : 'Davet gönderilemedi.' };
  }
}

export async function removeUser(id: string): Promise<Result> {
  try {
    const me = await requireManager();
    if (me.id === id) throw new Error('Kendi hesabınızı silemezsiniz.');
    const supabase = await createClient();
    const { data: target } = await supabase.from('profiles').select('role').eq('id', id).single();
    if (target?.role === 'manager') {
      const { count } = await supabase.from('profiles').select('id', { count: 'exact', head: true }).eq('role', 'manager');
      if ((count ?? 0) <= 1) throw new Error('En az bir yönetici kalmalı.');
    }
    const { error } = await createServiceClient().auth.admin.deleteUser(id);
    if (error) throw new Error(error.message);
    revalidatePath('/admin/users');
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : 'Hata' };
  }
}

export async function updateOwnAccount(fullName: string): Promise<Result> {
  const profile = await getCurrentProfile();
  if (!profile) return { ok: false, error: 'Oturum yok' };
  const supabase = await createClient();
  const { error } = await supabase.from('profiles').update({ full_name: fullName.trim().slice(0, 120) || null }).eq('id', profile.id);
  if (error) return { ok: false, error: error.message };
  revalidatePath('/admin', 'layout');
  return { ok: true };
}
