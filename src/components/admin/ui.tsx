import Link from 'next/link';
import type { ButtonHTMLAttributes, InputHTMLAttributes, ReactNode, SelectHTMLAttributes, TextareaHTMLAttributes } from 'react';

/* Small, dependency-free UI kit for the Turkish admin panel. */

export function PageTitle({ title, description, actions, back }: {
  title: string; description?: string; actions?: ReactNode; back?: { href: string; label: string };
}) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div className="flex flex-col gap-2">
        {back && <Link href={back.href} className="text-xs text-zinc-400 hover:text-zinc-100">← {back.label}</Link>}
        <h1 className="text-2xl font-bold tracking-tight text-zinc-50">{title}</h1>
        {description && <p className="max-w-2xl text-sm text-zinc-400">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}

export function Card({ title, description, children, className = '', actions }: {
  title?: string; description?: string; children: ReactNode; className?: string; actions?: ReactNode;
}) {
  return (
    <section className={`rounded-xl border border-zinc-800 bg-zinc-900/60 p-5 sm:p-6 ${className}`}>
      {(title || actions) && (
        <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
          <div className="flex flex-col gap-1">
            {title && <h2 className="text-sm font-semibold text-zinc-100">{title}</h2>}
            {description && <p className="text-xs leading-relaxed text-zinc-400">{description}</p>}
          </div>
          {actions}
        </div>
      )}
      {children}
    </section>
  );
}

const fieldBase =
  'w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2.5 text-sm text-zinc-100 placeholder:text-zinc-500 outline-none transition focus:border-[#A9805B] focus:ring-1 focus:ring-[#A9805B] disabled:opacity-50';

export function Field({ label, hint, children, error, className = '' }: {
  label: string; hint?: string; children: ReactNode; error?: string; className?: string;
}) {
  return (
    <label className={`flex flex-col gap-1.5 ${className}`}>
      <span className="text-xs font-medium text-zinc-300">{label}</span>
      {children}
      {hint && !error && <span className="text-[11px] leading-snug text-zinc-500">{hint}</span>}
      {error && <span className="text-[11px] text-red-400">{error}</span>}
    </label>
  );
}

export function TextInput(props: InputHTMLAttributes<HTMLInputElement>) {
  return <input {...props} className={`${fieldBase} ${props.className ?? ''}`} />;
}
export function TextArea(props: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea {...props} className={`${fieldBase} min-h-[96px] leading-relaxed ${props.className ?? ''}`} />;
}
export function Select(props: SelectHTMLAttributes<HTMLSelectElement>) {
  return <select {...props} className={`${fieldBase} ${props.className ?? ''}`} />;
}

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger';
const variants: Record<Variant, string> = {
  primary: 'bg-zinc-100 text-zinc-950 hover:bg-white',
  secondary: 'border border-zinc-700 text-zinc-100 hover:border-zinc-500 hover:bg-zinc-800',
  ghost: 'text-zinc-300 hover:bg-zinc-800 hover:text-zinc-50',
  danger: 'border border-red-900/70 text-red-300 hover:bg-red-950',
};
export function Button({ variant = 'secondary', className = '', ...props }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant }) {
  return (
    <button {...props}
      className={`inline-flex min-h-[40px] items-center justify-center gap-2 rounded-lg px-4 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-50 ${variants[variant]} ${className}`} />
  );
}
export function ButtonLink({ href, variant = 'secondary', children, className = '' }: { href: string; variant?: Variant; children: ReactNode; className?: string }) {
  return (
    <Link href={href} className={`inline-flex min-h-[40px] items-center justify-center gap-2 rounded-lg px-4 text-sm font-semibold transition ${variants[variant]} ${className}`}>
      {children}
    </Link>
  );
}

export function Toggle({ checked, onChange, label, disabled, description, hideLabel }: {
  checked: boolean; onChange: (v: boolean) => void; label: string; disabled?: boolean; description?: string; hideLabel?: boolean;
}) {
  return (
    <label className={`flex items-start gap-3 ${disabled ? 'opacity-50' : 'cursor-pointer'}`}>
      <button type="button" role="switch" aria-checked={checked} disabled={disabled} onClick={() => onChange(!checked)}
        className={`relative mt-0.5 h-5 w-9 flex-none rounded-full transition ${checked ? 'bg-[#A9805B]' : 'bg-zinc-700'}`}>
        <span className={`absolute top-0.5 h-4 w-4 rounded-full bg-zinc-100 transition-all ${checked ? 'left-[18px]' : 'left-0.5'}`} />
      </button>
      <span className={hideLabel ? 'sr-only' : 'flex flex-col gap-0.5'}>
        <span className="text-sm text-zinc-200">{label}</span>
        {description && <span className="text-[11px] text-zinc-500">{description}</span>}
      </span>
    </label>
  );
}

const badgeTones = {
  neutral: 'bg-zinc-800 text-zinc-300',
  success: 'bg-emerald-950 text-emerald-300 ring-1 ring-emerald-900',
  warning: 'bg-amber-950 text-amber-300 ring-1 ring-amber-900',
  danger: 'bg-red-950 text-red-300 ring-1 ring-red-900',
  accent: 'bg-[#A9805B]/15 text-[#D3AE87] ring-1 ring-[#A9805B]/40',
  info: 'bg-sky-950 text-sky-300 ring-1 ring-sky-900',
};
export function Badge({ tone = 'neutral', children }: { tone?: keyof typeof badgeTones; children: ReactNode }) {
  return <span className={`inline-flex items-center rounded-md px-2 py-0.5 text-[11px] font-medium ${badgeTones[tone]}`}>{children}</span>;
}

export function EmptyState({ title, description, action }: { title: string; description?: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed border-zinc-700 px-6 py-14 text-center">
      <p className="text-sm font-semibold text-zinc-200">{title}</p>
      {description && <p className="max-w-md text-sm text-zinc-400">{description}</p>}
      {action}
    </div>
  );
}

export function Stat({ label, value, hint }: { label: string; value: ReactNode; hint?: string }) {
  return (
    <div className="flex flex-col gap-1.5 rounded-xl border border-zinc-800 bg-zinc-900/60 p-5">
      <span className="text-xs text-zinc-400">{label}</span>
      <span className="text-2xl font-bold tabular-nums text-zinc-50">{value}</span>
      {hint && <span className="text-[11px] text-zinc-500">{hint}</span>}
    </div>
  );
}

export function Notice({ tone = 'info', children }: { tone?: 'info' | 'warning' | 'success' | 'danger'; children: ReactNode }) {
  const cls = {
    info: 'border-sky-900/60 bg-sky-950/40 text-sky-200',
    warning: 'border-amber-900/60 bg-amber-950/40 text-amber-200',
    success: 'border-emerald-900/60 bg-emerald-950/40 text-emerald-200',
    danger: 'border-red-900/60 bg-red-950/40 text-red-200',
  }[tone];
  return <div role={tone === 'danger' ? 'alert' : 'status'} className={`rounded-lg border px-4 py-3 text-sm ${cls}`}>{children}</div>;
}

export const STATUS_TR: Record<string, string> = {
  draft: 'Taslak', published: 'Yayında',
  announced: 'Duyuruldu', sold_out: 'Tükendi', cancelled: 'İptal', postponed: 'Ertelendi',
  new: 'Yeni', in_review: 'İnceleniyor', negotiating: 'Görüşülüyor', confirmed: 'Onaylandı', declined: 'Reddedildi', archived: 'Arşiv',
  IDEA: 'Fikir', IN_PRODUCTION: 'Yapımda', READY: 'Hazır', PUBLISHED: 'Yayınlandı',
  PLANNED: 'Planlandı', RELEASED: 'Yayınlandı',
};
