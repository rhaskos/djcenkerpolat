import type { ReactNode } from 'react';

export function PageHeader({ eyebrow, title, children }: { eyebrow?: string; title: string; children?: ReactNode }) {
  return (
    <header className="container-x flex flex-col gap-6 pb-12 pt-36 sm:pb-16 sm:pt-44">
      {eyebrow && <p className="label text-accent">{eyebrow}</p>}
      <h1 className="h-section">{title}</h1>
      {children}
    </header>
  );
}

export function PreviewBanner({ label, exitLabel, path }: { label: string; exitLabel: string; path: string }) {
  return (
    <div className="fixed bottom-4 left-1/2 z-[70] flex -translate-x-1/2 items-center gap-4 rounded-full border border-accent bg-ink/95 px-5 py-2.5 text-xs shadow-2xl">
      <span className="h-2 w-2 rounded-full bg-accent" aria-hidden="true" />
      <span>{label}</span>
      <a href={`/api/preview?exit=1&to=${encodeURIComponent(path)}`} className="underline underline-offset-4 hover:text-accent">{exitLabel}</a>
    </div>
  );
}
