'use client';
import { useState } from 'react';
import { PLATFORMS, PLATFORM_ORDER, embedUrl, isValidPlatformUrl } from '@/lib/platforms';
import type { PlatformKey, PlatformLinks } from '@/lib/types';
import { TrackedLink } from './Tracking';

interface Props {
  mixId: string;
  title: string;
  links: PlatformLinks;
  labels: { play: string; listenOn: string; notYetAvailable: string };
  /** show every platform (unavailable ones dimmed) or only the available ones */
  showUnavailable?: boolean;
}

/**
 * Unified listen interface: one official embedded player (loaded on demand,
 * so no third-party request happens until the visitor presses play) plus
 * every platform that has a real link.
 */
export function ListenPanel({ mixId, title, links, labels, showUnavailable = true }: Props) {
  const available = PLATFORM_ORDER.filter((p) => isValidPlatformUrl(p, links[p]));
  const embeddable = available.filter((p) => p !== 'beatport' && embedUrl(p, links[p]!));
  const [active, setActive] = useState<PlatformKey | null>(null);
  const [selected, setSelected] = useState<PlatformKey | null>(embeddable.find((p) => p !== 'youtube') ?? embeddable[0] ?? null);
  const embed = active ? embedUrl(active, links[active]!) : null;

  return (
    <div className="flex flex-col gap-6">
      {selected && (
        <div className="flex flex-col gap-3">
          {embed ? (
            active === 'youtube' ? (
              <div className="relative aspect-video w-full bg-charcoal">
                <iframe src={`${embed.src}&autoplay=1`} title={title} className="absolute inset-0 h-full w-full" allow="autoplay; encrypted-media; picture-in-picture" allowFullScreen loading="lazy" />
              </div>
            ) : (
              <iframe src={embed.src.replace('auto_play=false', 'auto_play=true')} title={`${title} — ${PLATFORMS[active!].label}`} height={embed.height}
                className="w-full border-0 bg-charcoal" allow="autoplay; encrypted-media; clipboard-write" loading="lazy" />
            )
          ) : (
            <button type="button" onClick={() => setActive(selected)}
              className="group flex items-center gap-5 border border-graphite bg-charcoal/60 p-4 text-left transition-colors hover:border-accent">
              <span className="flex h-16 w-16 flex-none items-center justify-center rounded-full bg-bone transition-transform group-hover:scale-105">
                <svg width="16" height="18" viewBox="0 0 10 12" aria-hidden="true"><path d="M0 0 L10 6 L0 12Z" fill="rgb(var(--c-black))" /></svg>
              </span>
              <span className="flex flex-col gap-1">
                <span className="text-sm font-semibold uppercase tracking-[0.2em]">{labels.play}</span>
                <span className="font-mono text-xs text-muted">{PLATFORMS[selected].label}</span>
              </span>
            </button>
          )}
          {embeddable.length > 1 && (
            <div className="flex flex-wrap gap-2 font-mono text-[11px]" role="group" aria-label="Player">
              {embeddable.map((p) => (
                <button key={p} type="button" aria-pressed={selected === p}
                  onClick={() => { setSelected(p); setActive(active ? p : null); }}
                  className={`px-3 py-2 uppercase tracking-[0.12em] ${selected === p ? 'bg-graphite text-bone' : 'text-muted hover:text-bone'}`}>
                  {PLATFORMS[p].label}
                </button>
              ))}
            </div>
          )}
        </div>
      )}
      <div className="flex flex-col gap-3">
        <span className="label text-muted">{labels.listenOn}</span>
        <div className="flex flex-wrap gap-2.5">
          {PLATFORM_ORDER.map((p) =>
            available.includes(p) ? (
              <TrackedLink key={p} platform={p} mixId={mixId} href={links[p]}
                className="min-h-[44px] border border-bone/25 px-4 py-3 font-mono text-[11px] uppercase tracking-[0.12em] transition-colors hover:border-accent hover:text-accent">
                {PLATFORMS[p].label} ↗
              </TrackedLink>
            ) : showUnavailable ? (
              <span key={p} title={labels.notYetAvailable}
                className="min-h-[44px] border border-dashed border-graphite px-4 py-3 font-mono text-[11px] uppercase tracking-[0.12em] text-bone/30">
                {PLATFORMS[p].label}<span className="sr-only"> — {labels.notYetAvailable}</span>
              </span>
            ) : null,
          )}
        </div>
      </div>
    </div>
  );
}
