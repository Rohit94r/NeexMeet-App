"use client";

import { useEffect, useState, memo, useCallback } from "react";
import { PanelLeftCloseIcon, PanelLeftIcon, SearchIcon } from "lucide-react";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import { useSidebar } from "@/components/ui/sidebar";

import { DashboardCommand } from "./dashboard-command";

export const DashboardNavbar = memo(function DashboardNavbar() {
  const { state, toggleSidebar, isMobile, openMobile } = useSidebar();
  const [commandOpen, setCommandOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!mounted) return;
    
    const down = (e: KeyboardEvent) => {
      if (e.key === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setCommandOpen((open) => !open);
      }
    };

    document.addEventListener("keydown", down);
    return () => document.removeEventListener("keydown", down);
  }, [mounted]);

  if (!mounted) {
    return (
      <nav className="flex px-4 gap-x-2 items-center py-3 border-b bg-background">
        <div className="w-9 h-9" />
      </nav>
    );
  }

  return (
    <>
      <DashboardCommand open={commandOpen} setOpen={setCommandOpen} />
      <nav className="flex px-3 md:px-4 gap-x-2 md:gap-x-3 items-center py-3 border-b bg-background shrink-0">
        <Button 
          className="size-9 md:size-10 touch-target" 
          variant="outline" 
          onClick={toggleSidebar}
          aria-label={state === "collapsed" ? "Expand sidebar" : "Collapse sidebar"}
        >
          {(state === "collapsed" || isMobile) 
            ? <PanelLeftIcon className="size-4 md:size-5" /> 
            : <PanelLeftCloseIcon className="size-4 md:size-5" />
          }
        </Button>
        
        {/* Logo - only visible on mobile when sidebar is not open */}
        {!openMobile && (
          <div className="md:hidden flex items-center gap-2">
            <Link href="/dashboard" className="flex items-center gap-2">
              <span className="font-semibold text-base">NeexMeet</span>
            </Link>
          </div>
        )}
        
        {/* Search - hidden on very small screens */}
        <div className="hidden xs:block flex-1 max-w-[200px] md:max-w-[280px] ml-auto">
          <Button
            className="h-9 md:h-10 w-full justify-start font-normal text-muted-foreground hover:text-muted-foreground text-sm"
            variant="outline"
            size="sm"
            onClick={() => setCommandOpen((open) => !open)}
          >
            <SearchIcon className="size-4 mr-2" />
            <span className="hidden sm:inline">Search</span>
            <kbd className="ml-auto pointer-events-none inline-flex h-5 select-none items-center gap-1 rounded border bg-muted px-1.5 font-mono text-[10px] font-medium text-muted-foreground">
              <span className="text-xs">⌘</span>K
            </kbd>
          </Button>
        </div>
      </nav>
    </>
  );
});
