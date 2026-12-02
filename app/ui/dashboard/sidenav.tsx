import Link from 'next/link';
import NavLinks from '@/app/ui/dashboard/nav-links';
import VendleLogo from '@/app/ui/vendle-logo';
import { SignOutButton } from '@/app/ui/dashboard/sign-out-button';
import { auth } from '@/auth';
import { sql } from '@/app/lib/db';

import { isAdminUser } from '@/app/lib/kyc-admin';

async function getNewOrdersCount(vendorId: string): Promise<number> {
  try {
    const result = await sql<{ count: string }[]>`
      SELECT COUNT(*) as count
      FROM orders
      WHERE vendor_id = ${vendorId}
        AND status = 'new'
    `;
    return Number(result[0]?.count || 0);
  } catch (error) {
    console.error('Error fetching new orders count:', error);
    return 0;
  }
}

export default async function SideNav() {
  const session = await auth();
  const newOrdersCount = session?.user?.id ? await getNewOrdersCount(session.user.id) : 0;
  const isAdmin = session?.user?.id ? await isAdminUser(session.user.id) : false;

  // Extract team member permissions from session (if any)
  const teamPermissions = (session?.user as any)?.teamPermissions as
    | { products: boolean; orders: boolean; settings: boolean }
    | undefined;

  return (
    <div className="flex h-full flex-col bg-white/95 backdrop-blur-sm border-b md:border-b-0 md:border-r border-[#E6E0D4]">
      {/* Logo area */}
      <Link
        className="flex h-16 items-center gap-3 px-5 border-b border-[#E6E0D4]/70 md:h-[72px] shrink-0"
        href="/"
      >
        <VendleLogo />
        <div className="hidden md:block ml-1">
          <p className="text-[10px] text-[#5C6460] font-semibold uppercase tracking-[0.14em]">
            {isAdmin ? 'Platform Admin' : teamPermissions ? 'Team Workspace' : 'Merchant'}
          </p>
        </div>
      </Link>

      {/* Navigation */}
      <div className="flex grow flex-row justify-between space-x-1.5 overflow-y-auto px-2.5 py-2.5 md:flex-col md:space-x-0 md:space-y-1 md:px-3 md:py-3">
        <NavLinks newOrdersCount={newOrdersCount} teamPermissions={teamPermissions} isAdmin={isAdmin} />
        <div className="hidden h-auto w-full grow md:block" />
        <SignOutButton />
      </div>
    </div>
  );
}
