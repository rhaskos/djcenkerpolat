import Image from 'next/image';
import type { Locale, MediaRef } from '@/lib/types';
import { tr } from '@/lib/i18n';

interface Props {
  media: MediaRef;
  locale: Locale;
  sizes?: string;
  priority?: boolean;
  className?: string;
  fallbackAlt?: string;
}

/** Fills its (relative) parent; respects the focal point chosen in the admin. */
export function MediaImage({ media, locale, sizes = '100vw', priority, className = '', fallbackAlt = '' }: Props) {
  const alt = tr(media.alt, locale) || fallbackAlt;
  const position = `${media.fx ?? 50}% ${media.fy ?? 50}%`;
  const isSvg = media.url.toLowerCase().split('?')[0].endsWith('.svg');
  const isRemoteAllowed = media.url.startsWith('/') || media.url.includes('/storage/v1/object/public/');
  if (isSvg || !isRemoteAllowed) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={media.url} alt={alt} className={`absolute inset-0 h-full w-full object-cover ${className}`} style={{ objectPosition: position }} loading={priority ? 'eager' : 'lazy'} />;
  }
  return (
    <Image src={media.url} alt={alt} fill sizes={sizes} priority={priority} className={`object-cover ${className}`} style={{ objectPosition: position }} />
  );
}
