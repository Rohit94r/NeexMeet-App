"use client";

import { memo, useMemo } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import {
  BotIcon,
  VideoIcon,
  CheckCircleIcon,
  PlusIcon,
  ArrowRightIcon,
  SparklesIcon,
  UsersIcon,
  CalendarIcon,
  ClockIcon,
} from "lucide-react";
import { format } from "date-fns";
import { motion } from "framer-motion";

import { useTRPC } from "@/trpc/client";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { GeneratedAvatar } from "@/components/generated-avatar";
import { cn } from "@/lib/utils";

const statusColors: Record<string, string> = {
  upcoming: "bg-blue-100 text-blue-700",
  active: "bg-green-100 text-green-700",
  completed: "bg-gray-100 text-gray-600",
  processing: "bg-amber-100 text-amber-700",
  cancelled: "bg-red-100 text-red-600",
};

import { MeetingGetMany } from "@/modules/meetings/types";

// Horizontal Pulse Item (Story Style)
const PulseItem = memo(({ meeting }: { meeting: MeetingGetMany[number] }) => (
  <Link
    href={`/call/${meeting.id}`}
    className="flex flex-col items-center gap-1.5 shrink-0 group active:scale-95 transition-transform"
  >
    <div className="relative p-1 rounded-full bg-gradient-to-tr from-amber-500 to-primary ring-2 ring-white shadow-md">
      <div className="bg-white rounded-full p-0.5">
        <GeneratedAvatar
          seed={meeting.agent.name}
          variant="botttsNeutral"
          className="size-14 rounded-full"
        />
      </div>
      {meeting.status === "active" && (
        <span className="absolute bottom-0 right-0 size-4 bg-green-500 border-2 border-white rounded-full animate-pulse" />
      )}
    </div>
    <span className="text-[10px] font-semibold text-gray-700 truncate w-16 text-center">
      {meeting.name?.split(' ')[0] ?? 'Meeting'}
    </span>
  </Link>
));
PulseItem.displayName = "PulseItem";

// Large Action Card
const ActionCard = memo(({ 
  title, 
  icon: Icon, 
  color, 
  href, 
  description 
}: { 
  title: string; 
  icon: React.ElementType; 
  color: string; 
  href: string; 
  description: string;
}) => (
  <Link
    href={href}
    className="flex flex-col p-4 bg-white rounded-3xl border border-gray-100 shadow-sm active:scale-[0.97] transition-all group"
  >
    <div className={cn("size-12 rounded-2xl flex items-center justify-center mb-3 transition-colors", color)}>
      <Icon className="size-6 text-white" />
    </div>
    <h3 className="font-bold text-gray-900 group-hover:text-primary transition-colors">{title}</h3>
    <p className="text-xs text-gray-500 mt-1 line-clamp-2 leading-relaxed">{description}</p>
  </Link>
));
ActionCard.displayName = "ActionCard";

export const HomeView = memo(function HomeView() {
  const trpc = useTRPC();

  const meetingsQuery = useQuery(trpc.meetings.getMany.queryOptions({ pageSize: 5 }));
  const activeMeetingsQuery = useQuery(trpc.meetings.getMany.queryOptions({ pageSize: 10, status: "active" as "active" }));

  const meetings = meetingsQuery.data?.items ?? [];
  const activeMeetings = activeMeetingsQuery.data?.items ?? [];

  return (
    <div className="flex-1 space-y-6 pb-24">
      {/* 1. Pulse Section (Active Meetings/Recent Highlights) */}
      <section className="bg-white py-4 border-b border-gray-100">
        <div className="flex items-center justify-between px-4 mb-3">
          <h2 className="text-sm font-bold text-gray-400 uppercase tracking-widest">Active Pulse</h2>
          <Badge variant="secondary" className="bg-green-50 text-green-700 border-none text-[10px]">
            {activeMeetings.length} Live
          </Badge>
        </div>
        <div className="flex gap-4 px-4 overflow-x-auto no-scrollbar pb-2">
          {/* Create New Story */}
          <Link href="/meetings" className="flex flex-col items-center gap-1.5 shrink-0 active:scale-95 transition-transform">
            <div className="size-16 rounded-full border-2 border-dashed border-gray-200 flex items-center justify-center bg-gray-50">
              <PlusIcon className="size-6 text-gray-400" />
            </div>
            <span className="text-[10px] font-semibold text-gray-400">New</span>
          </Link>
          
          {activeMeetings.length > 0 ? (
            activeMeetings.map((m) => <PulseItem key={m.id} meeting={m} />)
          ) : (
            <div className="flex items-center gap-4 opacity-50 italic text-[10px] py-4 text-gray-400">
              No live meetings at the moment
            </div>
          )}
        </div>
      </section>

      <div className="px-4 space-y-8">
        {/* 2. Welcome & Hero */}
        <motion.div 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-1"
        >
          <h1 className="text-2xl font-black tracking-tight text-gray-900">Good morning!</h1>
          <p className="text-sm text-gray-500 font-medium">Ready for your meetings today?</p>
        </motion.div>

        {/* 3. Primary Actions */}
        <div className="grid grid-cols-2 gap-4">
          <ActionCard 
            title="Create Meeting"
            icon={PlusIcon}
            color="bg-primary"
            href="/meetings"
            description="Start a new AI-powered session"
          />
          <ActionCard 
            title="Join Room"
            icon={UsersIcon}
            color="bg-purple-600"
            href="/rooms"
            description="Collaborate with your team"
          />
        </div>

        {/* 4. Recent Activity Feed */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-gray-900">Recent Activity</h2>
            <Link href="/meetings" className="text-xs font-semibold text-primary hover:underline underline-offset-4">
              View all
            </Link>
          </div>

          <div className="space-y-3">
            {meetingsQuery.isLoading ? (
              Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="h-20 bg-gray-100 rounded-2xl animate-pulse" />
              ))
            ) : meetings.length === 0 ? (
              <div className="py-12 text-center bg-white rounded-3xl border border-dashed border-gray-200">
                <p className="text-sm text-gray-400">No recent activity found.</p>
              </div>
            ) : (
              meetings.map((meeting) => (
                <Link
                  key={meeting.id}
                  href={`/meetings/${meeting.id}`}
                  className="group flex flex-col p-4 bg-white rounded-2xl border border-gray-100 shadow-sm active:bg-gray-50 transition-all"
                >
                  <div className="flex items-start gap-3">
                    <GeneratedAvatar
                      seed={meeting.agent.name}
                      variant="botttsNeutral"
                      className="size-10 rounded-xl"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-0.5">
                        <p className="font-bold text-gray-900 pr-2">{meeting.name}</p>
                        <Badge className={cn("text-[10px] font-bold px-2 py-0 border-none", statusColors[meeting.status] ?? "")}>
                          {meeting.status}
                        </Badge>
                      </div>
                      <div className="flex items-center gap-3 text-[10px] text-gray-400 font-semibold uppercase tracking-wider">
                        <span className="flex items-center gap-1">
                          <CalendarIcon className="size-3" strokeWidth={3} />
                          {format(new Date(meeting.createdAt), "MMM d")}
                        </span>
                        <span className="flex items-center gap-1">
                          <ClockIcon className="size-3" strokeWidth={3} />
                          {format(new Date(meeting.createdAt), "hh:mm a")}
                        </span>
                      </div>
                    </div>
                  </div>
                  
                  {meeting.status === "completed" && (
                    <div className="mt-4 pt-4 border-t border-gray-50 flex items-center justify-between">
                      <div className="flex -space-x-2">
                        {Array.from({ length: 3 }).map((_, i) => (
                          <div key={i} className="size-6 rounded-full bg-gray-100 border-2 border-white flex items-center justify-center text-[8px] font-bold text-gray-400">
                            AI
                          </div>
                        ))}
                      </div>
                      <span className="text-[10px] font-bold text-primary group-hover:translate-x-1 transition-transform inline-flex items-center gap-1">
                        VIEW INSIGHTS <ArrowRightIcon className="size-3" />
                      </span>
                    </div>
                  )}
                </Link>
              ))
            )}
          </div>
        </section>

        {/* 5. Quick Insights / Pro Tip */}
        <section className="bg-gradient-to-br from-primary to-primary-foreground p-6 rounded-3xl text-white shadow-xl shadow-primary/20 relative overflow-hidden">
          <div className="relative z-10 space-y-2">
            <div className="flex items-center gap-2 mb-2">
              <SparklesIcon className="size-5 text-amber-300" />
              <span className="text-[10px] font-black uppercase tracking-[0.2em] opacity-80">Pro Tip</span>
            </div>
            <h3 className="text-lg font-black leading-tight">Automate your documentation</h3>
            <p className="text-xs font-medium opacity-90 leading-relaxed">
              Enable your AI agent to auto-generate meeting minutes and sync tasks directly to your workspace.
            </p>
            <Button variant="secondary" size="sm" className="mt-4 font-bold text-xs rounded-full h-8 px-5">
              Learn more
            </Button>
          </div>
          <div className="absolute -bottom-6 -right-6 size-32 bg-white/10 rounded-full blur-2xl" />
        </section>
      </div>
    </div>
  );
});
