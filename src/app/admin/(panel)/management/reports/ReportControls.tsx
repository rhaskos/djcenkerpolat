'use client';
import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { Button, Field, Notice, Select, TextInput } from '@/components/admin/ui';
import { saveSocialStat } from '../actions';

export function MonthPicker({ value }: { value: string }) {
  const router = useRouter();
  return <TextInput type="month" value={value} aria-label="Ay" className="w-44" onChange={(e) => e.target.value && router.push(`/admin/management/reports?m=${e.target.value}`)} />;
}

const PLATFORMS = ['Instagram', 'TikTok', 'YouTube', 'SoundCloud', 'Mixcloud', 'Spotify', 'Facebook', 'X'];

export function SocialStatsForm({ month }: { month: string }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [v, setV] = useState({ platform: 'Instagram', followers: '', posts: '', reach: '', notes: '' });
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const num = (s: string) => (s.trim() === '' ? null : Number(s.replace(/\D/g, '')));

  return (
    <form className="grid items-end gap-3 border-t border-zinc-800 pt-5 sm:grid-cols-2 lg:grid-cols-[160px_1fr_1fr_1fr_auto]"
      onSubmit={(e) => {
        e.preventDefault();
        start(async () => {
          const r = await saveSocialStat({ month, platform: v.platform, followers: num(v.followers), posts: num(v.posts), reach: num(v.reach), notes: v.notes });
          setMsg({ ok: r.ok, text: r.ok ? 'Kaydedildi.' : r.error ?? '' });
          if (r.ok) { setV({ ...v, followers: '', posts: '', reach: '' }); router.refresh(); }
        });
      }}>
      <Field label="Platform"><Select value={v.platform} onChange={(e) => setV({ ...v, platform: e.target.value })}>{PLATFORMS.map((p) => <option key={p}>{p}</option>)}</Select></Field>
      <Field label="Takipçi (ay sonu)"><TextInput inputMode="numeric" value={v.followers} onChange={(e) => setV({ ...v, followers: e.target.value })} /></Field>
      <Field label="Paylaşım sayısı"><TextInput inputMode="numeric" value={v.posts} onChange={(e) => setV({ ...v, posts: e.target.value })} /></Field>
      <Field label="Erişim"><TextInput inputMode="numeric" value={v.reach} onChange={(e) => setV({ ...v, reach: e.target.value })} /></Field>
      <Button type="submit" disabled={pending}>Kaydet</Button>
      {msg && <div className="sm:col-span-2 lg:col-span-5"><Notice tone={msg.ok ? 'success' : 'danger'}>{msg.text}</Notice></div>}
    </form>
  );
}
