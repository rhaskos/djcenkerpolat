import { requireStaff } from '@/lib/auth';
import { PageTitle } from '@/components/admin/ui';
import { AccountForm } from './AccountForm';

export const metadata = { title: 'Hesabım' };

export default async function AccountPage({ searchParams }: { searchParams: Promise<{ set?: string }> }) {
  const profile = await requireStaff();
  const { set } = await searchParams;
  return (
    <>
      <PageTitle title="Hesabım" />
      <AccountForm name={profile.full_name ?? ''} email={profile.email ?? ''} mustSetPassword={Boolean(set)} />
    </>
  );
}
