import { requireStaff, can } from '@/lib/auth';
import { getDraft, getUnpublishedKeys } from '@/lib/settings';
import { PageTitle } from '@/components/admin/ui';
import { ThemeEditor } from './ThemeEditor';

export const metadata = { title: 'Renk ve yazı tipleri' };

export default async function ThemePage() {
  const profile = await requireStaff('site');
  const [theme, unpublished] = await Promise.all([getDraft('theme'), getUnpublishedKeys()]);
  return (
    <>
      <PageTitle title="Renk ve yazı tipleri" description="Marka renkleri ve tipografi. Değişiklikleri sağdaki önizlemede görün, “Önizle” ile gerçek sitede deneyin, sonra yayınlayın." />
      <ThemeEditor initial={theme} unpublished={unpublished.includes('theme')} canPublish={can(profile, 'publish')} />
    </>
  );
}
