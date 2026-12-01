import type { Locale, SettingsMap } from '@/lib/types';
import { tr, ui } from '@/lib/i18n';
import { TrackedLink } from './Tracking';

const SOCIAL_LABEL: Record<string, string> = {
  instagram: 'Instagram', soundcloud: 'SoundCloud', mixcloud: 'Mixcloud', youtube: 'YouTube',
  spotify: 'Spotify', tiktok: 'TikTok', facebook: 'Facebook', x: 'X', apple_music: 'Apple Music', beatport: 'Beatport',
};

export function SiteFooter({ settings, locale }: { settings: SettingsMap; locale: Locale }) {
  const t = ui(locale);
  const { navigation, brand, contact } = settings;
  const social = navigation.social.filter((s) => /^https?:\/\//.test(s.url));
  const listen = social.filter((s) => ['soundcloud', 'mixcloud', 'youtube', 'spotify', 'apple_music', 'beatport'].includes(s.platform));
  const follow = social.filter((s) => !listen.includes(s));
  const monogram = brand.logos.monogram?.url;
  const year = new Date().getFullYear();

  return (
    <footer id="contact-footer" className="container-x border-t border-graphite/50 pb-10 pt-16 sm:pt-20">
      <div className="flex flex-wrap justify-between gap-12">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {monogram && <img src={monogram} alt={tr(brand.logos.monogram?.alt, locale) || brand.artist_name} className="h-16 w-16" />}
        <div className="flex flex-wrap gap-12 sm:gap-16">
          {listen.length > 0 && (
            <div className="flex flex-col gap-3 text-sm">
              <span className="label text-muted">{t.listen}</span>
              {listen.map((s) => <TrackedLink key={s.platform} platform={s.platform} href={s.url} className="hover:text-accent">{SOCIAL_LABEL[s.platform] ?? s.platform}</TrackedLink>)}
            </div>
          )}
          {follow.length > 0 && (
            <div className="flex flex-col gap-3 text-sm">
              <span className="label text-muted">{t.follow}</span>
              {follow.map((s) => <TrackedLink key={s.platform} platform={['instagram', 'tiktok', 'facebook', 'x'].includes(s.platform) ? s.platform : 'other'} href={s.url} className="hover:text-accent">{SOCIAL_LABEL[s.platform] ?? s.platform}</TrackedLink>)}
            </div>
          )}
          <div className="flex flex-col gap-3 text-sm">
            <span className="label text-muted">{t.contact}</span>
            {contact.booking_email && <a href={`mailto:${contact.booking_email}`} className="hover:text-accent">{contact.booking_email}</a>}
            {contact.general_email && contact.general_email !== contact.booking_email && <a href={`mailto:${contact.general_email}`} className="hover:text-accent">{contact.general_email}</a>}
            <span className="text-muted">{tr(contact.location, locale)}</span>
          </div>
        </div>
      </div>
      <div className="mt-14 flex flex-wrap justify-between gap-4 border-t border-graphite/50 pt-6 font-mono text-[11px] uppercase tracking-[0.14em] text-muted">
        <span>{navigation.footer.copyright.replace('{year}', String(year))}</span>
        <span>{tr(navigation.footer.tagline, locale)}</span>
      </div>
    </footer>
  );
}
