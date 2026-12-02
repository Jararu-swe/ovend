'use client';

import {
  HomeIcon,
  Cog6ToothIcon,
  ShoppingBagIcon,
  ClipboardDocumentListIcon,
  TicketIcon,
  UsersIcon,
  CreditCardIcon,
  BuildingStorefrontIcon,
  ShieldCheckIcon,
  ShieldExclamationIcon,
} from '@heroicons/react/24/outline';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion } from 'framer-motion';
import clsx from 'clsx';
import type { TeamMemberPermissions } from '@/app/lib/definitions';
import { CountBadge, TELEGRAM_SPRING } from '@/app/ui/motion/primitives';

const links: {
  name: string;
  href: string;
  icon: React.ComponentType<React.SVGProps<SVGSVGElement>>;
  teamPermission?: keyof TeamMemberPermissions;
  adminOnly?: boolean;
}[] = [
  { name: 'Home', href: '/dashboard', icon: HomeIcon },
  { name: 'Products', href: '/dashboard/products', icon: ShoppingBagIcon, teamPermission: 'products' },
  { name: 'Orders', href: '/dashboard/orders', icon: ClipboardDocumentListIcon, teamPermission: 'orders' },
  { name: 'Discounts', href: '/dashboard/discounts', icon: TicketIcon, teamPermission: 'orders' },
  { name: 'Team', href: '/dashboard/team', icon: UsersIcon },
  { name: 'Storefront', href: '/dashboard/customize', icon: BuildingStorefrontIcon },
  { name: 'Billing', href: '/dashboard/billing', icon: CreditCardIcon },
  { name: 'Verification', href: '/dashboard/kyc', icon: ShieldCheckIcon, teamPermission: 'settings' },
  { name: 'Settings', href: '/dashboard/settings', icon: Cog6ToothIcon, teamPermission: 'settings' },
  { name: 'Compliance', href: '/dashboard/admin/compliance', icon: ShieldExclamationIcon, adminOnly: true },
];

export default function NavLinks({
  newOrdersCount = 0,
  teamPermissions,
  isAdmin = false,
}: {
  newOrdersCount?: number;
  teamPermissions?: TeamMemberPermissions | null;
  isAdmin?: boolean;
}) {
  const pathname = usePathname();

  const visibleLinks = links.filter((link) => {
    if (link.adminOnly && !isAdmin) return false;
    if (!teamPermissions) return true;
    if (!link.teamPermission) return true;
    return teamPermissions[link.teamPermission] === true;
  });

  return (
    <>
      {visibleLinks.map((link) => {
        const LinkIcon = link.icon;
        const isActive =
          pathname === link.href ||
          (link.href !== '/dashboard' && pathname.startsWith(link.href));
        const isOrders = link.name === 'Orders';
        const showBadge = isOrders && newOrdersCount > 0;

        return (
          <Link key={link.name} href={link.href} className="block grow md:grow-0">
            <motion.div
              whileTap={{ scale: 0.975 }}
              transition={{ duration: 0.1 }}
              className={clsx(
                'group relative flex h-10 items-center justify-center gap-3 rounded-xl px-3 text-sm font-medium transition-colors duration-150 md:justify-start',
                {
                  'text-[#0E6B47] font-semibold': isActive,
                  'text-[#5C6460] hover:text-[#141917]': !isActive,
                },
              )}
            >
              {isActive ? (
                <motion.span
                  layoutId="dashboard-nav-active-pill"
                  transition={TELEGRAM_SPRING}
                  className="absolute inset-0 -z-10 rounded-xl bg-[#E7F3ED] ring-1 ring-[#0E6B47]/15"
                />
              ) : (
                <span className="absolute inset-0 -z-10 rounded-xl bg-transparent transition-colors group-hover:bg-[#F3EFE6]/70" />
              )}

              <LinkIcon
                className={clsx('w-[18px] shrink-0 transition-colors', {
                  'text-[#0E6B47]': isActive,
                  'text-[#8A918D] group-hover:text-[#141917]': !isActive,
                })}
              />
              <span className="hidden md:block">{link.name}</span>

              {showBadge && (
                <CountBadge
                  count={newOrdersCount}
                  className="ml-auto hidden md:flex h-5 min-w-[20px] bg-[#0E6B47] px-1.5 text-[10px] font-bold text-white"
                />
              )}
              {showBadge && (
                <CountBadge
                  count={newOrdersCount}
                  className="absolute -top-0.5 -right-0.5 flex h-4 min-w-[16px] bg-[#0E6B47] px-1 text-[9px] font-bold text-white md:hidden"
                />
              )}
            </motion.div>
          </Link>
        );
      })}
    </>
  );
}
