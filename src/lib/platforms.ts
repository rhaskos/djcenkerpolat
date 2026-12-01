import type { PlatformKey, PlatformLinks } from './types';

export const PLATFORMS: Record<PlatformKey, { label: string; hosts: string[] }> = {
  spotify: { label: 'Spotify', hosts: ['open.spotify.com', 'spotify.link'] },
  soundcloud: { label: 'SoundCloud', hosts: ['soundcloud.com', 'on.soundcloud.com', 'm.soundcloud.com'] },
  youtube: { label: 'YouTube', hosts: ['youtube.com', 'www.youtube.com', 'm.youtube.com', 'youtu.be', 'music.youtube.com'] },
  apple_music: { label: 'Apple Music', hosts: ['music.apple.com'] },
  mixcloud: { label: 'Mixcloud', hosts: ['mixcloud.com', 'www.mixcloud.com', 'm.mixcloud.com'] },
  beatport: { label: 'Beatport', hosts: ['beatport.com', 'www.beatport.com'] },
};

export const PLATFORM_ORDER: PlatformKey[] = ['soundcloud', 'mixcloud', 'youtube', 'spotify', 'apple_music', 'beatport'];

function parse(url: string): URL | null {
  try {
    const u = new URL(url.trim());
    return u.protocol === 'https:' || u.protocol === 'http:' ? u : null;
  } catch {
    return null;
  }
}

/** A link only counts if it is a real URL on that platform's domain. */
export function isValidPlatformUrl(platform: PlatformKey, url: string | null | undefined): boolean {
  if (!url) return false;
  const u = parse(url);
  if (!u) return false;
  const host = u.hostname.toLowerCase();
  return PLATFORMS[platform].hosts.some((h) => host === h || host.endsWith(`.${h}`));
}

/** Only the links that are valid — the site never shows a platform without one. */
export function validLinks(links: PlatformLinks | null | undefined): [PlatformKey, string][] {
  if (!links) return [];
  return PLATFORM_ORDER.filter((p) => isValidPlatformUrl(p, links[p])).map((p) => [p, links[p]!.trim()]);
}

export function youtubeId(url: string | null | undefined): string | null {
  const u = url ? parse(url) : null;
  if (!u) return null;
  if (u.hostname === 'youtu.be') return u.pathname.slice(1) || null;
  if (u.pathname.startsWith('/embed/') || u.pathname.startsWith('/shorts/') || u.pathname.startsWith('/live/')) {
    return u.pathname.split('/')[2] || null;
  }
  return u.searchParams.get('v');
}

/** Official embed player URL for a platform link, or null when the platform has none. */
export function embedUrl(platform: PlatformKey, url: string): { src: string; height: number } | null {
  const u = parse(url);
  if (!u || !isValidPlatformUrl(platform, url)) return null;
  switch (platform) {
    case 'spotify': {
      const m = u.pathname.match(/^\/(?:intl-[a-z]+\/)?(track|album|playlist|episode|show|artist)\/([A-Za-z0-9]+)/);
      return m ? { src: `https://open.spotify.com/embed/${m[1]}/${m[2]}?theme=0`, height: m[1] === 'track' ? 152 : 352 } : null;
    }
    case 'soundcloud':
      return {
        src: `https://w.soundcloud.com/player/?url=${encodeURIComponent(u.toString())}&color=%23a9805b&auto_play=false&hide_related=true&show_comments=false&show_user=true&show_reposts=false&visual=false`,
        height: 166,
      };
    case 'mixcloud':
      return {
        src: `https://player-widget.mixcloud.com/widget/iframe/?hide_cover=1&light=0&feed=${encodeURIComponent(u.pathname)}`,
        height: 120,
      };
    case 'youtube': {
      const id = youtubeId(url);
      return id ? { src: `https://www.youtube-nocookie.com/embed/${id}?rel=0&modestbranding=1`, height: 0 } : null;
    }
    case 'apple_music':
      return { src: `https://embed.music.apple.com${u.pathname}${u.search}`, height: 175 };
    case 'beatport':
      return null; // no general-purpose official embed; shown as a link
  }
}

/** Preferred embed: first platform that has an official player. */
export function primaryEmbed(links: PlatformLinks | null | undefined) {
  for (const [p, url] of validLinks(links)) {
    if (p === 'youtube') continue; // YouTube is shown in the video area instead
    const e = embedUrl(p, url);
    if (e) return { platform: p, ...e };
  }
  return null;
}
