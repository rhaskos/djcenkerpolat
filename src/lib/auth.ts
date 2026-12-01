import 'server-only';
import { cache } from 'react';
import { redirect } from 'next/navigation';
import { createClient } from './supabase/server';
import type { PermissionKey, Profile } from './types';

export const getCurrentProfile = cache(async (): Promise<Profile | null> => {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;
  const { data } = await supabase
    .from('profiles')
    .select('id, email, full_name, role, permissions')
    .eq('id', user.id)
    .maybeSingle();
  return (data as Profile) ?? null;
});

export function can(profile: Profile | null, perm: PermissionKey): boolean {
  if (!profile) return false;
  if (profile.role === 'manager') return true;
  return profile.role === 'artist' && Boolean(profile.permissions?.[perm]);
}

/** For admin pages: signed in, has a role and (optionally) a permission. */
export async function requireStaff(perm?: PermissionKey): Promise<Profile> {
  const profile = await getCurrentProfile();
  if (!profile) redirect('/admin/login');
  if (profile.role === 'pending') redirect('/admin/pending');
  if (perm && !can(profile, perm)) redirect('/admin?denied=1');
  return profile;
}

export async function requireManager(): Promise<Profile> {
  const profile = await requireStaff();
  if (profile.role !== 'manager') redirect('/admin?denied=1');
  return profile;
}

/** For server actions: returns an error string instead of redirecting. */
export async function assertPerm(perm: PermissionKey): Promise<Profile> {
  const profile = await getCurrentProfile();
  if (!profile || !can(profile, perm)) throw new Error('Bu işlem için yetkiniz yok.');
  return profile;
}
