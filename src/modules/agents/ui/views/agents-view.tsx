"use client";

import { memo, useCallback, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useSuspenseQuery } from "@tanstack/react-query";
import { 
  PlusIcon, 
  SearchIcon, 
  BotIcon,
  LoaderIcon,
  MoreVerticalIcon,
  PencilIcon,
  TrashIcon,
  CopyIcon,
} from "lucide-react";
import Link from "next/link";

import { useTRPC } from "@/trpc/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { GeneratedAvatar } from "@/components/generated-avatar";
import { useAgentsFilters } from "../../hooks/use-agents-filters";
import { DataPagination } from "../components/data-pagination";
import { cn } from "@/lib/utils";

// Agent card for mobile
const AgentCard = memo(({ agent }: { 
  agent: {
    id: string;
    name: string;
    instructions: string | null;
    meetingCount: number;
  };
}) => {
  return (
    <Link
      href={`/agents/${agent.id}`}
      className="block bg-white rounded-xl border border-gray-100 p-4 shadow-sm touch-target active:bg-gray-50 transition-colors"
    >
      <div className="flex items-start gap-3">
        <GeneratedAvatar
          seed={agent.name}
          variant="botttsNeutral"
          className="size-12 shrink-0"
        />
        <div className="flex-1 min-w-0">
          <h3 className="font-semibold text-base truncate">{agent.name}</h3>
          <p className="text-sm text-gray-500 truncate mt-1">
            {agent.instructions?.slice(0, 60) || "No instructions set"}
            {(agent.instructions?.length ?? 0) > 60 ? "..." : ""}
          </p>
          <p className="text-xs text-gray-400 mt-2">
            {agent.meetingCount} meetings
          </p>
        </div>
      </div>
    </Link>
  );
});
AgentCard.displayName = "AgentCard";

export const AgentsView = memo(function AgentsView() {
  const router = useRouter();
  const [filters, setFilters] = useAgentsFilters();
  const [search, setSearch] = useState("");

  const trpc = useTRPC();
  const { data } = useSuspenseQuery(trpc.agents.getMany.queryOptions({
    ...filters,
  }));

  const handleRowClick = useCallback((row: typeof data.items[0]) => {
    router.push(`/agents/${row.id}`);
  }, [router]);

  const handlePageChange = useCallback((page: number) => {
    setFilters({ page });
  }, [setFilters]);

  // Filter agents based on search
  const filteredAgents = useMemo(() => {
    if (!search.trim()) return data.items;
    const searchLower = search.toLowerCase();
    return data.items.filter(
      (a) =>
        a.name.toLowerCase().includes(searchLower) ||
        a.instructions?.toLowerCase().includes(searchLower)
    );
  }, [data.items, search]);

  return (
    <div className="flex-1 pb-20 md:pb-6 bg-gray-50 min-h-screen">
      {/* Header */}
      <div className="bg-white px-4 py-4 border-b border-gray-100">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="text-xl font-bold">Agents</h1>
            <p className="text-sm text-gray-500">{data.total} total</p>
          </div>
          <Button size="sm" className="touch-target">
            <PlusIcon className="size-4 mr-1" />
            <span className="hidden sm:inline">New</span>
          </Button>
        </div>
        
        {/* Search */}
        <div className="relative">
          <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-gray-400" />
          <Input
            placeholder="Search agents..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 h-11 bg-gray-50 border-gray-200 touch-target"
          />
        </div>
      </div>

      {/* Content */}
      <div className="p-3 space-y-3">
        {filteredAgents.length === 0 ? (
          <div className="bg-white rounded-xl border border-gray-100 p-8 text-center">
            <BotIcon className="size-10 text-gray-300 mx-auto mb-3" />
            <p className="font-medium text-gray-600">No agents found</p>
            <p className="text-sm text-gray-400 mt-1">
              {search ? "Try a different search" : "Create your first agent"}
            </p>
          </div>
        ) : (
          filteredAgents.map((agent) => (
            <AgentCard 
              key={agent.id} 
              agent={agent} 
            />
          ))
        )}
      </div>

      {/* Pagination */}
      {data.totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 py-4 pb-24 md:pb-4">
          <DataPagination
            page={filters.page}
            totalPages={data.totalPages}
            onPageChange={handlePageChange}
          />
        </div>
      )}
    </div>
  );
});

export const AgentsViewLoading = memo(function AgentsViewLoading() {
  return (
    <div className="flex-1 pb-20 md:pb-6 bg-gray-50 min-h-screen flex items-center justify-center">
      <div className="text-center">
        <LoaderIcon className="size-8 animate-spin text-primary mx-auto mb-2" />
        <p className="text-sm text-gray-500">Loading agents...</p>
      </div>
    </div>
  );
});

export const AgentsViewError = memo(function AgentsViewError() {
  return (
    <div className="flex-1 pb-20 md:pb-6 bg-gray-50 min-h-screen flex items-center justify-center">
      <div className="text-center p-4">
        <p className="font-medium text-red-600">Error loading agents</p>
        <p className="text-sm text-gray-500 mt-1">Please try again</p>
      </div>
    </div>
  );
});
