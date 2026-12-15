import 'server-only';
import { cache } from 'react';
import { draftMode } from 'next/headers';
import { createClient, createPublicClient } from './supabase/server';
import { DEFAULT_SETTINGS, deepMerge } from './defaults';
import type { SettingsKey, SettingsMap } from './types';

/**
 * Central brand settings. Public visitors get the published values;
 * a signed-in staff member in preview (draft) mode sees the drafts.
 */
export const getSettings = cache(async (): Promise<SettingsMap & { _preview: boolean }> => {
  const { isEnabled } = await draftMode();
  let rows: { key: string; value: unknown }[] | null = null;
  let preview = false;

  if (isEnabled) {
    const supabase = await createClient();
    const { data } = await supabase.from('site_settings_draft').select('key, value');
    if (data && data.length) {
      rows = data;
      preview = true;
    }
  }
  if (!rows) {
    const { data } = await createPublicClient().from('site_settings').select('key, value');
    rows = data ?? [];
  }

  const merged = { ...DEFAULT_SETTINGS } as SettingsMap;
  for (const row of rows ?? []) {
    const key = row.key as SettingsKey;
    if (key in merged) {
      (merged as unknown as Record<string, unknown>)[key] = deepMerge(merged[key], row.value);
    }
  }
  return { ...merged, _preview: preview };
});

/** Admin: read the editable draft of one settings key. */
export async function getDraft<K extends SettingsKey>(key: K): Promise<SettingsMap[K]> {
  const supabase = await createClient();
  const { data } = await supabase.from('site_settings_draft').select('value').eq('key', key).maybeSingle();
  return deepMerge(DEFAULT_SETTINGS[key], data?.value);
}

/** Admin: which keys have unpublished changes. */
export async function getUnpublishedKeys(): Promise<SettingsKey[]> {
  const supabase = await createClient();
  const [{ data: drafts }, { data: live }] = await Promise.all([
    supabase.from('site_settings_draft').select('key, value'),
    supabase.from('site_settings').select('key, value'),
  ]);
  const liveMap = new Map((live ?? []).map((r: { key: string; value: unknown }) => [r.key, JSON.stringify(r.value)]));
  return (drafts ?? [])
    .filter((d: { key: string; value: unknown }) => liveMap.get(d.key) !== JSON.stringify(d.value))
    .map((d: { key: string }) => d.key as SettingsKey);
}
