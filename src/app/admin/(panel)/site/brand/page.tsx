import { requireStaff, can } from '@/lib/auth';
import { getDraft, getUnpublishedKeys } from '@/lib/settings';
import { PageTitle } from '@/components/admin/ui';
import { BrandEditor } from './BrandEditor';

export const metadata = { title: 'Marka ve logolar' };

export default async function BrandPage() {
  const profile = await requireStaff('site');
  const [brand, unpublished] = await Promise.all([getDraft('brand'), getUnpublishedKeys()]);
  return (
    <>
      <PageTitle title="Marka ve logolar" description="Tüm logolar burada değiştirilir; sitede hiçbir logo koda gömülü değildir. SVG veya şeffaf PNG önerilir." />
      <BrandEditor initial={brand} unpublished={unpublished.includes('brand')} canPublish={can(profile, 'publish')} />
    </>
  );
}
