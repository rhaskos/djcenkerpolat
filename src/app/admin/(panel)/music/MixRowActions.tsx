'use client';
import { useRouter } from 'next/navigation';
import { useTransition } from 'react';
import { Button } from '@/components/admin/ui';
import { setMixStatus } from './actions';

export function MixRowActions({ id, slug, status, canPublish }: { id: string; slug: string; status: string; canPublish: boolean }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  return (
    <span className="flex justify-end gap-1">
      {status === 'published' && <a href={`/en/music/${slug}`} target="_blank" rel="noopener" className="rounded-lg px-3 py-2 text-xs text-zinc-400 hover:bg-zinc-800 hover:text-zinc-100">Görüntüle ↗</a>}
      {canPublish && (
        <Button type="button" variant="ghost" disabled={pending} className="text-xs"
          onClick={() => start(async () => { const r = await setMixStatus(id, status === 'published' ? 'draft' : 'published'); if (!r.ok) alert(r.error); router.refresh(); })}>
          {status === 'published' ? 'Yayından kaldır' : 'Yayınla'}
        </Button>
      )}
    </span>
  );
}
