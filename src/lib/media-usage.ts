import 'server-only';
import { createClient } from './supabase/server';

/** All public URLs currently referenced anywhere on the site (draft or live). */
export async function getUsedUrls(): Promise<Set<string>> {
  const supabase = await createClient();
  const [live, draft, mixes, genres, videos, events, releases] = await Promise.all([
    supabase.from('site_settings').select('value'),
    supabase.from('site_settings_draft').select('value'),
    supabase.from('mixes').select('artwork_url'),
    supabase.from('genres').select('cover_url'),
    supabase.from('videos').select('thumbnail_url, video_url'),
    supabase.from('events').select('poster_url'),
    supabase.from('releases').select('cover_url'),
  ]);
  const used = new Set<string>();
  const blob = JSON.stringify([live.data, draft.data]);
  for (const m of blob.matchAll(/https?:\/\/[^"\\]+/g)) used.add(m[0]);
  for (const rows of [mixes.data, genres.data, videos.data, events.data, releases.data]) {
    for (const r of (rows ?? []) as Record<string, string | null>[]) {
      Object.values(r).forEach((u) => u && used.add(u));
    }
  }
  return used;
}

