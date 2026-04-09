"use client";

import { SidebarProvider } from "@/components/ui/sidebar";
import { DashboardSidebar } from "@/modules/dashboard/ui/components/dashboard-sidebar";
import { DashboardNavbar } from "@/modules/dashboard/ui/components/dashboard-navbar";
import { MobileBottomNav } from "@/modules/dashboard/ui/components/mobile-bottom-nav";
interface Props {
  children: React.ReactNode;
}

const Layout = ({ children }: Props) => {
  return (
    <SidebarProvider>
      <div className="flex h-screen w-screen bg-gray-50 overflow-hidden">
        {/* Sidebar - only visible on desktop */}
        <div className="hidden md:block">
          <DashboardSidebar />
        </div>
        
        {/* Main content area */}
        <main className="flex-1 flex flex-col min-w-0 overflow-hidden">
          <DashboardNavbar />
          <div className="flex-1 overflow-y-auto overscroll-contain">
            {children}
          </div>
        </main>
        
        {/* Mobile Bottom Navigation */}
        <MobileBottomNav />
      </div>
    </SidebarProvider>
  );
};

export default Layout;
