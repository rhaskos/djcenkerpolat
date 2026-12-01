'use server';
import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';
import { assertPerm, can } from '@/lib/auth';
import { slugify } from '@/lib/format';
import { isValidPlatformUrl, PLATFORMS } from '@/lib/platforms';
import { PLATFORM_KEYS, type L10n, type PlatformLinks } from '@/lib/types';

export type Result = { ok: boolean; error?: string; id?: string; fields?: Record<string, string> };

export interface MixInput {
  id?: string;
  slug: string;
  title: L10n;
  description: L10n;
  genre_id: string | null;
  artwork_url: string | null;
  artwork_media_id: string | null;
  artwork_alt: L10n;
  duration_seconds: number | null;
  release_date: string | null;
  is_featured: boolean;
  status: 'draft' | 'published';
  links: PlatformLinks;
}

const l10n = (v: L10n | undefined, max: number): L10n => ({ en: (v?.en ?? '').trim().slice(0, max), tr: (v?.tr ?? '').trim().slice(0, max) });

function revalidateMusic() {
  revalidatePath('/admin/music');
  revalidatePath('/[locale]', 'page');
  revalidatePath('/[locale]/music', 'page');
  revalidatePath('/[locale]/music/[slug]', 'page');
  revalidatePath('/sitemap.xml');
}

export async function saveMix(input: MixInput): Promise<Result> {
  try {
    const profile = await assertPerm('music');
    const fields: Record<string, string> = {};
    const title = l10n(input.title, 160);
    if (!title.en && !title.tr) fields.title = 'Başlık zorunlu (en az bir dilde).';
    const slug = slugify(input.slug || title.en || title.tr || '');
    if (!slug) fields.slug = 'Geçerli bir adres (slug) girin.';

    const links: PlatformLinks = {};
    for (const p of PLATFORM_KEYS) {
      const url = (input.links?.[p] ?? '').trim();
      if (!url) continue;
      if (!isValidPlatformUrl(p, url)) fields[`link_${p}`] = `${PLATFORMS[p].label} için geçerli bir bağlantı değil.`;
      else links[p] = url;
    }
    if (input.artwork_url && !/^(https:\/\/|\/)/.test(input.artwork_url)) fields.artwork = 'Geçersiz görsel.';
    if (input.release_date && !/^\d{4}-\d{2}-\d{2}$/.test(input.release_date)) fields.release_date = 'Tarih biçimi geçersiz.';
    if (Object.keys(fields).length) return { ok: false, fields, error: 'Lütfen işaretli alanları düzeltin.' };

    const canPublish = can(profile, 'publish');
    const row = {
      slug,
      title,
      description: l10n(input.description, 5000),
      genre_id: input.genre_id || null,
      artwork_url: input.artwork_url || null,
      artwork_media_id: input.artwork_media_id || null,
      artwork_alt: l10n(input.artwork_alt, 300),
      duration_seconds: input.duration_seconds && input.duration_seconds > 0 ? Math.round(input.duration_seconds) : null,
      release_date: input.release_date || null,
      links,
      ...(canPublish && { status: input.status === 'published' ? 'published' : 'draft', is_featured: Boolean(input.is_featured) }),
    };

    const supabase = await createClient();
    if (input.id) {
      const { error } = await supabase.from('mixes').update(row).eq('id', input.id);
      if (error) throw error;
      revalidateMusic();
      return { ok: true, id: input.id };
    }
    const { data, error } = await supabase.from('mixes').insert({ ...row, status: canPublish ? row.status ?? 'draft' : 'draft' }).select('id').single();
    if (error) throw error;
    revalidateMusic();
    return { ok: true, id: data.id };
  } catch (e) {
    const msg = e instanceof Error ? e.message : (e as { message?: string })?.message ?? 'Kaydedilemedi.';
    if (msg.includes('mixes_slug_key')) return { ok: false, fields: { slug: 'Bu adres başka bir mix tarafından kullanılıyor.' }, error: 'Adres (slug) benzersiz olmalı.' };
    if (msg.includes('approval')) return { ok: false, error: 'Yayınlama yöneticinin onayını gerektiriyor.' };
    return { ok: false, error: msg };
  }
}

export async function setMixStatus(id: string, status: 'draft' | 'published'): Promise<Result> {
  try {
    await assertPerm('publish');
    const supabase = await createClient();
    const { error } = await supabase.from('mixes').update({ status }).eq('id', id);
    if (error) throw error;
    revalidateMusic();
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : 'Hata' };
  }
}

export async function deleteMix(id: string): Promise<Result> {
  try {
    await assertPerm('music');
    const supabase = await createClient();
    const { error, count } = await supabase.from('mixes').delete({ count: 'exact' }).eq('id', id);
    if (error) throw error;
    if (!count) return { ok: false, error: 'Silme yetkiniz yok (yalnızca kendi taslaklarınızı silebilirsiniz).' };
    revalidateMusic();
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : 'Silinemedi.' };
  }
}

export interface GenreInput {
  id: string; name: L10n; tagline: L10n; description: L10n; genre_label: L10n; cover_url: string | null; visible: boolean; sort: number;
}

export async function saveGenres(genres: GenreInput[]): Promise<Result> {
  try {
    await assertPerm('site');
    const supabase = await createClient();
    for (const g of genres) {
      const { error } = await supabase.from('genres').update({
        name: l10n(g.name, 80), tagline: l10n(g.tagline, 200), description: l10n(g.description, 3000), genre_label: l10n(g.genre_label, 60),
        cover_url: g.cover_url && /^(https:\/\/|\/)/.test(g.cover_url) ? g.cover_url : null, visible: g.visible, sort: Math.round(g.sort),
      }).eq('id', g.id);
      if (error) throw error;
    }
    revalidateMusic();
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : 'Kaydedilemedi.' };
  }
}
