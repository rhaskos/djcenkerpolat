import Link from 'next/link';
import type { ReactNode } from 'react';
import type { Metadata } from 'next';
import { getSettings } from '@/lib/settings';
import { isLocale, tr, ui } from '@/lib/i18n';
import type { Locale } from '@/lib/types';
import { PageHeader } from '@/components/site/PageHeader';
import { TrackedLink } from '@/components/site/Tracking';

type Props = { params: Promise<{ locale: string }> };
export const metadata: Metadata = { title: 'Contact' };

const LABEL: Record<string, string> = {
  instagram: 'Instagram', soundcloud: 'SoundCloud', mixcloud: 'Mixcloud', youtube: 'YouTube', spotify: 'Spotify',
  tiktok: 'TikTok', facebook: 'Facebook', x: 'X', apple_music: 'Apple Music', beatport: 'Beatport',
};
const TRACKABLE = ['spotify', 'soundcloud', 'youtube', 'apple_music', 'mixcloud', 'beatport', 'instagram', 'tiktok', 'facebook', 'x'];

export default async function ContactPage({ params }: Props) {
  const { locale: raw } = await params;
  const locale: Locale = isLocale(raw) ? raw : 'en';
  const t = ui(locale);
  const { contact, navigation } = await getSettings();
  const social = navigation.social.filter((x) => /^https?:\/\//.test(x.url));
  const rows = [
    contact.booking_email && [t.bookingEmail, <a key="b" href={`mailto:${contact.booking_email}`} className="hover:text-accent">{contact.booking_email}</a>],
    contact.general_email && [t.generalEmail, <a key="g" href={`mailto:${contact.general_email}`} className="hover:text-accent">{contact.general_email}</a>],
    contact.phone && [t.phone, <a key="p" href={`tel:${contact.phone.replace(/\s/g, '')}`} className="hover:text-accent">{contact.phone}</a>],
    [t.location, <span key="l">{tr(contact.location, locale)}</span>],
  ].filter(Boolean) as [string, ReactNode][];

  return (
    <>
      <PageHeader title={t.contact} />
      <div className="container-x grid gap-16 pb-28 lg:grid-cols-2">
        <dl className="flex flex-col">
          {rows.map(([k, v]) => (
            <div key={k} className="flex flex-col gap-2 border-t border-graphite py-6 sm:flex-row sm:items-baseline sm:justify-between">
              <dt className="label text-muted">{k}</dt>
              <dd className="font-disp text-lg sm:text-xl">{v}</dd>
            </div>
          ))}
          <div className="border-t border-graphite pt-8">
            <Link href={`/${locale}/booking`} className="btn-solid">{t.booking}</Link>
          </div>
        </dl>
        {social.length > 0 && (
          <div className="flex flex-col gap-6">
            <span className="label text-muted">{t.follow}</span>
            <ul className="flex flex-col">
              {social.map((x) => (
                <li key={x.platform} className="border-t border-graphite">
                  <TrackedLink platform={TRACKABLE.includes(x.platform) ? x.platform : 'other'} href={x.url}
                    className="flex items-center justify-between py-5 font-disp text-2xl uppercase transition-colors hover:text-accent">
                    {LABEL[x.platform] ?? x.platform}<span aria-hidden="true">↗</span>
                  </TrackedLink>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </>
  );
}
