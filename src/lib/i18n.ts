import type { L10n, Locale } from './types';

export const LOCALES: Locale[] = ['en', 'tr'];
export const DEFAULT_LOCALE: Locale = 'en';

export function isLocale(v: string | undefined | null): v is Locale {
  return v === 'en' || v === 'tr';
}

/** Pick the localized string, falling back to English, then Turkish. */
export function tr(value: L10n | string | null | undefined, locale: Locale): string {
  if (!value) return '';
  if (typeof value === 'string') return value;
  return value[locale] || value.en || value.tr || '';
}

/** Prefix an internal href with the locale. External links are untouched. */
export function localHref(href: string, locale: Locale): string {
  if (!href) return `/${locale}`;
  if (/^(https?:|mailto:|tel:|#)/.test(href)) return href;
  const clean = href.startsWith('/') ? href : `/${href}`;
  if (clean.startsWith('/en/') || clean.startsWith('/tr/') || clean === '/en' || clean === '/tr') return clean;
  return `/${locale}${clean === '/' ? '' : clean}`;
}

/** Interface strings of the public site (content itself lives in the database). */
const UI = {
  en: {
    listen: 'Listen', play: 'Play', latestMix: 'Latest mix', allMusic: 'All music',
    noMusic: 'New mixes are on the way.', noMusicHint: 'Follow on your favourite platform to hear them first.',
    noVideos: 'Videos are coming soon.', mixes: 'mixes', duration: 'Duration', released: 'Released',
    genre: 'Genre', listenOn: 'Listen on', notYetAvailable: 'Not available yet', back: 'Back',
    upcoming: 'Upcoming', past: 'Past', noUpcoming: 'No dates announced yet.',
    noUpcomingHint: 'New shows appear here the moment they are confirmed.', noPast: 'No past shows listed yet.',
    tickets: 'Tickets', soldOut: 'Sold out', cancelled: 'Cancelled', postponed: 'Postponed', bookDate: 'Book a date',
    booking: 'Booking', bookingTitle: 'Booking & inquiries', name: 'Full name', email: 'Email', phone: 'Phone',
    organization: 'Company / venue / agency', eventType: 'Event type', eventDate: 'Event date', venue: 'Venue',
    city: 'City', country: 'Country', budget: 'Budget (optional)', message: 'Tell us about the event',
    send: 'Send inquiry', sending: 'Sending…', sent: 'Thank you. Your inquiry has been received — the team will reply personally.',
    formError: 'Please check the highlighted fields and try again.', required: 'required',
    contact: 'Contact', bookingEmail: 'Booking', generalEmail: 'General', location: 'Location', follow: 'Follow',
    menu: 'Menu', close: 'Close', language: 'Language', skip: 'Skip to content', allVideos: 'All videos',
    categories: { all: 'All', performance: 'Performance', studio: 'Studio sessions', promo: 'Promotional', music_video: 'Music videos', short: 'Short-form' },
    eventTypes: ['Club night', 'Festival', 'Private event', 'Brand / corporate', 'Other'],
    notFound: 'This page could not be found.', home: 'Home', readMore: 'Read more', previewMode: 'Preview mode — unpublished changes', exitPreview: 'Exit preview',
  },
  tr: {
    listen: 'Dinle', play: 'Oynat', latestMix: 'Son mix', allMusic: 'Tüm müzikler',
    noMusic: 'Yeni mixler yolda.', noMusicHint: 'İlk dinleyenlerden olmak için sevdiğiniz platformda takip edin.',
    noVideos: 'Videolar çok yakında.', mixes: 'mix', duration: 'Süre', released: 'Yayın tarihi',
    genre: 'Tür', listenOn: 'Dinleyin', notYetAvailable: 'Henüz yok', back: 'Geri',
    upcoming: 'Yaklaşan', past: 'Geçmiş', noUpcoming: 'Henüz duyurulan tarih yok.',
    noUpcomingHint: 'Yeni etkinlikler onaylandığı anda burada yer alır.', noPast: 'Henüz listelenmiş geçmiş etkinlik yok.',
    tickets: 'Bilet', soldOut: 'Tükendi', cancelled: 'İptal', postponed: 'Ertelendi', bookDate: 'Tarih ayırtın',
    booking: 'Booking', bookingTitle: 'Booking ve talepler', name: 'Ad soyad', email: 'E-posta', phone: 'Telefon',
    organization: 'Şirket / mekân / ajans', eventType: 'Etkinlik türü', eventDate: 'Etkinlik tarihi', venue: 'Mekân',
    city: 'Şehir', country: 'Ülke', budget: 'Bütçe (isteğe bağlı)', message: 'Etkinlikten bahsedin',
    send: 'Talebi gönder', sending: 'Gönderiliyor…', sent: 'Teşekkürler. Talebiniz alındı — ekip size kişisel olarak dönüş yapacak.',
    formError: 'Lütfen işaretli alanları kontrol edip tekrar deneyin.', required: 'zorunlu',
    contact: 'İletişim', bookingEmail: 'Booking', generalEmail: 'Genel', location: 'Konum', follow: 'Takip edin',
    menu: 'Menü', close: 'Kapat', language: 'Dil', skip: 'İçeriğe geç', allVideos: 'Tüm videolar',
    categories: { all: 'Tümü', performance: 'Performans', studio: 'Stüdyo', promo: 'Tanıtım', music_video: 'Klipler', short: 'Kısa video' },
    eventTypes: ['Kulüp gecesi', 'Festival', 'Özel etkinlik', 'Marka / kurumsal', 'Diğer'],
    notFound: 'Bu sayfa bulunamadı.', home: 'Ana sayfa', readMore: 'Devamını oku', previewMode: 'Önizleme modu — yayınlanmamış değişiklikler', exitPreview: 'Önizlemeden çık',
  },
} as const;

export type UIStrings = (typeof UI)['en'];
export function ui(locale: Locale): UIStrings {
  return UI[locale] as unknown as UIStrings;
}
