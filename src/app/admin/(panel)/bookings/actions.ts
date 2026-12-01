'use server';
import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';
import { assertPerm } from '@/lib/auth';
import type { BookingStatus } from '@/lib/types';

const STATUSES: BookingStatus[] = ['new', 'in_review', 'negotiating', 'confirmed', 'declined', 'archived'];
export type Result = { ok: boolean; error?: string };

export async function setBookingStatus(id: string, status: BookingStatus): Promise<Result> {
  try {
    await assertPerm('bookings');
    if (!STATUSES.includes(status)) throw new Error('Geçersiz durum');
    const supabase = await createClient();
    const { error } = await supabase.from('bookings').update({ status }).eq('id', id);
    if (error) throw error;
    revalidatePath('/admin', 'layout');
    return { ok: true };
  } catch (e) {
    return { ok: false, error: (e as { message?: string })?.message ?? 'Hata' };
  }
}

export async function addBookingNote(id: string, body: string): Promise<Result> {
  try {
    const profile = await assertPerm('bookings');
    const text = body.trim().slice(0, 5000);
    if (!text) return { ok: false, error: 'Not boş olamaz.' };
    const supabase = await createClient();
    const { error } = await supabase.from('booking_notes').insert({ booking_id: id, body: text, author_id: profile.id });
    if (error) throw error;
    revalidatePath(`/admin/bookings/${id}`);
    return { ok: true };
  } catch (e) {
    return { ok: false, error: (e as { message?: string })?.message ?? 'Hata' };
  }
}

export async function deleteBooking(id: string): Promise<Result> {
  try {
    await assertPerm('bookings');
    const supabase = await createClient();
    const { error, count } = await supabase.from('bookings').delete({ count: 'exact' }).eq('id', id);
    if (error) throw error;
    if (!count) return { ok: false, error: 'Silme yalnızca yönetici tarafından yapılabilir.' };
    revalidatePath('/admin', 'layout');
    return { ok: true };
  } catch (e) {
    return { ok: false, error: (e as { message?: string })?.message ?? 'Hata' };
  }
}
