import type { Metadata, Viewport } from 'next';
import { notFound } from 'next/navigation';
import type { ReactNode } from 'react';
import '../globals.css';
import { getSettings } from '@/lib/settings';
import { isLocale, localHref, tr, ui, LOCALES } from '@/lib/i18n';
import { googleFontsHref, themeCss } from '@/lib/theme';
import type { Locale } from '@/lib/types';
import { SiteHeader } from '@/components/site/SiteHeader';
import { SiteFooter } from '@/components/site/SiteFooter';
import { PageViewTracker } from '@/components/site/Tracking';
import { PreviewBanner } from '@/components/site/PageHeader';

export const revalidate = 60;

export function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale: raw } = await params;
  const locale = (isLocale(raw) ? raw : 'en') as Locale;
  const s = await getSettings();
  const site = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';
  const title = tr(s.seo.title, locale);
  const og = s.seo.og_image?.url || s.homepage.hero.image?.url || s.brand.logos.avatar?.url;
  return {
    metadataBase: new URL(site),
    title: { default: title, template: `%s — ${s.brand.artist_name}` },
    description: tr(s.seo.description, locale),
    icons: { icon: s.brand.logos.favicon?.url || '/brand/favicon.svg', apple: s.brand.logos.avatar?.url },
    alternates: { canonical: `/${locale}`, languages: { en: '/en', tr: '/tr', 'x-default': '/en' } },
    openGraph: {
      type: 'website', siteName: s.brand.artist_name, title, description: tr(s.seo.description, locale),
      locale: locale === 'tr' ? 'tr_TR' : 'en_US', images: og ? [{ url: og }] : undefined,
    },
    twitter: { card: 'summary_large_image', title, images: og ? [og] : undefined },
  };
}

export async function generateViewport(): Promise<Viewport> {
  const s = await getSettings();
  return { themeColor: s.theme.colors.black, colorScheme: 'dark' };
}

export default async function LocaleLayout({ children, params }: { children: ReactNode; params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  if (!isLocale(raw)) notFound();
  const locale: Locale = raw;
  const s = await getSettings();
  const t = ui(locale);
  const navLogo = s.brand.logos[s.brand.nav_logo] ?? s.brand.logos.monogram;

  const links = s.navigation.items
    .filter((i) => i.visible)
    .map((i) => ({ href: localHref(i.href, locale), label: tr(i.label, locale) }));

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'MusicGroup',
    name: s.brand.artist_name,
    genre: ['Deep House', 'Afro House', 'Electronic'],
    url: process.env.NEXT_PUBLIC_SITE_URL,
    sameAs: s.navigation.social.map((x) => x.url).filter((u) => /^https?:\/\//.test(u)),
    location: tr(s.contact.location, 'en'),
  };

  return (
    <html lang={locale}>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link rel="stylesheet" href={googleFontsHref(s.theme)} />
        <style dangerouslySetInnerHTML={{ __html: themeCss(s.theme) }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }} />
      </head>
      <body>
        <SiteHeader
          locale={locale}
          links={links}
          logoUrl={navLogo?.url || '/brand/monogram.svg'}
          logoAlt={tr(navLogo?.alt, locale) || s.brand.artist_name}
          artistName={s.brand.artist_name}
          showName={s.brand.show_name_in_nav}
          logoHeight={s.brand.nav_logo_height}
          placement={s.brand.nav_logo_placement}
          labels={{ menu: t.menu, close: t.close, language: t.language, skip: t.skip }}
        />
        <main id="main">{children}</main>
        <SiteFooter settings={s} locale={locale} />
        {s._preview ? <PreviewBanner label={t.previewMode} exitLabel={t.exitPreview} path={`/${locale}`} /> : <PageViewTracker locale={locale} />}
      </body>
    </html>
  );
}
