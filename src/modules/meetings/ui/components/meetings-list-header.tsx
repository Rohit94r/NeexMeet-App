"use client";

import { useState, memo, useCallback } from "react";
import { LogInIcon, PlusIcon, XCircleIcon } from "lucide-react";

import { DEFAULT_PAGE } from "@/constants";
import { Button } from "@/components/ui/button";

import { StatusFilter } from "./status-filter";
import { AgentIdFilter } from "./agent-id-filter";
import { NewMeetingDialog } from "./new-meeting-dialog";
import { JoinMeetingCodeDialog } from "./join-meeting-code-dialog";
import { MeetingsSearchFilter } from "./meetings-search-filter";
import { useMeetingsFilters } from "../../hooks/use-meetings-filters";

export const MeetingsListHeader = memo(function MeetingsListHeader() {
  const [filters, setFilters] = useMeetingsFilters();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isJoinDialogOpen, setIsJoinDialogOpen] = useState(false);

  const isAnyFilterModified =
    !!filters.status || !!filters.search || !!filters.agentId;

  const onClearFilters = useCallback(() => {
    setFilters({
      status: null,
      agentId: "",
      search: "",
      page: DEFAULT_PAGE,
    });
  }, [setFilters]);

  return (
    <>
      <NewMeetingDialog open={isDialogOpen} onOpenChange={setIsDialogOpen} />
      <JoinMeetingCodeDialog
        open={isJoinDialogOpen}
        onOpenChange={setIsJoinDialogOpen}
      />
      <div className="py-3 md:py-4 px-3 md:px-8 flex flex-col gap-3 md:gap-y-4">
        {/* Header row */}
        <div className="flex items-center justify-between gap-2">
          <h5 className="font-medium text-lg md:text-xl">My Meetings</h5>
          <div className="flex items-center gap-2">
            <Button 
              variant="outline" 
              size="sm"
              onClick={() => setIsJoinDialogOpen(true)}
              className="touch-target text-xs md:text-sm h-9 md:h-10 px-2 md:px-3"
            >
              <LogInIcon className="size-3 md:size-4" />
              <span className="hidden sm:inline">Join</span>
            </Button>
            <Button 
              onClick={() => setIsDialogOpen(true)}
              size="sm"
              className="touch-target text-xs md:text-sm h-9 md:h-10 px-2 md:px-3"
            >
              <PlusIcon className="size-3 md:size-4" />
              <span className="hidden sm:inline">New</span>
            </Button>
          </div>
        </div>
        
        {/* Filters - horizontal scroll on mobile */}
        <div className="flex items-center gap-x-2 overflow-x-auto pb-1 -mx-1 px-1 touch-pan-y">
          <MeetingsSearchFilter />
          <StatusFilter />
          <AgentIdFilter />
          {isAnyFilterModified && (
            <Button 
              variant="outline" 
              size="sm"
              onClick={onClearFilters}
              className="touch-target shrink-0 text-xs h-8"
            >
              <XCircleIcon className="size-3 md:size-4" />
              <span className="hidden sm:inline">Clear</span>
            </Button>
          )}
        </div>
      </div>
    </>
  );
});
