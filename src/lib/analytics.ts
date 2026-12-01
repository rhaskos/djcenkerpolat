import 'server-only';
import { createHash } from 'crypto';
import { headers } from 'next/headers';

/**
 * Anonymous visitor id: a salted hash of IP + user agent that rotates daily.
 * No cookies and no raw IPs are stored.
 */
export async function visitorHash(): Promise<string | null> {
  const h = await headers();
  const ip = (h.get('x-forwarded-for') ?? '').split(',')[0].trim() || h.get('x-real-ip') || '';
  const ua = h.get('user-agent') ?? '';
  if (!ip && !ua) return null;
  if (/bot|crawler|spider|preview|headless/i.test(ua)) return 'bot';
  const day = new Date().toISOString().slice(0, 10);
  return createHash('sha256')
    .update(`${process.env.ANALYTICS_SALT ?? 'salt'}|${day}|${ip}|${ua}`)
    .digest('hex')
    .slice(0, 32);
}

export function refHost(ref: string | null | undefined, selfHost: string | null): string | null {
  if (!ref) return null;
  try {
    const host = new URL(ref).hostname.replace(/^www\./, '');
    return host && host !== selfHost ? host.slice(0, 200) : null;
  } catch {
    return null;
  }
}
