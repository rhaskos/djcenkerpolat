import { NextResponse, type NextRequest } from 'next/server';
import { createServerClient, type CookieOptions } from '@supabase/ssr';

const LOCALES = ['en', 'tr'];

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // ---- Admin: refresh the Supabase session and require a signed-in user
  if (pathname.startsWith('/admin')) {
    let response = NextResponse.next({ request });
    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        cookies: {
          getAll: () => request.cookies.getAll(),
          setAll: (list: { name: string; value: string; options: CookieOptions }[]) => {
            list.forEach(({ name, value }) => request.cookies.set(name, value));
            response = NextResponse.next({ request });
            list.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
          },
        },
      },
    );
    const { data: { user } } = await supabase.auth.getUser();
    const isPublicAdminRoute = pathname === '/admin/login' || pathname.startsWith('/admin/auth');
    if (!user && !isPublicAdminRoute) {
      const url = request.nextUrl.clone();
      url.pathname = '/admin/login';
      url.searchParams.set('next', pathname);
      return NextResponse.redirect(url);
    }
    return response;
  }

  // ---- Public site: every page lives under /en or /tr
  const first = pathname.split('/')[1];
  if (!LOCALES.includes(first)) {
    const preferred = request.cookies.get('locale')?.value;
    // English is the default; Turkish is chosen explicitly with the language selector
    const locale = preferred && LOCALES.includes(preferred) ? preferred : 'en';
    const url = request.nextUrl.clone();
    url.pathname = `/${locale}${pathname === '/' ? '' : pathname}`;
    return NextResponse.redirect(url);
  }
  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!_next|api|brand|favicon.ico|robots.txt|sitemap.xml|.*\\.(?:svg|png|jpg|jpeg|webp|avif|ico|mp4|webm)$).*)'],
};
