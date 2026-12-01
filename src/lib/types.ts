export type Locale = 'en' | 'tr';
export type L10n = Partial<Record<Locale, string>>;

/** A reference to an image or video stored in managed storage. */
export interface MediaRef {
  id?: string | null;
  url: string;
  alt?: L10n;
  /** focal point in percent, used for object-position */
  fx?: number;
  fy?: number;
  width?: number | null;
  height?: number | null;
}

export type LogoKey = 'primary' | 'alternate' | 'monogram' | 'mobile' | 'favicon' | 'avatar' | 'watermark';

export interface BrandSettings {
  artist_name: string;
  logos: Partial<Record<LogoKey, MediaRef | null>>;
  nav_logo: LogoKey;
  nav_logo_height: { desktop: number; mobile: number };
  nav_logo_placement: 'left' | 'center';
  show_name_in_nav: boolean;
}

export interface ThemeSettings {
  colors: {
    black: string; charcoal: string; graphite: string; offwhite: string;
    silver: string; accent: string; muted: string;
  };
  fonts: { display: string; body: string; mono: string };
  display_width: number;
  sizes: { hero_max: number; h2_max: number; body: number };
  weights: { display: number; body: number };
  align: { hero: 'left' | 'center'; headings: 'left' | 'center' };
}

export interface LinkButton { label: L10n; href: string }

export type SectionId = 'featured' | 'music' | 'video' | 'about' | 'events' | 'booking';
export interface HomeSection {
  id: SectionId;
  visible: boolean;
  title: L10n;
  background: MediaRef | null;
  button?: LinkButton;
}

export interface HomepageSettings {
  hero: {
    eyebrow: L10n;
    headline: L10n;
    subtitle: L10n;
    tagline: L10n;
    image: MediaRef | null;
    mobile_image: MediaRef | null;
    /** fit: 'cover' fills the screen (landscape footage); 'portrait' = vertical footage in a tall panel */
    video: { url: string | null; youtube_url: string | null; autoplay: boolean; fit?: 'cover' | 'portrait' };
    overlay: number;
    cta_primary: LinkButton;
    cta_secondary: LinkButton;
    show_latest_mix: boolean;
  };
  featured_mix_id: string | null;
  sections: HomeSection[];
}

export interface NavItem { key: string; label: L10n; href: string; visible: boolean }
export interface SocialLink { platform: string; url: string }
export interface NavigationSettings {
  items: NavItem[];
  social: SocialLink[];
  footer: { tagline: L10n; copyright: string };
}

export interface AboutSettings {
  quote: L10n;
  short_bio: L10n;
  long_bio: L10n;
  image: MediaRef | null;
  gallery: MediaRef[];
}

export interface ContactSettings {
  booking_email: string;
  general_email: string;
  phone: string;
  location: L10n;
  booking_intro: L10n;
}

export interface SeoSettings { title: L10n; description: L10n; og_image: MediaRef | null }

export interface SettingsMap {
  brand: BrandSettings;
  theme: ThemeSettings;
  homepage: HomepageSettings;
  navigation: NavigationSettings;
  about: AboutSettings;
  contact: ContactSettings;
  seo: SeoSettings;
}
export type SettingsKey = keyof SettingsMap;

export const PLATFORM_KEYS = ['spotify', 'soundcloud', 'youtube', 'apple_music', 'mixcloud', 'beatport'] as const;
export type PlatformKey = (typeof PLATFORM_KEYS)[number];
export type PlatformLinks = Partial<Record<PlatformKey, string>>;

export interface Genre {
  id: string;
  slug: string;
  name: L10n;
  tagline: L10n;
  description: L10n;
  genre_label: L10n;
  cover_url: string | null;
  sort: number;
  visible: boolean;
}

export interface Mix {
  id: string;
  slug: string;
  title: L10n;
  description: L10n;
  genre_id: string | null;
  artwork_url: string | null;
  artwork_alt: L10n;
  duration_seconds: number | null;
  release_date: string | null;
  is_featured: boolean;
  status: 'draft' | 'published';
  links: PlatformLinks;
  owner_id: string | null;
  created_at: string;
  updated_at: string;
  genres?: Pick<Genre, 'slug' | 'name' | 'genre_label'> | null;
}

export type VideoCategory = 'performance' | 'studio' | 'promo' | 'music_video' | 'short';
export interface Video {
  id: string;
  title: L10n;
  description: L10n;
  category: VideoCategory;
  youtube_url: string | null;
  video_url: string | null;
  thumbnail_url: string | null;
  status: 'draft' | 'published';
  is_featured: boolean;
  sort: number;
  published_at: string | null;
}

export type EventStatus = 'announced' | 'sold_out' | 'cancelled' | 'postponed';
export interface EventRow {
  id: string;
  name: string;
  starts_at: string;
  venue: string;
  city: string;
  country: string;
  poster_url: string | null;
  ticket_url: string | null;
  status: EventStatus;
  published: boolean;
  notes: string | null;
}

export type BookingStatus = 'new' | 'in_review' | 'negotiating' | 'confirmed' | 'declined' | 'archived';
export interface Booking {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  organization: string | null;
  event_type: string | null;
  event_date: string | null;
  venue: string | null;
  city: string | null;
  country: string | null;
  budget: string | null;
  message: string;
  locale: string | null;
  status: BookingStatus;
  created_at: string;
}

export type Role = 'manager' | 'artist' | 'pending';
export const PERMISSION_KEYS = [
  'music', 'publish', 'videos', 'events', 'media', 'profile', 'stats', 'calendar', 'bookings', 'site',
] as const;
export type PermissionKey = (typeof PERMISSION_KEYS)[number];

export interface Profile {
  id: string;
  email: string | null;
  full_name: string | null;
  role: Role;
  permissions: Partial<Record<PermissionKey, boolean>>;
}

export type MediaCategory =
  | 'artist' | 'performance' | 'short_video' | 'cover' | 'promo' | 'press' | 'event' | 'brand' | 'background' | 'general';
export interface MediaAsset {
  id: string;
  path: string;
  public_url: string;
  kind: 'image' | 'video' | 'document';
  mime: string | null;
  size_bytes: number | null;
  width: number | null;
  height: number | null;
  title: string | null;
  alt: L10n;
  category: MediaCategory;
  focal_x: number;
  focal_y: number;
  created_at: string;
}

export type ContentStatus = 'IDEA' | 'IN_PRODUCTION' | 'READY' | 'PUBLISHED';
export interface ContentItem {
  id: string;
  title: string;
  kind: 'video' | 'short' | 'photo' | 'release' | 'post' | 'other';
  status: ContentStatus;
  planned_date: string | null;
  platform: string | null;
  caption: string | null;
  notes: string | null;
  assignee_id: string | null;
}

export type ReleaseStatus = 'PLANNED' | 'IN_PRODUCTION' | 'READY' | 'RELEASED';
export interface Release {
  id: string;
  title: string;
  genre_id: string | null;
  cover_url: string | null;
  planned_date: string | null;
  links: PlatformLinks;
  description: string | null;
  status: ReleaseStatus;
  mix_id: string | null;
}

export interface Goal {
  id: string;
  title: string;
  description: string | null;
  category: string;
  target_date: string | null;
  progress: number;
  milestones: { title: string; done: boolean }[];
  completed_at: string | null;
  sort: number;
}
