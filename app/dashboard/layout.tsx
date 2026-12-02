import SideNav from '@/app/ui/dashboard/sidenav';
import { TambariBackdrop } from '@/app/ui/patterns/tambari-backdrop';

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative flex h-screen flex-col md:flex-row md:overflow-hidden bg-[#FAF8F4] text-[#141917]">
      <TambariBackdrop variant="dashboard" />
      <div className="relative z-20 w-full flex-none md:w-64">
        <SideNav />
      </div>
      <div className="relative z-10 flex-grow p-5 md:overflow-y-auto md:p-8 lg:p-10 scrollbar-hide">
        <div className="min-h-full">{children}</div>
      </div>
    </div>
  );
}
