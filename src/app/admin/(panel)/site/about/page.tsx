import { requireStaff, can } from '@/lib/auth';
import { getDraft, getUnpublishedKeys } from '@/lib/settings';
import { PageTitle } from '@/components/admin/ui';
import { AboutEditor } from './AboutEditor';

export const metadata = { title: 'Biyografi' };

export default async function AboutAdminPage() {
  const profile = await requireStaff('profile');
  const [about, unpublished] = await Promise.all([getDraft('about'), getUnpublishedKeys()]);
  const canPublish = profile.role === 'manager' || (can(profile, 'publish') && (can(profile, 'profile') || can(profile, 'site')));
  return (
    <>
      <PageTitle title="Biyografi ve hakkında" description="Müzikal kimlik, seçicilik, sanatsal vizyon ve elektronik müziğe yolculuk. Yalnızca gerçek bilgiler — başarı veya etkinlik uydurmayın." />
      <AboutEditor initial={about} unpublished={unpublished.includes('about')} canPublish={canPublish} />
    </>
  );
}
