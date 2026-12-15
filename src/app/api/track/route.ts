import { NextResponse, type NextRequest } from 'next/server';
import { createPublicClient } from '@/lib/supabase/server';
import { refHost, visitorHash } from '@/lib/analytics';
import { PLATFORMS } from '@/lib/platforms';

const SOCIAL = ['instagram', 'tiktok', 'facebook', 'x', 'other'];
const UUID = /^[0-9a-f-]{36}$/i;

/** POST {type:'view', path, locale, referrer} | {type:'click', platform, mixId, path} */
export async function POST(req: NextRequest) {
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }
  const hash = await visitorHash();
  if (hash === 'bot') return NextResponse.json({ ok: true });

  const path = typeof body.path === 'string' ? body.path.slice(0, 300) : null;
  if (!path || !path.startsWith('/') || path.startsWith('/admin')) {
    return NextResponse.json({ ok: false }, { status: 400 });
  }
  const supabase = createPublicClient();

  if (body.type === 'view') {
    const locale = body.locale === 'tr' ? 'tr' : 'en';
    await supabase.from('page_views').insert({
      path,
      locale,
      visitor_hash: hash,
      referrer_host: refHost(typeof body.referrer === 'string' ? body.referrer : null, req.nextUrl.hostname.replace(/^www\./, '')),
    });
  } else if (body.type === 'click') {
    const platform = String(body.platform ?? '');
    if (!(platform in PLATFORMS) && !SOCIAL.includes(platform)) {
      return NextResponse.json({ ok: false }, { status: 400 });
    }
    const mixId = typeof body.mixId === 'string' && UUID.test(body.mixId) ? body.mixId : null;
    await supabase.from('link_clicks').insert({ platform, mix_id: mixId, source_path: path, visitor_hash: hash });
  }
  return NextResponse.json({ ok: true });
}
