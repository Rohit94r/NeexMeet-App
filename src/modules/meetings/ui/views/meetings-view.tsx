"use client";

import { memo, useCallback, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useSuspenseQuery } from "@tanstack/react-query";
import { 
  PlusIcon, 
  SearchIcon, 
  FilterIcon,
  VideoIcon,
  LoaderIcon,
} from "lucide-react";
import { format } from "date-fns";
import Link from "next/link";

import { useTRPC } from "@/trpc/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { GeneratedAvatar } from "@/components/generated-avatar";
import { MeetingRowActions } from "../components/meeting-row-actions";
import { NewMeetingDialog } from "../components/new-meeting-dialog";
import { useMeetingsFilters } from "../../hooks/use-meetings-filters";
import { MeetingsListHeader } from "../components/meetings-list-header";
import { cn } from "@/lib/utils";

const statusColors: Record<string, string> = {
  upcoming: "bg-blue-100 text-blue-700",
  active: "bg-green-100 text-green-700",
  completed: "bg-gray-100 text-gray-600",
  processing: "bg-amber-100 text-amber-700",
  cancelled: "bg-red-100 text-red-600",
};

const statusIcons: Record<string, typeof LoaderIcon> = {
  upcoming: VideoIcon,
  active: LoaderIcon,
  completed: VideoIcon,
  processing: LoaderIcon,
  cancelled: VideoIcon,
};

// Meeting card for mobile
const MeetingCard = memo(({ meeting }: { meeting: {
  id: string;
  name: string;
  status: string;
  createdAt: string | null;
  startedAt: string | null;
  agent: { name: string };
  secretCode: string;
  duration: number | null;
  isStarred: boolean;
  isOwner: boolean;
}}) => {
  const isJoinable = meeting.status === "upcoming" || meeting.status === "active";
  const StatusIcon = statusIcons[meeting.status] || VideoIcon;
  
  return (
    <div className="bg-white rounded-xl border border-gray-100 overflow-hidden shadow-sm">
      <Link
        href={isJoinable ? `/call/${meeting.id}` : `/meetings/${meeting.id}`}
        className="block p-4 touch-target active:bg-gray-50 transition-colors"
      >
        <div className="flex items-start gap-3">
          <GeneratedAvatar
            seed={meeting.agent.name}
            variant="botttsNeutral"
            className="size-12 shrink-0"
          />
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <h3 className="font-semibold text-base truncate">{meeting.name}</h3>
              {meeting.isStarred && (
                <span className="text-amber-400">★</span>
              )}
            </div>
            <p className="text-sm text-gray-500 truncate">{meeting.agent.name}</p>
            <div className="flex items-center gap-3 mt-2">
              <Badge className={cn("text-[10px] px-2 py-0.5", statusColors[meeting.status] ?? "")}>
                <StatusIcon className={cn("size-3 mr-1", meeting.status === "processing" && "animate-spin")} />
                {meeting.status}
              </Badge>
              <span className="text-xs text-gray-400">
                {meeting.startedAt ? format(new Date(meeting.startedAt), "MMM d") : ""}
              </span>
            </div>
          </div>
        </div>
      </Link>
      
      <div className="flex items-center justify-between px-4 py-3 bg-gray-50/50 border-t border-gray-100">
        <div className="flex items-center gap-2">
          <span className="text-xs text-gray-400 font-mono tracking-wider">
            {meeting.secretCode}
          </span>
          {meeting.duration && (
            <span className="text-xs text-gray-400">
              · {Math.round(meeting.duration / 60)}min
            </span>
          )}
        </div>
        <MeetingRowActions
          meetingId={meeting.id}
          meetingName={meeting.name}
          agentId={meeting.agent.name}
          isStarred={meeting.isStarred}
          isOwner={meeting.isOwner}
          secretCode={meeting.secretCode}
        />
      </div>
    </div>
  );
});
MeetingCard.displayName = "MeetingCard";

export const MeetingsView = memo(function MeetingsView() {
  const trpc = useTRPC();
  const router = useRouter();
  const [filters, setFilters] = useMeetingsFilters();
  const [search, setSearch] = useState("");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  
  const { data } = useSuspenseQuery(trpc.meetings.getMany.queryOptions({
    ...filters,
  }));

  const handleRowClick = useCallback((row: typeof data.items[0]) => {
    router.push(`/meetings/${row.id}`);
  }, [router]);

  const handlePageChange = useCallback((page: number) => {
    setFilters({ page });
  }, [setFilters]);

  // Filter meetings based on search
  const filteredMeetings = useMemo(() => {
    if (!search.trim()) return data.items;
    const searchLower = search.toLowerCase();
    return data.items.filter(
      (m) =>
        m.name.toLowerCase().includes(searchLower) ||
        m.agent.name.toLowerCase().includes(searchLower)
    );
  }, [data.items, search]);

  return (
    <div className="flex-1 pb-20 md:pb-6 bg-gray-50 min-h-screen">
      <NewMeetingDialog open={isDialogOpen} onOpenChange={setIsDialogOpen} />
      {/* Header */}
      <div className="bg-white px-4 py-4 border-b border-gray-100">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="text-xl font-bold">Meetings</h1>
            <p className="text-sm text-gray-500">{data.total} total</p>
          </div>
          <Button size="sm" onClick={() => setIsDialogOpen(true)} className="touch-target">
            <PlusIcon className="size-4 mr-1" />
            <span className="hidden sm:inline">New</span>
          </Button>
        </div>
        
        {/* Search */}
        <div className="relative">
          <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-gray-400" />
          <Input
            placeholder="Search meetings..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 h-11 bg-gray-50 border-gray-200 touch-target"
          />
        </div>
      </div>

      {/* Content */}
      <div className="p-3 space-y-3">
        {filteredMeetings.length === 0 ? (
          <div className="bg-white rounded-xl border border-gray-100 p-8 text-center">
            <VideoIcon className="size-10 text-gray-300 mx-auto mb-3" />
            <p className="font-medium text-gray-600">No meetings found</p>
            <p className="text-sm text-gray-400 mt-1">
              {search ? "Try a different search" : "Create your first meeting"}
            </p>
          </div>
        ) : (
          filteredMeetings.map((meeting) => (
            <MeetingCard key={meeting.id} meeting={meeting} />
          ))
        )}
      </div>

      {/* Pagination */}
      {data.totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 py-4 pb-24 md:pb-4">
          {Array.from({ length: data.totalPages }, (_, i) => i + 1).map((page) => (
            <Button
              key={page}
              variant={filters.page === page ? "default" : "outline"}
              size="sm"
              onClick={() => handlePageChange(page)}
              className="size-8 touch-target"
            >
              {page}
            </Button>
          ))}
        </div>
      )}
    </div>
  );
});

export const MeetingsViewLoading = memo(function MeetingsViewLoading() {
  return (
    <div className="flex-1 pb-20 md:pb-6 bg-gray-50 min-h-screen flex items-center justify-center">
      <div className="text-center">
        <LoaderIcon className="size-8 animate-spin text-primary mx-auto mb-2" />
        <p className="text-sm text-gray-500">Loading meetings...</p>
      </div>
    </div>
  );
});

export const MeetingsViewError = memo(function MeetingsViewError() {
  return (
    <div className="flex-1 pb-20 md:pb-6 bg-gray-50 min-h-screen flex items-center justify-center">
      <div className="text-center p-4">
        <p className="font-medium text-red-600">Error loading meetings</p>
        <p className="text-sm text-gray-500 mt-1">Please try again</p>
      </div>
    </div>
  );
});
