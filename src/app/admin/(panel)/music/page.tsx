import Link from 'next/link';
import { requireStaff, can } from '@/lib/auth';
import { createClient } from '@/lib/supabase/server';
import { formatDuration } from '@/lib/format';
import { validLinks, PLATFORMS } from '@/lib/platforms';
import type { Genre, Mix } from '@/lib/types';
import { Badge, ButtonLink, EmptyState, PageTitle } from '@/components/admin/ui';
import { MixRowActions } from './MixRowActions';

export const metadata = { title: 'Müzik' };

export default async function MusicAdmin({ searchParams }: { searchParams: Promise<{ status?: string; genre?: string }> }) {
  const profile = await requireStaff('music');
  const { status, genre } = await searchParams;
  const supabase = await createClient();
  let q = supabase.from('mixes').select('*').order('created_at', { ascending: false });
  if (status === 'draft' || status === 'published') q = q.eq('status', status);
  if (genre) q = q.eq('genre_id', genre);
  const [{ data: mixes }, { data: genres }] = await Promise.all([q, supabase.from('genres').select('*').order('sort')]);
  const list = (mixes ?? []) as Mix[];
  const gs = (genres ?? []) as Genre[];
  const gName = (id: string | null) => gs.find((g) => g.id === id)?.name.en ?? '—';
  const chip = (href: string, label: string, active: boolean) => (
    <Link href={href} className={`rounded-full px-3 py-1.5 text-xs ${active ? 'bg-zinc-100 text-zinc-950' : 'bg-zinc-900 text-zinc-400 hover:text-zinc-100'}`}>{label}</Link>
  );

  return (
    <>
      <PageTitle title="Müzik" description="Mixler, kapaklar, platform bağlantıları ve yayın durumu. Bağlantısı olmayan platform sitede hiçbir zaman gösterilmez."
        actions={<>
          {can(profile, 'site') && <ButtonLink href="/admin/music/series" variant="ghost">Serileri düzenle</ButtonLink>}
          <ButtonLink href="/admin/music/new" variant="primary">+ Yeni mix</ButtonLink>
        </>} />
      <div className="mb-5 flex flex-wrap gap-2">
        {chip('/admin/music', 'Tümü', !status && !genre)}
        {chip('/admin/music?status=published', 'Yayında', status === 'published')}
        {chip('/admin/music?status=draft', 'Taslak', status === 'draft')}
        {gs.map((g) => chip(`/admin/music?genre=${g.id}`, g.name.en ?? g.slug, genre === g.id))}
      </div>
      {list.length === 0 ? (
        <EmptyState title="Henüz mix yok" description="İlk mixinizi ekleyin: başlık, kapak, tür ve en az bir platform bağlantısı yeterli."
          action={<ButtonLink href="/admin/music/new" variant="primary">+ Yeni mix</ButtonLink>} />
      ) : (
        <div className="overflow-x-auto rounded-xl border border-zinc-800">
          <table className="w-full min-w-[760px] text-sm">
            <thead className="bg-zinc-900 text-left text-xs text-zinc-400">
              <tr><th className="p-3 font-medium">Mix</th><th className="p-3 font-medium">Seri</th><th className="p-3 font-medium">Süre</th><th className="p-3 font-medium">Platformlar</th><th className="p-3 font-medium">Durum</th><th className="p-3" /></tr>
            </thead>
            <tbody className="divide-y divide-zinc-800">
              {list.map((m) => {
                const links = validLinks(m.links);
                return (
                  <tr key={m.id} className="hover:bg-zinc-900/60">
                    <td className="p-3">
                      <Link href={`/admin/music/${m.id}`} className="flex items-center gap-3 hover:text-[#C39A73]">
                        <span className="h-11 w-11 flex-none overflow-hidden rounded bg-zinc-800">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          {m.artwork_url && <img src={m.artwork_url} alt="" className="h-full w-full object-cover" />}
                        </span>
                        <span className="flex flex-col">
                          <span className="font-medium">{m.title.en || m.title.tr}</span>
                          <span className="font-mono text-[11px] text-zinc-500">/{m.slug}</span>
                        </span>
                      </Link>
                    </td>
                    <td className="p-3 text-zinc-300">{gName(m.genre_id)}</td>
                    <td className="p-3 font-mono text-xs">{formatDuration(m.duration_seconds) || '—'}</td>
                    <td className="p-3 text-xs text-zinc-400">{links.length ? links.map(([p]) => PLATFORMS[p].label).join(', ') : <span className="text-amber-400">Bağlantı yok</span>}</td>
                    <td className="p-3">
                      <span className="flex flex-wrap gap-1">
                        <Badge tone={m.status === 'published' ? 'success' : 'neutral'}>{m.status === 'published' ? 'Yayında' : 'Taslak'}</Badge>
                        {m.is_featured && <Badge tone="accent">Öne çıkan</Badge>}
                      </span>
                    </td>
                    <td className="p-3 text-right"><MixRowActions id={m.id} slug={m.slug} status={m.status} canPublish={can(profile, 'publish')} /></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
