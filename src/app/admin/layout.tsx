import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import '../globals.css';
import { DEFAULT_SETTINGS } from '@/lib/defaults';
import { themeCss } from '@/lib/theme';

export const metadata: Metadata = {
  title: { default: 'Yönetim Paneli', template: '%s — Yönetim' },
  robots: { index: false, follow: false },
  icons: { icon: '/brand/favicon.svg' },
};

export default function AdminRootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="tr">
      <head>
        <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@62..125,100..900&family=Manrope:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap" />
        <style dangerouslySetInnerHTML={{ __html: themeCss(DEFAULT_SETTINGS.theme) }} />
      </head>
      <body className="!bg-zinc-950 !text-zinc-100 [font-size:14px]">{children}</body>
    </html>
  );
}
