'use client';
import { Suspense, useState, type FormEvent } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';

function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [mode, setMode] = useState<'login' | 'reset'>('login');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ tone: 'error' | 'ok'; text: string } | null>(null);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setMsg(null);
    const supabase = createClient();
    if (mode === 'login') {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) {
        setMsg({ tone: 'error', text: 'E-posta veya şifre hatalı.' });
        setBusy(false);
        return;
      }
      const next = params.get('next');
      router.push(next && next.startsWith('/admin') ? next : '/admin');
      router.refresh();
    } else {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/admin/auth/callback?next=/admin/account`,
      });
      setMsg(error ? { tone: 'error', text: error.message } : { tone: 'ok', text: 'Şifre sıfırlama bağlantısı e-posta adresinize gönderildi.' });
      setBusy(false);
    }
  };

  const input = 'w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-3 text-sm outline-none focus:border-[#A9805B] focus:ring-1 focus:ring-[#A9805B]';
  return (
    <form onSubmit={submit} className="flex w-full max-w-sm flex-col gap-5">
      <label className="flex flex-col gap-1.5">
        <span className="text-xs font-medium text-zinc-300">E-posta</span>
        <input type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} className={input} />
      </label>
      {mode === 'login' && (
        <label className="flex flex-col gap-1.5">
          <span className="text-xs font-medium text-zinc-300">Şifre</span>
          <input type="password" required autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} className={input} />
        </label>
      )}
      {msg && <p role="alert" className={`text-sm ${msg.tone === 'error' ? 'text-red-400' : 'text-emerald-400'}`}>{msg.text}</p>}
      <button type="submit" disabled={busy} className="min-h-[46px] rounded-lg bg-zinc-100 text-sm font-semibold text-zinc-950 hover:bg-white disabled:opacity-60">
        {busy ? 'Lütfen bekleyin…' : mode === 'login' ? 'Giriş yap' : 'Sıfırlama bağlantısı gönder'}
      </button>
      <button type="button" onClick={() => { setMode(mode === 'login' ? 'reset' : 'login'); setMsg(null); }} className="text-xs text-zinc-400 hover:text-zinc-100">
        {mode === 'login' ? 'Şifremi unuttum' : '← Girişe dön'}
      </button>
    </form>
  );
}

export default function LoginPage() {
  return (
    <main className="grid min-h-screen lg:grid-cols-2">
      <div className="relative hidden overflow-hidden bg-black lg:block">
        <svg viewBox="0 0 1000 1000" aria-hidden="true" className="absolute -left-40 top-1/2 w-[900px] -translate-y-1/2 opacity-80">
          <circle cx="500" cy="500" r="470" fill="#151413" stroke="#A9805B" strokeOpacity=".5" />
          {[400, 320, 240].map((r) => <circle key={r} cx="500" cy="500" r={r} fill="none" stroke="#2A2A2A" />)}
          <circle cx="500" cy="500" r="8" fill="#A8A9AD" />
        </svg>
        <div className="absolute bottom-12 left-12 flex flex-col gap-3">
          <span className="font-mono text-[11px] uppercase tracking-[0.24em] text-zinc-400">Yönetim platformu</span>
          <span className="font-disp text-5xl leading-[0.9]">CENK<br />ERPOLAT</span>
        </div>
      </div>
      <div className="flex flex-col items-center justify-center gap-10 px-6 py-16">
        <div className="flex w-full max-w-sm flex-col gap-2">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/brand/monogram.svg" alt="" className="mb-4 h-10 w-10" />
          <h1 className="text-2xl font-bold">Giriş yap</h1>
          <p className="text-sm text-zinc-400">Yalnızca davet edilen ekip üyeleri giriş yapabilir.</p>
        </div>
        <Suspense><LoginForm /></Suspense>
      </div>
    </main>
  );
}
