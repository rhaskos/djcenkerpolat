'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import type { Locale } from '@/lib/types';

interface NavLink { href: string; label: string }
interface Props {
  locale: Locale;
  links: NavLink[];
  logoUrl: string;
  logoAlt: string;
  artistName: string;
  showName: boolean;
  logoHeight: { desktop: number; mobile: number };
  placement: 'left' | 'center';
  labels: { menu: string; close: string; language: string; skip: string };
}

export function SiteHeader({ locale, links, logoUrl, logoAlt, artistName, showName, logoHeight, placement, labels }: Props) {
  const pathname = usePathname() ?? `/${locale}`;
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  const switchTo = (l: Locale) => {
    const rest = pathname.replace(/^\/(en|tr)(?=\/|$)/, '');
    return `/${l}${rest}`;
  };
  const setLocaleCookie = (l: Locale) => {
    document.cookie = `locale=${l}; path=/; max-age=31536000; samesite=lax`;
  };
  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

  const logo = (
    <Link href={`/${locale}`} className="flex items-center gap-3.5" aria-label={artistName}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={logoUrl} alt={logoAlt} className="w-auto [height:var(--lh-m)] md:[height:var(--lh-d)]"
        style={{ ['--lh-m' as string]: `${logoHeight.mobile}px`, ['--lh-d' as string]: `${logoHeight.desktop}px` }} />
      {showName && <span className="hidden font-disp text-[13px] tracking-[0.32em] sm:inline">{artistName}</span>}
    </Link>
  );

  const langSwitch = (
    <div className="flex items-center gap-2.5 font-mono text-[11px] tracking-[0.14em]" aria-label={labels.language}>
      {(['en', 'tr'] as Locale[]).map((l, i) => (
        <span key={l} className="flex items-center gap-2.5">
          {i > 0 && <span className="text-graphite" aria-hidden="true">/</span>}
          <Link href={switchTo(l)} onClick={() => setLocaleCookie(l)} hrefLang={l} lang={l}
            aria-current={l === locale ? 'true' : undefined}
            className={`py-2 ${l === locale ? 'text-bone' : 'text-muted hover:text-bone'}`}>
            {l.toUpperCase()}
          </Link>
        </span>
      ))}
    </div>
  );

  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:bg-bone focus:px-4 focus:py-2 focus:text-ink">{labels.skip}</a>
      <header className={`fixed inset-x-0 top-0 z-50 transition-[background-color,padding,border-color] duration-500 ${
        scrolled ? 'border-b border-graphite/60 bg-ink/85 py-4 backdrop-blur-md' : 'border-b border-transparent bg-transparent py-6 lg:py-7'}`}>
        <div className={`container-x flex items-center gap-6 ${placement === 'center' ? 'justify-between lg:grid lg:grid-cols-[1fr_auto_1fr]' : 'justify-between'}`}>
          {placement === 'center' ? (
            <>
              <nav aria-label="Main" className="hidden gap-8 text-[12px] font-medium uppercase tracking-[0.24em] lg:flex">
                {links.slice(0, Math.ceil(links.length / 2)).map((l) => (
                  <Link key={l.href} href={l.href} aria-current={isActive(l.href) ? 'page' : undefined} className={`transition-colors hover:text-accent ${isActive(l.href) ? 'text-accent' : ''}`}>{l.label}</Link>
                ))}
              </nav>
              <div className="lg:justify-self-center">{logo}</div>
              <div className="hidden items-center justify-end gap-8 lg:flex">
                <nav aria-label="Secondary" className="flex gap-8 text-[12px] font-medium uppercase tracking-[0.24em]">
                  {links.slice(Math.ceil(links.length / 2)).map((l) => (
                    <Link key={l.href} href={l.href} aria-current={isActive(l.href) ? 'page' : undefined} className={`transition-colors hover:text-accent ${isActive(l.href) ? 'text-accent' : ''}`}>{l.label}</Link>
                  ))}
                </nav>
                {langSwitch}
              </div>
            </>
          ) : (
            <>
              {logo}
              <nav aria-label="Main" className="hidden gap-[clamp(20px,2.4vw,40px)] text-[12px] font-medium uppercase tracking-[0.24em] lg:flex">
                {links.map((l) => (
                  <Link key={l.href} href={l.href} aria-current={isActive(l.href) ? 'page' : undefined} className={`transition-colors hover:text-accent ${isActive(l.href) ? 'text-accent' : ''}`}>{l.label}</Link>
                ))}
              </nav>
              <div className="hidden lg:block">{langSwitch}</div>
            </>
          )}
          <button type="button" onClick={() => setOpen(true)} aria-expanded={open} aria-controls="mobile-menu" aria-label={labels.menu}
            className="flex h-11 w-11 flex-col items-end justify-center gap-[7px] lg:hidden">
            <span className="h-[1.5px] w-[26px] bg-bone" /><span className="h-[1.5px] w-[18px] bg-accent" /><span className="h-[1.5px] w-[26px] bg-bone" />
          </button>
        </div>
      </header>

      {/* Mobile navigation — designed as its own full-screen view */}
      <div id="mobile-menu" role="dialog" aria-modal="true" aria-label={labels.menu}
        className={`fixed inset-0 z-[55] flex flex-col bg-ink transition-[opacity,visibility] duration-500 lg:hidden ${open ? 'visible opacity-100' : 'invisible opacity-0'}`}>
        <div className="container-x flex items-center justify-between py-6">
          {logo}
          <button type="button" onClick={() => setOpen(false)} aria-label={labels.close} className="flex h-11 w-11 items-center justify-center">
            <svg width="22" height="22" viewBox="0 0 22 22" aria-hidden="true"><path d="M2 2l18 18M20 2L2 20" stroke="currentColor" strokeWidth="1.5" /></svg>
          </button>
        </div>
        <nav aria-label="Mobile" className="container-x flex flex-1 flex-col justify-center gap-2">
          {links.map((l, i) => (
            <Link key={l.href} href={l.href} aria-current={isActive(l.href) ? 'page' : undefined}
              className={`font-disp text-[clamp(34px,10vw,56px)] uppercase leading-[1.15] transition-[opacity,transform] duration-700 ${open ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'} ${isActive(l.href) ? 'text-accent' : ''}`}
              style={{ transitionDelay: open ? `${80 + i * 50}ms` : '0ms' }}>
              {l.label}
            </Link>
          ))}
        </nav>
        <div className="container-x flex items-center justify-between border-t border-graphite py-6">{langSwitch}<span className="label text-muted">{artistName}</span></div>
      </div>
    </>
  );
}
