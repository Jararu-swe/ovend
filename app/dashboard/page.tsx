import Link from "next/link";
import CardWrapper from "@/app/ui/dashboard/cards";
import {
  fetchVendorStats,
  fetchUserById,
  fetchWeeklyAnalytics,
  fetchTopProducts,
} from "@/app/lib/data";
import {
  getVendorNewGuideNotifications,
  getNewGuideNotificationsCount,
} from "@/app/lib/guide-triggers";
import { getVendorSubscription } from "@/app/lib/subscriptions";
import { auth } from "@/auth";
import { isAdminUser } from "@/app/lib/kyc-admin";
import { redirect } from "next/navigation";
import CopyLinkButton from "@/app/ui/dashboard/copy-link";
import LearningHubSection from "@/app/ui/dashboard/learning-hub-section";
import ContextualGuideBanner from "@/app/ui/dashboard/contextual-guide-banner";
import ProAnalyticsSection from "@/app/ui/dashboard/pro-analytics-section";
import { TambariBackdrop } from "@/app/ui/patterns/tambari-backdrop";
import { TambariSeal, ArewaKnot } from "@/app/ui/patterns/registry";
import { lusitana } from "@/app/ui/fonts";
import {
  ArrowTrendingUpIcon,
  ShoppingBagIcon,
  ClipboardDocumentListIcon,
  LinkIcon,
} from "@heroicons/react/24/outline";

export default async function Page() {
  const session = await auth();
  const userId = session?.user?.id;

  if (!userId) {
    return null;
  }

  // If logged-in user is platform administrator, route directly to compliance & fraud portal
  const isAdmin = await isAdminUser(userId);
  if (isAdmin) {
    redirect('/dashboard/admin/compliance');
  }

  const [stats, user, weeklyAnalytics, recommendedGuides, newGuideCount, subscription, topProducts] =
    await Promise.all([
      fetchVendorStats(userId),
      fetchUserById(userId),
      fetchWeeklyAnalytics(userId),
      getVendorNewGuideNotifications(userId),
      getNewGuideNotificationsCount(userId),
      getVendorSubscription(userId),
      fetchTopProducts(userId),
    ]);

  const totalWeeklyVisits = weeklyAnalytics.reduce(
    (sum, day) => sum + Number(day.visits || 0),
    0,
  );
  const totalWeeklyOrders = weeklyAnalytics.reduce(
    (sum, day) => sum + Number(day.orders_count || 0),
    0,
  );
  const totalWeeklyRevenue = weeklyAnalytics.reduce(
    (sum, day) => sum + Number(day.revenue || 0),
    0,
  );
  const conversionRate =
    totalWeeklyVisits > 0
      ? Math.round((totalWeeklyOrders / totalWeeklyVisits) * 100)
      : 0;

  const subscriptionTier = subscription?.tier || 'starter';
  const isProOrBusiness = subscriptionTier === 'pro' || subscriptionTier === 'business';

  return (
    <div className="space-y-8">
      {/* Editorial Tambari Hero Header */}
      <div className="relative overflow-hidden rounded-2xl border border-[#E6E0D4] bg-white p-7 md:p-10">
        <TambariBackdrop variant="kraft-seal" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div>
            <div className="flex items-center gap-2.5 mb-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#E7F3ED] text-[#0E6B47] border border-[#0E6B47]/15">
                <ArewaKnot className="h-4 w-4" accentClassName="opacity-30" />
              </div>
              <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#0E6B47]">
                Merchant Workspace
              </span>
            </div>
            <h1 className={`${lusitana.className} text-3xl md:text-4xl font-bold text-[#141917] tracking-tight`}>
              Welcome back, {user?.name}
            </h1>
            <p className="mt-1.5 text-sm md:text-base text-[#5C6460] max-w-xl">
              Review today&apos;s revenue, fulfill active orders, and keep your catalog current.
            </p>
          </div>
          {user?.store_slug && (
            <div className="md:flex-shrink-0">
              <CopyLinkButton slug={user.store_slug} />
            </div>
          )}
        </div>
      </div>

      <ContextualGuideBanner vendorId={userId} currentPage="/dashboard" />

      {/* Stats Cards */}
      <section className="grid gap-4 sm:gap-5 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
        <CardWrapper stats={stats} />
      </section>

      <LearningHubSection
        guides={recommendedGuides}
        newCount={newGuideCount}
      />

      {/* Quick Actions & Live Store */}
      <div className="grid gap-5 md:grid-cols-2">
        {/* Quick Actions */}
        <div className="rounded-2xl border border-[#E6E0D4] bg-white p-6">
          <div className="flex items-center gap-3 mb-5">
            <div className="h-9 w-9 rounded-lg bg-[#F3EFE6] border border-[#E6E0D4] flex items-center justify-center">
              <LinkIcon className="h-4 w-4 text-[#141917]" />
            </div>
            <h3 className="text-xs font-bold text-[#141917] uppercase tracking-[0.14em]">
              Quick Actions
            </h3>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Link
              href="/dashboard/products"
              className="group rounded-xl border border-[#E6E0D4] bg-[#FAF8F4] p-4 text-left hover:border-[#0E6B47]/40 hover:bg-[#E7F3ED]/40 transition-colors active:scale-[0.98]"
            >
              <div className="h-8 w-8 rounded-lg bg-white border border-[#E6E0D4] group-hover:border-[#0E6B47]/25 group-hover:text-[#0E6B47] flex items-center justify-center mb-3 transition-colors">
                <ShoppingBagIcon className="h-4 w-4 text-[#141917] group-hover:text-[#0E6B47]" />
              </div>
              <p className="text-sm font-semibold text-[#141917]">Add Product</p>
              <p className="text-xs text-[#5C6460] mt-0.5">Manage catalog</p>
            </Link>
            <Link
              href="/dashboard/orders"
              className="group rounded-xl border border-[#E6E0D4] bg-[#FAF8F4] p-4 text-left hover:border-[#0E6B47]/40 hover:bg-[#E7F3ED]/40 transition-colors active:scale-[0.98]"
            >
              <div className="h-8 w-8 rounded-lg bg-white border border-[#E6E0D4] group-hover:border-[#0E6B47]/25 group-hover:text-[#0E6B47] flex items-center justify-center mb-3 transition-colors">
                <ClipboardDocumentListIcon className="h-4 w-4 text-[#141917] group-hover:text-[#0E6B47]" />
              </div>
              <p className="text-sm font-semibold text-[#141917]">View Orders</p>
              <p className="text-xs text-[#5C6460] mt-0.5">Track fulfillment</p>
            </Link>
          </div>
        </div>

        {/* Store Live Card — Adire Indigo Surface */}
        <div className="relative overflow-hidden rounded-2xl bg-[#183153] p-6 text-[#FAF8F4] border border-[#0F223D]">
          <div className="pointer-events-none absolute -bottom-10 -right-8 h-48 w-48 text-[#FAF8F4] opacity-[0.08]">
            <TambariSeal className="h-full w-full" />
          </div>

          <div className="relative z-10 flex h-full flex-col justify-between">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-2.5 py-1 text-[11px] font-semibold tracking-wider uppercase text-emerald-200 mb-4">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                Live Storefront
              </div>
              <h4 className={`${lusitana.className} text-2xl font-bold mb-2`}>
                Your storefront is open
              </h4>
              <p className="text-sm text-slate-200/90 max-w-sm mb-6">
                Share your public link on WhatsApp or Instagram so customers can browse and check out directly.
              </p>
            </div>
            <div>
              <a
                href={`/s/${user?.store_slug}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-sm font-semibold text-[#141917] bg-[#FAF8F4] rounded-xl px-4 py-2.5 hover:bg-white transition-colors active:scale-[0.98]"
              >
                <span>Open Storefront</span>
                <ArrowTrendingUpIcon className="h-4 w-4" />
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Analytics Section — Gated by subscription tier */}
      <ProAnalyticsSection
        weeklyAnalytics={weeklyAnalytics}
        totalWeeklyVisits={totalWeeklyVisits}
        totalWeeklyOrders={totalWeeklyOrders}
        totalWeeklyRevenue={totalWeeklyRevenue}
        conversionRate={conversionRate}
        topProducts={topProducts}
        isProOrBusiness={isProOrBusiness}
        subscriptionTier={subscriptionTier}
      />
    </div>
  );
}
