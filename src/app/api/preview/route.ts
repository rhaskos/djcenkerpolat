import { draftMode } from 'next/headers';
import { redirect } from 'next/navigation';
import type { NextRequest } from 'next/server';
import { getCurrentProfile } from '@/lib/auth';

/** Admin → "Önizle": shows unpublished draft settings on the real site. */
export async function GET(req: NextRequest) {
  const profile = await getCurrentProfile();
  const target = req.nextUrl.searchParams.get('to') || '/en';
  const safe = target.startsWith('/') && !target.startsWith('//') ? target : '/en';
  const dm = await draftMode();
  if (req.nextUrl.searchParams.get('exit')) {
    dm.disable();
    redirect(safe);
  }
  if (!profile || profile.role === 'pending') redirect('/admin/login');
  dm.enable();
  redirect(safe);
}
