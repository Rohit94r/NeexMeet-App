"use client";

import { memo, useCallback, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useSuspenseQuery } from "@tanstack/react-query";
import { 
  PlusIcon, 
  SearchIcon, 
  VideoIcon,
  LoaderIcon,
  CalendarIcon,
  ClockIcon,
  ChevronRightIcon,
} from "lucide-react";
import { format } from "date-fns";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";

import { useTRPC } from "@/trpc/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { GeneratedAvatar } from "@/components/generated-avatar";
import { MeetingRowActions } from "../components/meeting-row-actions";
import { NewMeetingDialog } from "../components/new-meeting-dialog";
import { useMeetingsFilters } from "../../hooks/use-meetings-filters";
import { cn } from "@/lib/utils";

const statusColors: Record<string, string> = {
  upcoming: "bg-blue-100 text-blue-700",
  active: "bg-green-100 text-green-700",
  completed: "bg-gray-100 text-gray-500",
  processing: "bg-amber-100 text-amber-700",
  cancelled: "bg-red-100 text-red-600",
};

import { MeetingGetMany } from "../../types";

const MeetingCard = memo(({ meeting }: { meeting: MeetingGetMany[number] }) => {
  const isJoinable = meeting.status === "upcoming" || meeting.status === "active";
  
  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="bg-white rounded-[2rem] border border-gray-100 overflow-hidden shadow-sm active:shadow-md transition-all active:scale-[0.98]"
    >
      <div className="p-5">
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="size-12 rounded-2xl bg-gray-50 flex items-center justify-center border border-gray-100">
              <GeneratedAvatar
                seed={meeting.agent.name}
                variant="botttsNeutral"
                className="size-10"
              />
            </div>
            <div>
              <h3 className="font-bold text-gray-900 pr-4 line-clamp-1">{meeting.name}</h3>
              <p className="text-xs text-gray-500 font-medium">with {meeting.agent.name}</p>
            </div>
          </div>
          <MeetingRowActions
            meetingId={meeting.id}
            meetingName={meeting.name}
            agentId={meeting.agent.id}
            isStarred={meeting.isStarred}
            isOwner={meeting.isOwner}
            secretCode={meeting.secretCode}
          />
        </div>

        <div className="grid grid-cols-2 gap-3 mb-5">
          <div className="px-3 py-2 bg-gray-50 rounded-2xl flex items-center gap-2">
            <CalendarIcon className="size-3.5 text-gray-400" />
            <span className="text-[10px] font-bold text-gray-500 uppercase">
              {meeting.startedAt ? format(new Date(meeting.startedAt), "MMM d, yyyy") : "No date"}
            </span>
          </div>
          <div className="px-3 py-2 bg-gray-50 rounded-2xl flex items-center gap-2">
            <ClockIcon className="size-3.5 text-gray-400" />
            <span className="text-[10px] font-bold text-gray-500 uppercase">
              {meeting.duration ? `${Math.round(meeting.duration / 60)} min` : "No duration"}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {isJoinable ? (
            <Button asChild className="flex-1 h-13 rounded-2xl font-bold bg-primary hover:bg-primary shadow-lg shadow-primary/20 active:scale-95 transition-transform">
              <Link href={`/call/${meeting.id}`}>
                {meeting.status === "active" ? "JOIN LIVE" : "JOIN MEETING"}
                <ChevronRightIcon className="size-4 ml-2" />
              </Link>
            </Button>
          ) : (
            <Button asChild variant="outline" className="flex-1 h-13 rounded-2xl font-bold border-gray-100 hover:bg-gray-50 active:scale-95 transition-transform">
              <Link href={`/meetings/${meeting.id}`}>
                VIEW SUMMARY
                <ChevronRightIcon className="size-4 ml-2" />
              </Link>
            </Button>
          )}
          <Badge className={cn("h-13 px-4 rounded-2xl font-black text-[10px] uppercase tracking-widest border-none items-center flex shrink-0", statusColors[meeting.status] ?? "")}>
            {meeting.status}
          </Badge>
        </div>
      </div>
    </motion.div>
  );
});
MeetingCard.displayName = "MeetingCard";

export const MeetingsView = memo(function MeetingsView() {
  const trpc = useTRPC();
  const [filters, setFilters] = useMeetingsFilters();
  const [search, setSearch] = useState("");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  
  const { data } = useSuspenseQuery(trpc.meetings.getMany.queryOptions({
    ...filters,
  }));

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
    <div className="flex-1 bg-gray-50/50 min-h-screen">
      <NewMeetingDialog open={isDialogOpen} onOpenChange={setIsDialogOpen} />

      {/* Header Area */}
      <div className="bg-white/80 backdrop-blur-md sticky top-0 md:top-auto z-30 px-4 py-4 border-b border-gray-100">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="text-2xl font-black text-gray-900 tracking-tight">Meetings</h1>
            <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">{data.total} Total Found</p>
          </div>
        </div>
        
        <div className="relative group">
          <SearchIcon className="absolute left-4 top-1/2 -translate-y-1/2 size-4 text-gray-400 group-focus-within:text-primary transition-colors" />
          <Input
            placeholder="Search by name or agent..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-11 h-13 bg-gray-50 border-gray-100 rounded-2xl focus:ring-primary/20 focus:border-primary transition-all text-sm font-medium"
          />
        </div>
      </div>

      {/* List Section */}
      <div className="p-4 space-y-4 pb-32">
        <AnimatePresence mode="popLayout">
          {filteredMeetings.length === 0 ? (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="py-20 text-center space-y-4"
            >
              <div className="size-20 bg-gray-100 rounded-[2rem] flex items-center justify-center mx-auto">
                <VideoIcon className="size-8 text-gray-300" />
              </div>
              <div>
                <p className="font-bold text-gray-900">No meetings found</p>
                <p className="text-sm text-gray-500 mt-1">
                  {search ? "Try adjusting your search filters" : "Start your journey by creating a meeting"}
                </p>
              </div>
              {!search && (
                <Button onClick={() => setIsDialogOpen(true)} variant="outline" className="rounded-2xl font-bold border-gray-200">
                  Create Meeting
                </Button>
              )}
            </motion.div>
          ) : (
            filteredMeetings.map((meeting) => (
              <MeetingCard key={meeting.id} meeting={meeting} />
            ))
          )}
        </AnimatePresence>
      </div>

      {/* Floating Action Button (FAB) */}
      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.9 }}
        onClick={() => setIsDialogOpen(true)}
        className="fixed bottom-24 right-6 z-40 size-16 rounded-full bg-primary text-white shadow-2xl shadow-primary/40 flex items-center justify-center active:bg-primary/90 transition-colors"
      >
        <PlusIcon className="size-8" strokeWidth={3} />
      </motion.button>

      {/* Pagination Footer */}
      {data.totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 py-8 bg-white/50 border-t border-gray-100">
          {Array.from({ length: Math.min(data.totalPages, 5) }, (_, i) => i + 1).map((page) => (
            <Button
              key={page}
              variant={filters.page === page ? "default" : "outline"}
              size="sm"
              onClick={() => setFilters({ page })}
              className={cn(
                "size-10 rounded-xl font-bold transition-all",
                filters.page === page ? "shadow-lg shadow-primary/20" : "border-gray-100"
              )}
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
    <div className="flex-1 bg-gray-50 flex items-center justify-center min-h-screen">
      <div className="text-center space-y-3">
        <LoaderIcon className="size-10 animate-spin text-primary mx-auto" strokeWidth={3} />
        <p className="text-sm font-bold text-gray-400 uppercase tracking-widest">Waking up the agents...</p>
      </div>
    </div>
  );
});

export const MeetingsViewError = memo(function MeetingsViewError() {
  return (
    <div className="flex-1 bg-gray-50 flex items-center justify-center min-h-screen p-6">
      <div className="text-center p-8 bg-white rounded-[2rem] border border-gray-100 shadow-sm space-y-4 max-w-xs">
        <div className="size-16 bg-red-50 rounded-2xl flex items-center justify-center mx-auto text-red-500">
          <VideoIcon className="size-8" />
        </div>
        <div>
          <p className="font-bold text-gray-900">Sync Failure</p>
          <p className="text-xs text-gray-500 mt-1 uppercase tracking-wider font-bold">Failed to load meeting stack</p>
        </div>
        <Button onClick={() => window.location.reload()} variant="outline" className="w-full rounded-2xl font-bold border-gray-100">
          RETRY CONNECTION
        </Button>
      </div>
    </div>
  );
});
