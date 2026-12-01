import type { ReactNode } from 'react';
import { requireStaff, can } from '@/lib/auth';
import { createClient } from '@/lib/supabase/server';
import { AdminNav } from '@/components/admin/AdminNav';

export const dynamic = 'force-dynamic';

export default async function PanelLayout({ children }: { children: ReactNode }) {
  const profile = await requireStaff();
  let newBookings = 0;
  if (can(profile, 'bookings')) {
    const supabase = await createClient();
    const { count } = await supabase.from('bookings').select('id', { count: 'exact', head: true }).eq('status', 'new');
    newBookings = count ?? 0;
  }
  return (
    <div className="min-h-screen">
      <AdminNav role={profile.role} permissions={profile.permissions ?? {}} name={profile.full_name || profile.email || 'Kullanıcı'} newBookings={newBookings} />
      <div className="lg:pl-64">
        <main className="mx-auto max-w-6xl px-4 py-8 sm:px-8 sm:py-10">{children}</main>
      </div>
    </div>
  );
}
