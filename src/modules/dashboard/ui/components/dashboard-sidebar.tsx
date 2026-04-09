"use client";

import { memo, useMemo, useCallback } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { BotIcon, VideoIcon, LayoutDashboardIcon, UsersIcon } from "lucide-react";

import { cn } from "@/lib/utils";
import { Separator } from "@/components/ui/separator";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";

import { DashboardUserButton } from "./dashboard-user-button";

const firstSection = [
  {
    icon: VideoIcon,
    label: "Meetings",
    href: "/meetings",
  },
  {
    icon: BotIcon,
    label: "Agents",
    href: "/agents",
  },
  {
    icon: UsersIcon,
    label: "Rooms",
    href: "/rooms",
  },
  {
    icon: LayoutDashboardIcon,
    label: "Workspace",
    href: "/workspace",
  },
];

// Memoized sidebar menu item to prevent re-renders
const SidebarMenuItemComponent = memo(({ 
  item, 
  isActive 
}: { 
  item: typeof firstSection[0]; 
  isActive: boolean;
}) => {
  return (
    <SidebarMenuItem>
      <SidebarMenuButton
        asChild
        isActive={isActive}
        className={cn(
          "h-11 md:h-10 touch-target",
          isActive 
            ? "bg-sidebar-accent text-sidebar-accent-foreground" 
            : "hover:bg-sidebar-accent/50"
        )}
      >
        <Link href={item.href}>
          <item.icon className="size-5 md:size-4" />
          <span className="text-sm font-medium tracking-tight">
            {item.label}
          </span>
        </Link>
      </SidebarMenuButton>
    </SidebarMenuItem>
  );
});

SidebarMenuItemComponent.displayName = "SidebarMenuItemComponent";

export const DashboardSidebar = memo(function DashboardSidebar() {
  const pathname = usePathname();

  const menuItems = useMemo(() => {
    return firstSection.map((item) => (
      <SidebarMenuItemComponent 
        key={item.href} 
        item={item} 
        isActive={pathname === item.href} 
      />
    ));
  }, [pathname]);

  return (
    <Sidebar>
      <SidebarHeader className="text-sidebar-accent-foreground">
        <Link href="/dashboard" className="flex items-center gap-2 px-2 pt-2">
          <Image
            src="/logo.png"
            height={32}
            width={32}
            alt="NeexMeet"
            priority
            className="h-8 w-8 object-contain"
          />
          <p className="text-lg md:text-2xl font-semibold">NeexMeet</p>
        </Link>
      </SidebarHeader>
      <div className="px-4 py-2">
        <Separator className="opacity-10 text-[#5D6B68]" />
      </div>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              {menuItems}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter className="text-white">
        <DashboardUserButton />
      </SidebarFooter>
    </Sidebar>
  );
});
