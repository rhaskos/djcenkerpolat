import { NextResponse, type NextRequest } from 'next/server';
import type { EmailOtpType } from '@supabase/supabase-js';
import { createClient } from '@/lib/supabase/server';

/**
 * Handles invite, password-recovery and magic links from Supabase emails.
 * Works with Supabase's default email templates (no custom SMTP needed):
 *  - `?code=`        PKCE links (password reset started in the browser)
 *  - `?token_hash=`  custom templates, if SMTP is set up later
 *  - `#access_token` admin invites, which arrive in the URL hash; a tiny page
 *                    reads the hash and POSTs the tokens back here.
 */
export async function GET(req: NextRequest) {
  const url = req.nextUrl;
  const next = url.searchParams.get('next');
  const safeNext = next && next.startsWith('/admin') ? next : '/admin';
  const code = url.searchParams.get('code');
  const tokenHash = url.searchParams.get('token_hash');
  const type = url.searchParams.get('type') as EmailOtpType | null;

  if (!code && !tokenHash) {
    // Tokens (if any) are in the hash, which never reaches the server
    const html = `<!doctype html><meta charset="utf-8"><title>Giriş yapılıyor…</title>
<body style="background:#0A0A0A;color:#EDEBE6;font:15px system-ui;display:grid;place-items:center;height:100vh;margin:0">Giriş yapılıyor…
<script>
(function(){
  var p=new URLSearchParams(location.hash.slice(1));
  if(!p.get('access_token')){location.replace('/admin/login?error=link');return}
  fetch(location.pathname,{method:'POST',headers:{'content-type':'application/json'},credentials:'same-origin',
    body:JSON.stringify({access_token:p.get('access_token'),refresh_token:p.get('refresh_token'),type:p.get('type'),next:${JSON.stringify(safeNext)}})})
  .then(function(r){return r.json()}).then(function(j){location.replace(j.to)})
  .catch(function(){location.replace('/admin/login?error=link')});
})();
</script></body>`;
    return new NextResponse(html, { headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' } });
  }

  const supabase = await createClient();
  let ok = false;
  if (code) {
    ok = !(await supabase.auth.exchangeCodeForSession(code)).error;
  } else if (tokenHash && type) {
    ok = !(await supabase.auth.verifyOtp({ token_hash: tokenHash, type })).error;
  }
  const dest = new URL(ok ? (type === 'invite' || type === 'recovery' ? '/admin/account?set=1' : safeNext) : '/admin/login?error=link', url.origin);
  return NextResponse.redirect(dest);
}

export async function POST(req: NextRequest) {
  let body: { access_token?: string; refresh_token?: string; type?: string; next?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ to: '/admin/login?error=link' });
  }
  if (!body.access_token || !body.refresh_token) return NextResponse.json({ to: '/admin/login?error=link' });
  const supabase = await createClient();
  const { error } = await supabase.auth.setSession({ access_token: body.access_token, refresh_token: body.refresh_token });
  if (error) return NextResponse.json({ to: '/admin/login?error=link' });
  const next = body.next && body.next.startsWith('/admin') ? body.next : '/admin';
  return NextResponse.json({ to: body.type === 'invite' || body.type === 'recovery' ? '/admin/account?set=1' : next });
}
