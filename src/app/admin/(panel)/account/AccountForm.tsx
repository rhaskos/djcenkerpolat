'use client';
import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { Button, Card, Field, Notice, TextInput } from '@/components/admin/ui';
import { updateOwnAccount } from '../users/actions';

export function AccountForm({ name, email, mustSetPassword }: { name: string; email: string; mustSetPassword: boolean }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [fullName, setFullName] = useState(name);
  const [pw, setPw] = useState({ a: '', b: '' });
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  return (
    <div className="grid max-w-3xl gap-6">
      {mustSetPassword && <Notice tone="info">Hoş geldiniz! Devam etmeden önce lütfen bir şifre belirleyin.</Notice>}
      {msg && <Notice tone={msg.ok ? 'success' : 'danger'}>{msg.text}</Notice>}
      <Card title="Profil">
        <form className="flex flex-col gap-4" onSubmit={(e) => { e.preventDefault(); start(async () => { const r = await updateOwnAccount(fullName); setMsg({ ok: r.ok, text: r.ok ? 'Profil güncellendi.' : r.error ?? '' }); router.refresh(); }); }}>
          <Field label="E-posta"><TextInput value={email} disabled /></Field>
          <Field label="Ad soyad"><TextInput value={fullName} onChange={(e) => setFullName(e.target.value)} /></Field>
          <div><Button type="submit" disabled={pending}>Kaydet</Button></div>
        </form>
      </Card>
      <Card title="Şifre" description="En az 10 karakter.">
        <form className="flex flex-col gap-4" onSubmit={async (e) => {
          e.preventDefault();
          if (pw.a.length < 10) return setMsg({ ok: false, text: 'Şifre en az 10 karakter olmalı.' });
          if (pw.a !== pw.b) return setMsg({ ok: false, text: 'Şifreler eşleşmiyor.' });
          const { error } = await createClient().auth.updateUser({ password: pw.a });
          setMsg(error ? { ok: false, text: error.message } : { ok: true, text: 'Şifre güncellendi.' });
          if (!error) { setPw({ a: '', b: '' }); if (mustSetPassword) router.push('/admin'); }
        }}>
          <Field label="Yeni şifre"><TextInput type="password" autoComplete="new-password" value={pw.a} onChange={(e) => setPw({ ...pw, a: e.target.value })} /></Field>
          <Field label="Yeni şifre (tekrar)"><TextInput type="password" autoComplete="new-password" value={pw.b} onChange={(e) => setPw({ ...pw, b: e.target.value })} /></Field>
          <div><Button type="submit" variant="primary">Şifreyi güncelle</Button></div>
        </form>
      </Card>
    </div>
  );
}
