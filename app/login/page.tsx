import LoginForm from '@/app/ui/login-form';
import { AuthShell } from '@/app/ui/auth-shell';
import { Suspense } from 'react';

export default function Page() {
  return (
    <AuthShell
      title="Welcome back to your storefront."
      subtitle="Track live orders, update inventory, and request payouts from one calm merchant workspace."
    >
      <Suspense
        fallback={
          <div className="w-full rounded-2xl border border-[#E6E0D4] bg-white p-8 shadow-sm">
            <div className="animate-pulse space-y-4">
              <div className="h-7 bg-[#F3EFE6] rounded w-3/4"></div>
              <div className="h-4 bg-[#F3EFE6] rounded w-1/2"></div>
              <div className="h-10 bg-[#F3EFE6] rounded"></div>
              <div className="h-10 bg-[#F3EFE6] rounded"></div>
            </div>
          </div>
        }
      >
        <LoginForm />
      </Suspense>
    </AuthShell>
  );
}
