'use client';
import type { L10n } from '@/lib/types';
import { TextArea, TextInput } from './ui';

/** English + Turkish side by side. English is the default site language. */
export function L10nInput({ label, value, onChange, multiline, rows, hint, placeholder }: {
  label: string; value: L10n | undefined; onChange: (v: L10n) => void;
  multiline?: boolean; rows?: number; hint?: string; placeholder?: string;
}) {
  const v = value ?? {};
  return (
    <fieldset className="flex flex-col gap-1.5">
      <legend className="mb-1.5 text-xs font-medium text-zinc-300">{label}</legend>
      <div className="grid gap-2 md:grid-cols-2">
        {(['en', 'tr'] as const).map((l) => (
          <div key={l} className="relative">
            <span className="pointer-events-none absolute right-2 top-2 rounded bg-zinc-800 px-1.5 py-0.5 text-[10px] font-semibold text-zinc-400">{l.toUpperCase()}</span>
            {multiline ? (
              <TextArea rows={rows ?? 4} value={v[l] ?? ''} placeholder={placeholder} aria-label={`${label} (${l.toUpperCase()})`}
                onChange={(e) => onChange({ ...v, [l]: e.target.value })} className="pr-10" />
            ) : (
              <TextInput value={v[l] ?? ''} placeholder={placeholder} aria-label={`${label} (${l.toUpperCase()})`}
                onChange={(e) => onChange({ ...v, [l]: e.target.value })} className="pr-10" />
            )}
          </div>
        ))}
      </div>
      {hint && <span className="text-[11px] text-zinc-500">{hint}</span>}
    </fieldset>
  );
}
