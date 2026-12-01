import type { SettingsMap } from './types';

/**
 * Safety net only. The source of truth is the `site_settings` table
 * (seeded by supabase/migrations/0002_defaults.sql). These values are
 * merged underneath database values so a missing key never breaks a page.
 */
export const DEFAULT_SETTINGS: SettingsMap = {
  brand: {
    artist_name: 'CENK ERPOLAT',
    logos: {
      primary: { url: '/brand/wordmark.svg' },
      alternate: { url: '/brand/horizontal.svg' },
      monogram: { url: '/brand/monogram.svg' },
      mobile: { url: '/brand/compact.svg' },
      favicon: { url: '/brand/favicon.svg' },
      avatar: { url: '/brand/avatar.svg' },
      watermark: { url: '/brand/watermark.svg' },
    },
    nav_logo: 'monogram',
    nav_logo_height: { desktop: 34, mobile: 30 },
    nav_logo_placement: 'left',
    show_name_in_nav: true,
  },
  theme: {
    colors: {
      black: '#0A0A0A', charcoal: '#141414', graphite: '#2A2A2A', offwhite: '#EDEBE6',
      silver: '#A8A9AD', accent: '#A9805B', muted: '#8E8E8E',
    },
    fonts: { display: 'Archivo', body: 'Manrope', mono: 'JetBrains Mono' },
    display_width: 125,
    sizes: { hero_max: 168, h2_max: 96, body: 16 },
    weights: { display: 800, body: 400 },
    align: { hero: 'left', headings: 'left' },
  },
  homepage: {
    hero: {
      eyebrow: { en: 'DJ — ISTANBUL', tr: 'DJ — İSTANBUL' },
      headline: { en: 'CENK ERPOLAT' },
      subtitle: { en: 'Deep House · Afro House · Turkish Reimagined' },
      tagline: { en: 'Curating emotions through sound.' },
      image: { url: '/media/hero-cenk-poster.webp', alt: { en: 'Cenk Erpolat performing on Pioneer DJ decks under a single spotlight', tr: 'Cenk Erpolat, tek bir spot ışığı altında Pioneer DJ ekipmanı başında' }, fx: 50, fy: 35, width: 720, height: 1000 },
      mobile_image: null,
      video: { url: '/media/hero-cenk.mp4', youtube_url: null, autoplay: true, fit: 'portrait' },
      overlay: 0.6,
      cta_primary: { label: { en: 'LISTEN NOW', tr: 'ŞİMDİ DİNLE' }, href: '/music' },
      cta_secondary: { label: { en: 'BOOKING', tr: 'BOOKING' }, href: '/booking' },
      show_latest_mix: true,
    },
    featured_mix_id: null,
    sections: [
      { id: 'featured', visible: true, title: { en: 'Now playing', tr: 'Şimdi çalıyor' }, background: null },
      { id: 'music', visible: true, title: { en: 'Music', tr: 'Müzik' }, background: null, button: { label: { en: 'FULL LIBRARY', tr: 'TÜM KÜTÜPHANE' }, href: '/music' } },
      { id: 'video', visible: true, title: { en: 'Video', tr: 'Video' }, background: null },
      { id: 'about', visible: true, title: { en: 'About', tr: 'Hakkında' }, background: null, button: { label: { en: 'READ MORE', tr: 'DEVAMINI OKU' }, href: '/about' } },
      { id: 'events', visible: true, title: { en: 'Events', tr: 'Etkinlikler' }, background: null },
      { id: 'booking', visible: true, title: { en: 'Book Cenk Erpolat', tr: "Cenk Erpolat'ı rezerve edin" }, background: null, button: { label: { en: 'SEND AN INQUIRY', tr: 'TALEP GÖNDER' }, href: '/booking' } },
    ],
  },
  navigation: {
    items: [
      { key: 'music', label: { en: 'Music', tr: 'Müzik' }, href: '/music', visible: true },
      { key: 'video', label: { en: 'Video', tr: 'Video' }, href: '/video', visible: true },
      { key: 'about', label: { en: 'About', tr: 'Hakkında' }, href: '/about', visible: true },
      { key: 'events', label: { en: 'Events', tr: 'Etkinlikler' }, href: '/events', visible: true },
      { key: 'booking', label: { en: 'Booking', tr: 'Booking' }, href: '/booking', visible: true },
      { key: 'contact', label: { en: 'Contact', tr: 'İletişim' }, href: '/contact', visible: true },
    ],
    social: [],
    footer: { tagline: { en: 'CURATING EMOTIONS THROUGH SOUND.' }, copyright: '© {year} CENK ERPOLAT' },
  },
  about: {
    quote: { en: 'Recognized by the music.\nRemembered for the sound.' },
    short_bio: { en: '' },
    long_bio: { en: '' },
    image: null,
    gallery: [],
  },
  contact: {
    booking_email: '', general_email: '', phone: '',
    location: { en: 'Istanbul, Türkiye', tr: 'İstanbul, Türkiye' },
    booking_intro: { en: '' },
  },
  seo: {
    title: { en: 'Cenk Erpolat — Electronic Music Artist' },
    description: { en: 'Official website of Cenk Erpolat, Istanbul-based electronic music artist.' },
    og_image: null,
  },
};

type Plain = Record<string, unknown>;
function isPlain(v: unknown): v is Plain {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}

/** Deep merge: objects merge recursively, arrays and scalars from `over` win. */
export function deepMerge<T>(base: T, over: unknown): T {
  if (!isPlain(base) || !isPlain(over)) return (over === undefined ? base : (over as T));
  const out: Plain = { ...base };
  for (const [k, v] of Object.entries(over)) {
    out[k] = k in base ? deepMerge((base as Plain)[k], v) : v;
  }
  return out as T;
}
