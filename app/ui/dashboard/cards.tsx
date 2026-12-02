import {
  BanknotesIcon,
  ShoppingBagIcon,
  ClipboardDocumentListIcon,
  ClockIcon,
} from '@heroicons/react/24/outline';
import { formatCurrency } from '@/app/lib/utils';

const iconMap = {
  revenue: BanknotesIcon,
  products: ShoppingBagIcon,
  orders: ClipboardDocumentListIcon,
  bestSelling: ClockIcon,
};

export default async function CardWrapper({
  stats,
}: {
  stats: {
    numberOfOrders: number;
    totalRevenue: number;
    numberOfProducts: number;
    numberOfPendingOrders: number;
  };
}) {
  return (
    <>
      <Card title="Total Revenue" value={formatCurrency(stats.totalRevenue)} type="revenue" />
      <Card title="Total Orders" value={stats.numberOfOrders} type="orders" />
      <Card title="Pending Orders" value={stats.numberOfPendingOrders} type="bestSelling" />
      <Card title="Active Products" value={stats.numberOfProducts} type="products" />
    </>
  );
}

const colorMap = {
  revenue: 'bg-[#E7F3ED] text-[#0E6B47] border-[#0E6B47]/15',
  orders: 'bg-[#EBF0F7] text-[#183153] border-[#183153]/15',
  products: 'bg-[#F3EFE6] text-[#141917] border-[#E6E0D4]',
  bestSelling: 'bg-amber-50 text-amber-800 border-amber-200/80',
};

export function Card({
  title,
  value,
  type,
}: {
  title: string;
  value: number | string;
  type: 'revenue' | 'products' | 'orders' | 'bestSelling';
}) {
  const Icon = iconMap[type];
  const colorClass = colorMap[type];

  return (
    <div className="rounded-2xl border border-[#E6E0D4] bg-white p-5 transition-colors hover:border-[#141917]/20">
      <div className="flex items-center gap-4">
        <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border ${colorClass}`}>
          {Icon ? <Icon className="h-5 w-5" /> : null}
        </div>
        <div className="min-w-0">
          <h3 className="text-xs font-semibold uppercase tracking-[0.08em] text-[#5C6460]">
            {title}
          </h3>
          <p className="mt-1 truncate text-2xl font-bold tracking-tight text-[#141917] tabular-nums">
            {value}
          </p>
        </div>
      </div>
    </div>
  );
}
