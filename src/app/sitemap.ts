import type { MetadataRoute } from 'next';
import { createPublicClient } from '@/lib/supabase/server';

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';
  const pages = ['', '/music', '/video', '/about', '/events', '/booking', '/contact'];
  const { data: mixes } = await createPublicClient()
    .from('mixes').select('slug, updated_at').eq('status', 'published');

  const entries: MetadataRoute.Sitemap = [];
  for (const p of pages) {
    entries.push({
      url: `${base}/en${p}`,
      alternates: { languages: { en: `${base}/en${p}`, tr: `${base}/tr${p}` } },
      changeFrequency: 'weekly',
      priority: p === '' ? 1 : 0.7,
    });
  }
  for (const m of mixes ?? []) {
    entries.push({
      url: `${base}/en/music/${m.slug}`,
      lastModified: m.updated_at,
      alternates: { languages: { en: `${base}/en/music/${m.slug}`, tr: `${base}/tr/music/${m.slug}` } },
      priority: 0.8,
    });
  }
  return entries;
}
