import 'server-only';
import { cache } from 'react';
import { createPublicClient } from './supabase/server';
import type { EventRow, Genre, Mix, Video } from './types';

const MIX_FIELDS =
  'id, slug, title, description, genre_id, artwork_url, artwork_alt, duration_seconds, release_date, is_featured, status, links, owner_id, created_at, updated_at, genres(slug, name, genre_label)';

export const getGenres = cache(async (): Promise<Genre[]> => {
  const { data } = await createPublicClient()
    .from('genres').select('*').eq('visible', true).order('sort');
  return (data as Genre[]) ?? [];
});

export const getMixes = cache(async (genreSlug?: string): Promise<Mix[]> => {
  const supabase = createPublicClient();
  let query = supabase
    .from('mixes').select(MIX_FIELDS)
    .eq('status', 'published')
    .order('release_date', { ascending: false, nullsFirst: false })
    .order('created_at', { ascending: false });
  if (genreSlug) {
    const { data: g } = await supabase.from('genres').select('id').eq('slug', genreSlug).maybeSingle();
    if (!g) return [];
    query = query.eq('genre_id', g.id);
  }
  const { data } = await query;
  return (data as unknown as Mix[]) ?? [];
});

export const getMix = cache(async (slug: string): Promise<Mix | null> => {
  const { data } = await createPublicClient()
    .from('mixes').select(MIX_FIELDS).eq('slug', slug).eq('status', 'published').maybeSingle();
  return (data as unknown as Mix) ?? null;
});

/** Chosen featured mix, else the newest mix flagged featured, else the newest mix. */
export async function getFeaturedMix(featuredId: string | null): Promise<Mix | null> {
  const mixes = await getMixes();
  if (!mixes.length) return null;
  return (featuredId && mixes.find((m) => m.id === featuredId)) || mixes.find((m) => m.is_featured) || mixes[0];
}

export const getVideos = cache(async (): Promise<Video[]> => {
  const { data } = await createPublicClient()
    .from('videos').select('*').eq('status', 'published')
    .order('is_featured', { ascending: false }).order('sort').order('published_at', { ascending: false, nullsFirst: false });
  return (data as Video[]) ?? [];
});

export const getEvents = cache(async (): Promise<{ upcoming: EventRow[]; past: EventRow[] }> => {
  const { data } = await createPublicClient()
    .from('events').select('*').eq('published', true).order('starts_at');
  const all = (data as EventRow[]) ?? [];
  const now = Date.now() - 12 * 3600 * 1000; // keep tonight's show listed as upcoming
  return {
    upcoming: all.filter((e) => new Date(e.starts_at).getTime() >= now),
    past: all.filter((e) => new Date(e.starts_at).getTime() < now).reverse(),
  };
});
