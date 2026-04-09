"use client";

import { memo, useMemo } from "react";
import Link from "next/link";
import Image from "next/image";
import { useQuery } from "@tanstack/react-query";
import {
  BotIcon,
  VideoIcon,
  CheckCircleIcon,
  CalendarClockIcon,
  PlusIcon,
  LogInIcon,
  ArrowRightIcon,
  PlayIcon,
  SparklesIcon,
  UsersIcon,
} from "lucide-react";
import { format } from "date-fns";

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

// Simple stat card for mobile
const StatCard = memo(({ stat }: { stat: {
  label: string;
  value: number;
  icon: typeof VideoIcon;
  href: string;
  color: string;
  bg: string;
} }) => (
  <Link
    href={stat.href}
    className="flex flex-col items-center p-4 bg-white rounded-2xl border border-gray-100 touch-target active:scale-[0.98] transition-transform shadow-sm"
  >
    <div className={cn("w-12 h-12 rounded-full flex items-center justify-center mb-2", stat.bg)}>
      <stat.icon className={cn("size-5", stat.color)} />
    </div>
    <p className="text-2xl font-bold">{stat.value}</p>
    <p className="text-xs text-gray-500 mt-1">{stat.label}</p>
  </Link>
));
StatCard.displayName = "StatCard";

// Meeting card for mobile list
const MeetingCard = memo(({ meeting }: { meeting: {
  id: string;
  name: string;
  status: string;
  createdAt: string;
  agent: { name: string };
}}) => {
  const isJoinable = meeting.status === "upcoming" || meeting.status === "active";
  
  return (
    <Link
      href={isJoinable ? `/call/${meeting.id}` : `/meetings/${meeting.id}`}
      className="flex items-center gap-3 p-4 bg-white rounded-xl border border-gray-100 touch-target active:bg-gray-50 transition-colors"
    >
      <GeneratedAvatar
        seed={meeting.agent.name}
        variant="botttsNeutral"
        className="size-10 shrink-0"
      />
      <div className="flex-1 min-w-0">
        <p className="font-medium text-sm truncate">{meeting.name}</p>
        <p className="text-xs text-gray-500 truncate">
          {meeting.agent.name} · {format(new Date(meeting.createdAt), "MMM d")}
        </p>
      </div>
      <Badge className={cn("text-[10px] px-2 py-0.5 shrink-0", statusColors[meeting.status] ?? "")}>
        {meeting.status}
      </Badge>
    </Link>
  );
});
MeetingCard.displayName = "MeetingCard";

export const HomeView = memo(function HomeView() {
  const trpc = useTRPC();

  const meetings = useQuery(trpc.meetings.getMany.queryOptions({ pageSize: 5 }));
  const agents = useQuery(trpc.agents.getMany.queryOptions({ pageSize: 100 }));
  const allMeetings = useQuery(trpc.meetings.getMany.queryOptions({ pageSize: 100 }));

  const totalMeetings = allMeetings.data?.total ?? 0;
  const totalAgents = agents.data?.total ?? 0;
  const completedMeetings = allMeetings.data?.items.filter((m) => m.status === "completed").length ?? 0;
  const upcomingMeetings = allMeetings.data?.items.filter((m) => m.status === "upcoming").length ?? 0;

  const stats = useMemo(() => [
    {
      label: "Meetings",
      value: totalMeetings,
      icon: VideoIcon,
      href: "/meetings",
      color: "text-blue-600",
      bg: "bg-blue-50",
    },
    {
      label: "Agents",
      value: totalAgents,
      icon: BotIcon,
      href: "/agents",
      color: "text-purple-600",
      bg: "bg-purple-50",
    },
    {
      label: "Completed",
      value: completedMeetings,
      icon: CheckCircleIcon,
      href: "/meetings?status=completed",
      color: "text-green-600",
      bg: "bg-green-50",
    },
    {
      label: "Upcoming",
      value: upcomingMeetings,
      icon: CalendarClockIcon,
      href: "/meetings?status=upcoming",
      color: "text-amber-600",
      bg: "bg-amber-50",
    },
  ], [totalMeetings, totalAgents, completedMeetings, upcomingMeetings]);

  const statCards = useMemo(() => stats.map((stat) => (
    <StatCard key={stat.label} stat={stat} />
  )), [stats]);

  const meetingItems = useMemo(() => 
    meetings.data?.items.map((meeting) => (
      <MeetingCard key={meeting.id} meeting={meeting} />
    )) ?? [], 
    [meetings.data?.items]
  );

  return (
    <div className="flex-1 pb-20 md:pb-6 bg-gray-50 min-h-screen">
      {/* Header */}
      <div className="bg-white px-4 py-4 md:hidden">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Image src="/logo.png" alt="NeexMeet" width={32} height={32} className="h-8 w-8" />
            <span className="font-semibold text-base">NeexMeet</span>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="px-3 py-4 md:py-6 md:px-8 space-y-4 md:space-y-6">
        {/* Welcome */}
        <div>
          <h1 className="text-xl md:text-2xl font-bold">Dashboard</h1>
          <p className="text-sm text-gray-500 mt-1">
            Overview of your meetings and AI agents
          </p>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-2 gap-3">
          <Button asChild className="h-12 touch-target shadow-sm">
            <Link href="/meetings">
              <PlusIcon className="size-4 mr-2" />
              New Meeting
            </Link>
          </Button>
          <Button asChild variant="outline" className="h-12 touch-target shadow-sm">
            <Link href="/agents">
              <BotIcon className="size-4 mr-2" />
              New Agent
            </Link>
          </Button>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {statCards}
        </div>

        {/* Recent Meetings */}
        <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden shadow-sm">
          <div className="flex items-center justify-between px-4 py-3 border-b border-gray-50">
            <div className="flex items-center gap-2">
              <VideoIcon className="size-4 text-gray-400" />
              <h2 className="font-semibold text-sm">Recent Meetings</h2>
            </div>
            <Button asChild variant="ghost" size="sm" className="text-xs h-8">
              <Link href="/meetings">
                View all
                <ArrowRightIcon className="size-3 ml-1" />
              </Link>
            </Button>
          </div>
          <div className="divide-y divide-gray-50">
            {meetings.isPending ? (
              <div className="px-4 py-8 text-center text-sm text-gray-400">Loading...</div>
            ) : meetings.data?.items.length === 0 ? (
              <div className="px-4 py-8 text-center text-sm text-gray-400">
                No meetings yet.
              </div>
            ) : (
              meetingItems
            )}
          </div>
        </div>

        {/* How it works section */}
        <div className="bg-white rounded-2xl border border-gray-100 p-4 shadow-sm">
          <h2 className="font-semibold text-sm mb-4 flex items-center gap-2">
            <SparklesIcon className="size-4 text-primary" />
            How it works
          </h2>
          <div className="space-y-3">
            {[
              { icon: VideoIcon, title: "Create a Meeting", desc: "Schedule a video meeting" },
              { icon: BotIcon, title: "Add an Agent", desc: "AI joins your meeting" },
              { icon: PlayIcon, title: "Start Meeting", desc: "AI takes notes automatically" },
            ].map((item, idx) => (
              <div key={idx} className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                  <item.icon className="size-4 text-primary" />
                </div>
                <div>
                  <p className="text-sm font-medium">{item.title}</p>
                  <p className="text-xs text-gray-500">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
});
