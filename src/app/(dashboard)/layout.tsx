"use client";

import { useIsMobile } from "@/hooks/use-mobile";
import { SidebarProvider } from "@/components/ui/sidebar";
import { DashboardSidebar } from "@/modules/dashboard/ui/components/dashboard-sidebar";
import { DashboardNavbar } from "@/modules/dashboard/ui/components/dashboard-navbar";
import { BottomTabs } from "@/components/mobile/bottom-tabs";
import { MobileHeader } from "@/components/mobile/mobile-header";

interface Props {
  children: React.ReactNode;
}

const Layout = ({ children }: Props) => {
  const isMobile = useIsMobile();
  
  if (isMobile) {
    return (
      <div className="flex flex-col h-[100dvh] w-screen bg-gray-50 overflow-hidden">
        <MobileHeader />
        <main className="flex-1 overflow-y-auto overscroll-contain pb-20 safe-area-bottom">
          {children}
        </main>
        <BottomTabs />
      </div>
    );
  }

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
      </div>
    </SidebarProvider>
  );
};

export default Layout;
