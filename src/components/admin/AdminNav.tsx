'use client';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import type { PermissionKey, Role } from '@/lib/types';

interface Item { href: string; label: string; perm?: PermissionKey; managerOnly?: boolean }
const GROUPS: { title: string; items: Item[] }[] = [
  {
    title: 'Web sitesi',
    items: [
      { href: '/admin', label: 'Genel bakış' },
      { href: '/admin/site', label: 'Görsel site düzenleyici', perm: 'site' },
      { href: '/admin/site/brand', label: 'Marka ve logolar', perm: 'site' },
      { href: '/admin/site/theme', label: 'Renk ve yazı tipleri', perm: 'site' },
      { href: '/admin/site/navigation', label: 'Menü, alt bilgi ve SEO', perm: 'site' },
      { href: '/admin/site/about', label: 'Biyografi', perm: 'profile' },
      { href: '/admin/media', label: 'Medya kütüphanesi', perm: 'media' },
      { href: '/admin/music', label: 'Müzik', perm: 'music' },
      { href: '/admin/videos', label: 'Videolar', perm: 'videos' },
      { href: '/admin/events', label: 'Etkinlikler', perm: 'events' },
      { href: '/admin/bookings', label: 'Booking talepleri', perm: 'bookings' },
    ],
  },
  {
    title: 'Yönetim merkezi',
    items: [
      { href: '/admin/management/calendar', label: 'İçerik takvimi', perm: 'calendar' },
      { href: '/admin/management/releases', label: 'Yayın planlayıcı', managerOnly: true },
      { href: '/admin/management/goals', label: 'Kariyer hedefleri', perm: 'stats' },
      { href: '/admin/management/reports', label: 'Aylık raporlar', perm: 'stats' },
    ],
  },
  {
    title: 'Hesap',
    items: [
      { href: '/admin/users', label: 'Kullanıcılar ve yetkiler', managerOnly: true },
      { href: '/admin/account', label: 'Hesabım' },
    ],
  },
];

export function AdminNav({ role, permissions, name, newBookings }: {
  role: Role; permissions: Partial<Record<PermissionKey, boolean>>; name: string; newBookings: number;
}) {
  const pathname = usePathname() ?? '/admin';
  const router = useRouter();
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [pathname]);

  const visible = (i: Item) => role === 'manager' || (!i.managerOnly && (!i.perm || Boolean(permissions[i.perm])));
  const active = (href: string) => (href === '/admin' ? pathname === '/admin' : href === '/admin/site' ? pathname === '/admin/site' : pathname.startsWith(href));

  const signOut = async () => {
    await createClient().auth.signOut();
    router.push('/admin/login');
    router.refresh();
  };

  const nav = (
    <nav aria-label="Yönetim menüsü" className="flex flex-col gap-6">
      {GROUPS.map((g) => {
        const items = g.items.filter(visible);
        if (!items.length) return null;
        return (
          <div key={g.title} className="flex flex-col gap-0.5">
            <span className="px-3 pb-2 font-mono text-[10px] uppercase tracking-[0.2em] text-zinc-500">{g.title}</span>
            {items.map((i) => (
              <Link key={i.href} href={i.href} aria-current={active(i.href) ? 'page' : undefined}
                className={`flex items-center justify-between rounded-md px-3 py-2 text-[13px] transition ${active(i.href)
                  ? 'bg-zinc-800/80 text-zinc-50 shadow-[inset_2px_0_0_#A9805B]' : 'text-zinc-400 hover:bg-zinc-900 hover:text-zinc-100'}`}>
                {i.label}
                {i.href === '/admin/bookings' && newBookings > 0 && (
                  <span className="rounded-full bg-[#A9805B] px-1.5 text-[10px] font-bold text-zinc-950">{newBookings}</span>
                )}
              </Link>
            ))}
          </div>
        );
      })}
    </nav>
  );

  const footer = (
    <div className="flex items-center gap-3 border-t border-zinc-800 px-3 pt-4">
      <span className="flex h-8 w-8 flex-none items-center justify-center rounded-full bg-zinc-800 text-xs font-semibold">
        {name.split(' ').map((p) => p[0]).join('').slice(0, 2).toUpperCase()}
      </span>
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="truncate text-[13px] font-semibold">{name}</span>
        <span className="text-[11px] text-[#C39A73]">{role === 'manager' ? 'Kariyer Yöneticisi' : 'Sanatçı'}</span>
      </span>
      <button type="button" onClick={signOut} className="rounded-md px-2 py-1 text-[11px] text-zinc-400 hover:bg-zinc-800 hover:text-zinc-100">Çıkış</button>
    </div>
  );

  const brand = (
    <Link href="/admin" className="flex items-center gap-3 px-3">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/brand/monogram.svg" alt="" className="h-7 w-7" />
      <span className="font-disp text-[11px] tracking-[0.24em]">YÖNETİM</span>
    </Link>
  );

  return (
    <>
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 flex-col gap-8 overflow-y-auto border-r border-zinc-800 bg-black px-3 py-6 lg:flex">
        {brand}{nav}<div className="mt-auto">{footer}</div>
      </aside>
      <div className="sticky top-0 z-40 flex items-center justify-between border-b border-zinc-800 bg-black/95 px-4 py-3 backdrop-blur lg:hidden">
        {brand}
        <button type="button" onClick={() => setOpen(true)} aria-expanded={open} aria-label="Menüyü aç" className="rounded-md p-2 hover:bg-zinc-800">
          <svg width="22" height="22" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="M3 6h18M3 12h18M3 18h18" /></svg>
        </button>
      </div>
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Menü">
          <button type="button" className="absolute inset-0 bg-black/70" aria-label="Menüyü kapat" onClick={() => setOpen(false)} />
          <aside className="absolute inset-y-0 left-0 flex w-72 flex-col gap-8 overflow-y-auto bg-black px-3 py-6">
            {brand}{nav}<div className="mt-auto">{footer}</div>
          </aside>
        </div>
      )}
    </>
  );
}
