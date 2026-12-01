'use client';
import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { PERMISSION_KEYS, type PermissionKey, type Profile, type Role } from '@/lib/types';
import { ConfirmButton } from '@/components/admin/ConfirmDialog';
import { Badge, Button, Card, Field, Notice, Select, TextInput, Toggle } from '@/components/admin/ui';
import { inviteUser, removeUser, updateUser } from './actions';

const PERM_TR: Record<PermissionKey, [string, string]> = {
  music: ['Müzik', 'Mix ekleme, açıklama ve kapak düzenleme'],
  publish: ['Yayınlama', 'Mix ve site değişikliklerini canlıya alma'],
  videos: ['Videolar', 'Video ekleme ve düzenleme'],
  events: ['Etkinlikler', 'Etkinlik ekleme ve düzenleme'],
  media: ['Medya kütüphanesi', 'Tüm dosyaları yönetme ve silme'],
  profile: ['Biyografi', 'Hakkında metinlerini düzenleme (taslak)'],
  stats: ['İstatistikler', 'Temel istatistikler, hedefler ve raporlar'],
  calendar: ['İçerik takvimi', 'Kendisine atanan içerikleri görme ve güncelleme'],
  bookings: ['Booking talepleri', 'Talepleri görme ve yanıtlama'],
  site: ['Site düzenleyici', 'Ana sayfa, marka, renk ve menü'],
};

export function UsersManager({ users, meId, serviceConfigured }: { users: Profile[]; meId: string; serviceConfigured: boolean }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [invite, setInvite] = useState({ email: '', name: '', role: 'artist' as Role });
  const [edits, setEdits] = useState<Record<string, { role: Role; permissions: Partial<Record<PermissionKey, boolean>> }>>(
    Object.fromEntries(users.map((u) => [u.id, { role: u.role, permissions: u.permissions ?? {} }])),
  );

  return (
    <div className="flex flex-col gap-6">
      {msg && <Notice tone={msg.ok ? 'success' : 'danger'}>{msg.text}</Notice>}
      <Card title="Yeni kullanıcı davet et" description="Davet edilen kişiye şifre belirleme bağlantısı içeren bir e-posta gönderilir. Siteye kendi kendine kayıt kapalıdır.">
        {!serviceConfigured ? (
          <Notice tone="warning">Davet için sunucuda SUPABASE_SERVICE_ROLE_KEY ortam değişkeni tanımlı olmalı (README’ye bakın).</Notice>
        ) : (
          <form className="grid items-end gap-3 md:grid-cols-[1fr_1fr_180px_auto]"
            onSubmit={(e) => { e.preventDefault(); start(async () => { const r = await inviteUser(invite.email, invite.name, invite.role); setMsg({ ok: r.ok, text: r.ok ? `Davet gönderildi: ${invite.email}` : r.error ?? '' }); if (r.ok) { setInvite({ email: '', name: '', role: 'artist' }); router.refresh(); } }); }}>
            <Field label="Ad soyad"><TextInput value={invite.name} onChange={(e) => setInvite({ ...invite, name: e.target.value })} /></Field>
            <Field label="E-posta"><TextInput type="email" required value={invite.email} onChange={(e) => setInvite({ ...invite, email: e.target.value })} /></Field>
            <Field label="Rol"><Select value={invite.role} onChange={(e) => setInvite({ ...invite, role: e.target.value as Role })}>
              <option value="artist">Sanatçı</option><option value="manager">Kariyer yöneticisi</option>
            </Select></Field>
            <Button type="submit" variant="primary" disabled={pending}>Davet gönder</Button>
          </form>
        )}
      </Card>

      {users.map((u) => {
        const e = edits[u.id];
        const changed = e.role !== u.role || JSON.stringify(e.permissions) !== JSON.stringify(u.permissions ?? {});
        return (
          <Card key={u.id} title={u.full_name || u.email || 'Kullanıcı'} description={u.email ?? undefined}
            actions={<span className="flex gap-1">{u.id === meId && <Badge tone="info">Siz</Badge>}<Badge tone={u.role === 'manager' ? 'accent' : u.role === 'artist' ? 'success' : 'warning'}>{u.role === 'manager' ? 'Kariyer yöneticisi' : u.role === 'artist' ? 'Sanatçı' : 'Onay bekliyor'}</Badge></span>}>
            <div className="flex flex-col gap-5">
              <Field label="Rol" className="max-w-xs">
                <Select value={e.role} onChange={(ev) => setEdits({ ...edits, [u.id]: { ...e, role: ev.target.value as Role } })}>
                  <option value="manager">Kariyer yöneticisi (tam erişim)</option>
                  <option value="artist">Sanatçı (sınırlı erişim)</option>
                  <option value="pending">Erişim yok</option>
                </Select>
              </Field>
              {e.role === 'artist' && (
                <div className="grid gap-4 sm:grid-cols-2">
                  {PERMISSION_KEYS.map((k) => (
                    <Toggle key={k} label={PERM_TR[k][0]} description={PERM_TR[k][1]} checked={Boolean(e.permissions[k])}
                      onChange={(c) => setEdits({ ...edits, [u.id]: { ...e, permissions: { ...e.permissions, [k]: c } } })} />
                  ))}
                </div>
              )}
              <div className="flex flex-wrap gap-2">
                <Button type="button" variant="primary" disabled={!changed || pending}
                  onClick={() => start(async () => { const r = await updateUser(u.id, e.role, e.permissions); setMsg({ ok: r.ok, text: r.ok ? 'Yetkiler güncellendi.' : r.error ?? '' }); router.refresh(); })}>
                  Kaydet
                </Button>
                {u.id !== meId && serviceConfigured && (
                  <ConfirmButton variant="ghost" title="Kullanıcı silinsin mi?" message={`${u.email} hesabı kalıcı olarak silinir ve panele erişemez.`}
                    onConfirm={async () => { const r = await removeUser(u.id); setMsg({ ok: r.ok, text: r.ok ? 'Kullanıcı silindi.' : r.error ?? '' }); router.refresh(); }}>
                    Kullanıcıyı sil
                  </ConfirmButton>
                )}
              </div>
            </div>
          </Card>
        );
      })}
    </div>
  );
}
