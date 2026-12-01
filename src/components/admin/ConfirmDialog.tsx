'use client';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Button } from './ui';

/** Button that opens a confirmation dialog before running a destructive action. */
export function ConfirmButton({ children, title, message, confirmLabel = 'Evet, sil', onConfirm, variant = 'danger', className }: {
  children: ReactNode; title: string; message: ReactNode; confirmLabel?: string;
  onConfirm: () => void | Promise<void>; variant?: 'danger' | 'secondary' | 'ghost'; className?: string;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const [busy, setBusy] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  return (
    <>
      <Button type="button" variant={variant} className={className} onClick={() => setOpen(true)}>{children}</Button>
      <dialog ref={ref} onClose={() => setOpen(false)}
        className="w-[min(92vw,440px)] rounded-xl border border-zinc-700 bg-zinc-900 p-0 text-zinc-100 backdrop:bg-black/70">
        <div className="flex flex-col gap-4 p-6">
          <h2 className="text-base font-semibold">{title}</h2>
          <div className="text-sm leading-relaxed text-zinc-300">{message}</div>
          <div className="mt-2 flex justify-end gap-2">
            <Button type="button" variant="ghost" onClick={() => setOpen(false)} disabled={busy}>Vazgeç</Button>
            <Button type="button" variant="danger" disabled={busy}
              onClick={async () => {
                setBusy(true);
                try { await onConfirm(); } finally { setBusy(false); setOpen(false); }
              }}>
              {busy ? 'İşleniyor…' : confirmLabel}
            </Button>
          </div>
        </div>
      </dialog>
    </>
  );
}
