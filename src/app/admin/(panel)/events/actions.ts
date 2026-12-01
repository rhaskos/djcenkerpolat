'use server';
import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';
import { assertPerm } from '@/lib/auth';
import type { EventStatus } from '@/lib/types';

export type Result = { ok: boolean; error?: string; id?: string };
const STATUSES: EventStatus[] = ['announced', 'sold_out', 'cancelled', 'postponed'];

export interface EventInput {
  id?: string; name: string; date: string; time: string; venue: string; city: string; country: string;
  poster_url: string | null; ticket_url: string | null; status: EventStatus; published: boolean; notes: string | null;
}

const revalidate = () => { revalidatePath('/admin/events'); revalidatePath('/[locale]', 'page'); revalidatePath('/[locale]/events', 'page'); };

export async function saveEvent(input: EventInput): Promise<Result> {
  try {
    await assertPerm('events');
    const req = { name: input.name.trim(), venue: input.venue.trim(), city: input.city.trim(), country: input.country.trim() };
    if (!req.name || !req.venue || !req.city || !req.country || !/^\d{4}-\d{2}-\d{2}$/.test(input.date)) {
      return { ok: false, error: 'Etkinlik adı, tarih, mekân, şehir ve ülke zorunlu.' };
    }
    const ticket = input.ticket_url?.trim() || null;
    if (ticket && !/^https:\/\//.test(ticket)) return { ok: false, error: 'Bilet bağlantısı https:// ile başlamalı.' };
    const time = /^\d{2}:\d{2}$/.test(input.time) ? input.time : '22:00';
    // Times are entered in Istanbul local time (UTC+3, no DST)
    const starts_at = new Date(`${input.date}T${time}:00+03:00`).toISOString();
    const row = {
      ...req, starts_at, poster_url: input.poster_url || null, ticket_url: ticket,
      status: STATUSES.includes(input.status) ? input.status : 'announced', published: Boolean(input.published),
      notes: input.notes?.slice(0, 3000) || null,
    };
    const supabase = await createClient();
    if (input.id) {
      const { error } = await supabase.from('events').update(row).eq('id', input.id);
      if (error) throw error;
      revalidate();
      return { ok: true, id: input.id };
    }
    const { data, error } = await supabase.from('events').insert(row).select('id').single();
    if (error) throw error;
    revalidate();
    return { ok: true, id: data.id };
  } catch (e) {
    return { ok: false, error: (e as { message?: string })?.message ?? 'Kaydedilemedi.' };
  }
}

export async function deleteEvent(id: string): Promise<Result> {
  try {
    await assertPerm('events');
    const supabase = await createClient();
    const { error } = await supabase.from('events').delete().eq('id', id);
    if (error) throw error;
    revalidate();
    return { ok: true };
  } catch (e) {
    return { ok: false, error: (e as { message?: string })?.message ?? 'Silinemedi.' };
  }
}
