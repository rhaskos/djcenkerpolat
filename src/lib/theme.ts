import type { ThemeSettings } from './types';

/** Fonts the visual editor offers. All are Google Fonts. */
export const SUPPORTED_FONTS = {
  display: ['Archivo', 'Syne', 'Unbounded', 'Space Grotesk', 'Oswald', 'Bebas Neue', 'Michroma', 'Manrope'],
  body: ['Manrope', 'Inter', 'DM Sans', 'Work Sans', 'IBM Plex Sans', 'Outfit'],
  mono: ['JetBrains Mono', 'IBM Plex Mono', 'Space Mono', 'DM Mono'],
} as const;

/** Families that support a width axis (font-stretch). */
const WIDTH_AXIS = new Set(['Archivo']);

function hexToRgb(hex: string): string {
  const m = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(hex.trim());
  if (!m) return '0 0 0';
  let h = m[1];
  if (h.length === 3) h = h.split('').map((c) => c + c).join('');
  const n = parseInt(h, 16);
  return `${(n >> 16) & 255} ${(n >> 8) & 255} ${n & 255}`;
}

export function isHexColor(v: string): boolean {
  return /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(v);
}

/** CSS custom properties written on <html>; Tailwind tokens read them. */
export function themeCss(theme: ThemeSettings): string {
  const c = theme.colors;
  const q = (f: string) => `'${f.replace(/'/g, '')}'`;
  const heroMax = Math.max(48, Math.min(260, theme.sizes.hero_max));
  const h2Max = Math.max(32, Math.min(160, theme.sizes.h2_max));
  const body = Math.max(14, Math.min(20, theme.sizes.body));
  return `:root{
--c-black:${hexToRgb(c.black)};--c-charcoal:${hexToRgb(c.charcoal)};--c-graphite:${hexToRgb(c.graphite)};
--c-offwhite:${hexToRgb(c.offwhite)};--c-silver:${hexToRgb(c.silver)};--c-accent:${hexToRgb(c.accent)};--c-muted:${hexToRgb(c.muted)};
--f-display:${q(theme.fonts.display)};--f-body:${q(theme.fonts.body)};--f-mono:${q(theme.fonts.mono)};
--fs-hero:clamp(52px,10.5vw,${heroMax}px);--fs-h2:clamp(40px,6vw,${h2Max}px);--fs-body:${body}px;
--fw-display:${theme.weights.display};--fw-body:${theme.weights.body};
--fstretch-display:${WIDTH_AXIS.has(theme.fonts.display) ? Math.max(75, Math.min(125, theme.display_width)) : 100}%;
--align-hero:${theme.align.hero};--align-headings:${theme.align.headings};
}`;
}

/** One Google Fonts stylesheet URL for the three chosen families. */
export function googleFontsHref(theme: ThemeSettings): string {
  const fam = (name: string, spec: string) => `family=${encodeURIComponent(name).replace(/%20/g, '+')}${spec}`;
  const parts = new Set<string>();
  const d = theme.fonts.display;
  parts.add(WIDTH_AXIS.has(d) ? fam(d, ':wdth,wght@62..125,100..900') : fam(d, ':wght@400;500;600;700;800'));
  parts.add(fam(theme.fonts.body, ':wght@300;400;500;600;700'));
  parts.add(fam(theme.fonts.mono, ':wght@400;500'));
  return `https://fonts.googleapis.com/css2?${[...parts].join('&')}&display=swap`;
}
