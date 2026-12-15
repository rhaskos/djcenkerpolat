import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { createClient } from '@/lib/supabase/server';

/** TEMPORARY diagnostics for the admin sign-in. Shows no secrets: cookie names only. */
export async function GET() {
  const store = await cookies();
  const names = store.getAll().map((c: { name: string }) => c.name);
  const supabase = await createClient();
  const { data: userData, error: userError } = await supabase.auth.getUser();
  let profile: unknown = null;
  let profileError: string | null = null;
  if (userData?.user) {
    const r = await supabase.from('profiles').select('role, permissions').eq('id', userData.user.id).maybeSingle();
    profile = r.data;
    profileError = r.error?.message ?? null;
  }
  return NextResponse.json({
    cookieNames: names,
    supabaseUrlSet: Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL),
    supabaseKeyPrefix: (process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? '').slice(0, 15),
    userFound: Boolean(userData?.user),
    userError: userError?.message ?? null,
    profile,
    profileError,
  }, { headers: { 'cache-control': 'no-store' } });
}
