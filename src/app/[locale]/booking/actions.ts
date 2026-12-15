'use server';
import { headers } from 'next/headers';
import { createPublicClient } from '@/lib/supabase/server';

export interface BookingState {
  ok: boolean;
  error?: string;
  fields?: Record<string, string>;
}

const str = (fd: FormData, k: string, max: number) => {
  const v = String(fd.get(k) ?? '').trim();
  return v ? v.slice(0, max) : null;
};

/** Simple in-memory throttle per IP (per server instance). */
const recent = new Map<string, number[]>();

export async function submitBooking(_: BookingState, fd: FormData): Promise<BookingState> {
  // Honeypot: real visitors never fill this hidden field
  if (String(fd.get('website') ?? '')) return { ok: true };
  // Too-fast submission (< 3s after render) is almost certainly a bot
  const started = Number(fd.get('t') ?? 0);
  if (started && Date.now() - started < 3000) return { ok: true };

  const ip = ((await headers()).get('x-forwarded-for') ?? '').split(',')[0].trim() || 'unknown';
  const now = Date.now();
  const hits = (recent.get(ip) ?? []).filter((x) => now - x < 10 * 60 * 1000);
  if (hits.length >= 5) return { ok: false, error: 'rate' };
  recent.set(ip, [...hits, now]);

  const data = {
    name: str(fd, 'name', 120),
    email: str(fd, 'email', 200),
    phone: str(fd, 'phone', 40),
    organization: str(fd, 'organization', 160),
    event_type: str(fd, 'event_type', 80),
    event_date: str(fd, 'event_date', 10),
    venue: str(fd, 'venue', 160),
    city: str(fd, 'city', 120),
    country: str(fd, 'country', 120),
    budget: str(fd, 'budget', 80),
    message: str(fd, 'message', 5000),
    locale: fd.get('locale') === 'tr' ? 'tr' : 'en',
    status: 'new' as const,
  };

  const fields: Record<string, string> = {};
  if (!data.name || data.name.length < 2) fields.name = 'required';
  if (!data.email || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(data.email)) fields.email = 'invalid';
  if (!data.message || data.message.length < 10) fields.message = 'required';
  if (data.event_date && !/^\d{4}-\d{2}-\d{2}$/.test(data.event_date)) fields.event_date = 'invalid';
  if (Object.keys(fields).length) return { ok: false, fields };

  // Insert without returning: anonymous visitors may create but never read inquiries (RLS)
  const { error } = await createPublicClient().from('bookings').insert(data);
  if (error) return { ok: false, error: 'server' };
  return { ok: true };
}
