import { requireStaff, can } from '@/lib/auth';
import { getDraft, getUnpublishedKeys } from '@/lib/settings';
import { PageTitle } from '@/components/admin/ui';
import { NavigationEditors } from './NavigationEditors';

export const metadata = { title: 'Menü, alt bilgi ve SEO' };

export default async function NavigationPage() {
  const profile = await requireStaff('site');
  const [navigation, contact, seo, unpublished] = await Promise.all([
    getDraft('navigation'), getDraft('contact'), getDraft('seo'), getUnpublishedKeys(),
  ]);
  return (
    <>
      <PageTitle title="Menü, iletişim ve SEO" description="Menü bağlantıları, sosyal medya hesapları, alt bilgi, iletişim bilgileri ve arama motoru metinleri." />
      <NavigationEditors navigation={navigation} contact={contact} seo={seo} unpublished={unpublished} canPublish={can(profile, 'publish')} />
    </>
  );
}
