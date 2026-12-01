'use server';
import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';
import { getCurrentProfile, can } from '@/lib/auth';
import { isHexColor, SUPPORTED_FONTS } from '@/lib/theme';
import type { SettingsKey, SettingsMap } from '@/lib/types';

const KEYS: SettingsKey[] = ['brand', 'theme', 'homepage', 'navigation', 'about', 'contact', 'seo'];
export type ActionResult = { ok: boolean; error?: string };

const SAFE_URL = /^(\/(?!\/)|https:\/\/|http:\/\/|mailto:|tel:|#)/i;

/** Walk the settings object: trim strings, cap lengths, reject unsafe URLs. */
function sanitize(value: unknown, key = ''): unknown {
  if (typeof value === 'string') {
    const s = value.slice(0, 20000);
    if ((key === 'url' || key === 'href' || key.endsWith('_url')) && s && !SAFE_URL.test(s.trim())) {
      throw new Error(`Geçersiz bağlantı: “${s.slice(0, 60)}”. Bağlantılar https:// veya / ile başlamalı.`);
    }
    return s;
  }
  if (Array.isArray(value)) return value.slice(0, 200).map((v) => sanitize(v, key));
  if (value && typeof value === 'object') {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value)) out[k.slice(0, 60)] = sanitize(v, k);
    return out;
  }
  if (typeof value === 'number') return Number.isFinite(value) ? value : 0;
  return value ?? null;
}

function validate(key: SettingsKey, value: SettingsMap[SettingsKey]) {
  if (key === 'theme') {
    const t = value as SettingsMap['theme'];
    for (const [name, c] of Object.entries(t.colors)) {
      if (!isHexColor(c)) throw new Error(`Renk geçersiz (${name}): ${c}. Örnek: #A9805B`);
    }
    if (!(SUPPORTED_FONTS.display as readonly string[]).includes(t.fonts.display)) throw new Error('Desteklenmeyen başlık yazı tipi.');
    if (!(SUPPORTED_FONTS.body as readonly string[]).includes(t.fonts.body)) throw new Error('Desteklenmeyen gövde yazı tipi.');
    if (!(SUPPORTED_FONTS.mono as readonly string[]).includes(t.fonts.mono)) throw new Error('Desteklenmeyen mono yazı tipi.');
  }
  if (key === 'brand') {
    const b = value as SettingsMap['brand'];
    if (!b.artist_name?.trim()) throw new Error('Sanatçı adı boş olamaz.');
  }
}

function allowed(key: SettingsKey, profile: Awaited<ReturnType<typeof getCurrentProfile>>) {
  return can(profile, 'site') || (key === 'about' && can(profile, 'profile'));
}

export async function saveSettingsDraft<K extends SettingsKey>(key: K, value: SettingsMap[K]): Promise<ActionResult> {
  try {
    if (!KEYS.includes(key)) throw new Error('Bilinmeyen ayar.');
    const profile = await getCurrentProfile();
    if (!allowed(key, profile)) throw new Error('Bu bölümü düzenleme yetkiniz yok.');
    const clean = sanitize(value) as SettingsMap[K];
    validate(key, clean);
    if (JSON.stringify(clean).length > 300_000) throw new Error('Ayar çok büyük.');
    const supabase = await createClient();
    const { error } = await supabase.from('site_settings_draft')
      .upsert({ key, value: clean, updated_at: new Date().toISOString(), updated_by: profile!.id });
    if (error) throw new Error(error.message);
    revalidatePath('/admin', 'layout');
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : 'Kaydedilemedi.' };
  }
}

export async function publishSettings(keys: SettingsKey[]): Promise<ActionResult> {
  const supabase = await createClient();
  const { error } = await supabase.rpc('publish_settings', { p_keys: keys.filter((k) => KEYS.includes(k)) });
  if (error) return { ok: false, error: error.message.includes('Not allowed') ? 'Yayınlama yetkiniz yok — yöneticinin onayı gerekiyor.' : error.message };
  revalidatePath('/', 'layout');
  return { ok: true };
}

export async function discardSettingsDraft(keys: SettingsKey[]): Promise<ActionResult> {
  const supabase = await createClient();
  const { error } = await supabase.rpc('discard_settings_draft', { p_keys: keys.filter((k) => KEYS.includes(k)) });
  if (error) return { ok: false, error: error.message };
  revalidatePath('/admin', 'layout');
  return { ok: true };
}
