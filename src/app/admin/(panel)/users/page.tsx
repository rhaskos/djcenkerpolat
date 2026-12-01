import { requireManager } from '@/lib/auth';
import { createClient } from '@/lib/supabase/server';
import type { Profile } from '@/lib/types';
import { PageTitle } from '@/components/admin/ui';
import { UsersManager } from './UsersManager';

export const metadata = { title: 'Kullanıcılar ve yetkiler' };

export default async function UsersPage() {
  const me = await requireManager();
  const supabase = await createClient();
  const { data } = await supabase.from('profiles').select('id, email, full_name, role, permissions').order('created_at');
  return (
    <>
      <PageTitle title="Kullanıcılar ve yetkiler" description="Kariyer yöneticisi tam erişime sahiptir. Sanatçı hesabının neleri yapabileceğini buradan belirleyin." />
      <UsersManager users={(data ?? []) as Profile[]} meId={me.id} serviceConfigured={Boolean(process.env.SUPABASE_SERVICE_ROLE_KEY)} />
    </>
  );
}
