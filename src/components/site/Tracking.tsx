'use client';
import { useEffect, type AnchorHTMLAttributes, type ReactNode } from 'react';
import { usePathname } from 'next/navigation';

function send(payload: Record<string, unknown>) {
  const body = JSON.stringify(payload);
  if (navigator.sendBeacon) {
    navigator.sendBeacon('/api/track', new Blob([body], { type: 'application/json' }));
  } else {
    fetch('/api/track', { method: 'POST', body, headers: { 'content-type': 'application/json' }, keepalive: true }).catch(() => {});
  }
}

/** Records one anonymous page view per route change. */
export function PageViewTracker({ locale }: { locale: string }) {
  const pathname = usePathname();
  useEffect(() => {
    if (!pathname) return;
    send({ type: 'view', path: pathname, locale, referrer: document.referrer || null });
  }, [pathname, locale]);
  return null;
}

/** External platform link that records a click before leaving. */
export function TrackedLink({ platform, mixId, children, ...rest }: AnchorHTMLAttributes<HTMLAnchorElement> & {
  platform: string; mixId?: string | null; children: ReactNode;
}) {
  return (
    <a
      {...rest}
      target="_blank"
      rel="noopener noreferrer"
      onClick={(e) => {
        send({ type: 'click', platform, mixId: mixId ?? null, path: window.location.pathname });
        rest.onClick?.(e);
      }}
    >
      {children}
    </a>
  );
}
