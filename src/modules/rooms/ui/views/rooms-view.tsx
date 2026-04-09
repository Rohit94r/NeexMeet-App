"use client";

import { memo, useState, useCallback, useMemo } from "react";
import Link from "next/link";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  PlusIcon,
  LogInIcon,
  UsersIcon,
  LockIcon,
  GlobeIcon,
  CalendarIcon,
  LoaderIcon,
  StarIcon,
} from "lucide-react";
import { format } from "date-fns";

import { useTRPC } from "@/trpc/client";
import { authClient } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { CreateRoomDialog } from "../components/create-room-dialog";
import { JoinRoomDialog } from "../components/join-room-dialog";
import { cn } from "@/lib/utils";

// Memoized room card for mobile
const RoomCard = memo(function RoomCard({ 
  room, 
  isOwner,
  onRename,
  onDelete,
}: { 
  room: {
    id: string;
    name: string;
    description: string | null;
    isPrivate: boolean;
    isStarred: boolean;
    createdAt: string;
  };
  isOwner: boolean;
  onRename: (id: string, name: string) => void;
  onDelete: (id: string) => void;
}) {
  return (
    <div className="bg-white rounded-xl border border-gray-100 overflow-hidden shadow-sm">
      <Link 
        href={`/rooms/${room.id}`} 
        className="block p-4 touch-target active:bg-gray-50 transition-colors"
      >
        <div className="flex items-start gap-3">
          <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
            <UsersIcon className="size-5 text-primary" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              {room.isStarred && (
                <StarIcon className="size-4 fill-amber-400 text-amber-400 shrink-0" />
              )}
              <h3 className="font-semibold text-base truncate">{room.name}</h3>
            </div>
            <p className="text-sm text-gray-500 truncate mt-1">
              {room.description || "No description"}
            </p>
            <div className="flex items-center gap-3 mt-2">
              <Badge variant="outline" className="text-[10px]">
                {room.isPrivate ? (
                  <><LockIcon className="size-3 mr-1" />Private</>
                ) : (
                  <><GlobeIcon className="size-3 mr-1" />Public</>
                )}
              </Badge>
              <span className="text-xs text-gray-400 flex items-center gap-1">
                <CalendarIcon className="size-3" />
                {format(new Date(room.createdAt), "MMM d")}
              </span>
            </div>
          </div>
        </div>
      </Link>
    </div>
  );
});

export const RoomsView = memo(function RoomsView() {
  const trpc = useTRPC();
  const { data: session } = authClient.useSession();
  const queryClient = useQueryClient();
  const { data: roomsList, isPending } = useQuery(trpc.rooms.getMany.queryOptions());

  const [renameOpen, setRenameOpen] = useState(false);
  const [renameId, setRenameId] = useState("");
  const [renameName, setRenameName] = useState("");

  const invalidate = useCallback(() => {
    queryClient.invalidateQueries(trpc.rooms.getMany.queryOptions());
  }, [queryClient, trpc.rooms.getMany]);

  const rename = useMutation(
    trpc.rooms.rename.mutationOptions({
      onSuccess: () => { 
        toast.success("Room renamed"); 
        invalidate(); 
        setRenameOpen(false); 
      },
      onError: (e) => toast.error(e.message),
    }),
  );

  const remove = useMutation(
    trpc.rooms.remove.mutationOptions({
      onSuccess: () => { 
        toast.success("Room deleted"); 
        invalidate(); 
      },
      onError: (e) => toast.error(e.message),
    }),
  );

  const openRename = useCallback((id: string, currentName: string) => {
    setRenameId(id);
    setRenameName(currentName);
    setRenameOpen(true);
  }, []);

  // Memoized sorted rooms
  const sorted = useMemo(() => {
    return [...(roomsList ?? [])].sort((a, b) => {
      if (a.isStarred && !b.isStarred) return -1;
      if (!a.isStarred && b.isStarred) return 1;
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });
  }, [roomsList]);

  return (
    <div className="flex-1 pb-20 md:pb-6 bg-gray-50 min-h-screen">
      {/* Header */}
      <div className="bg-white px-4 py-4 border-b border-gray-100">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="text-xl font-bold">Rooms</h1>
            <p className="text-sm text-gray-500">{sorted.length} rooms</p>
          </div>
          <div className="flex gap-2">
            <JoinRoomDialog
              trigger={
                <Button variant="outline" size="sm" className="touch-target">
                  <LogInIcon className="size-4" />
                </Button>
              }
            />
            <CreateRoomDialog
              trigger={
                <Button size="sm" className="touch-target">
                  <PlusIcon className="size-4 mr-1" />
                  <span className="hidden sm:inline">New</span>
                </Button>
              }
            />
          </div>
        </div>
      </div>

      {/* Rename dialog */}
      <Dialog open={renameOpen} onOpenChange={setRenameOpen}>
        <DialogContent className="mx-4">
          <DialogHeader>
            <DialogTitle>Rename Room</DialogTitle>
          </DialogHeader>
          <div className="flex flex-col gap-3 pt-2">
            <Input
              value={renameName}
              onChange={(e) => setRenameName(e.target.value)}
              placeholder="Room name"
              className="touch-target"
            />
            <Button
              disabled={!renameName.trim() || rename.isPending}
              onClick={() => rename.mutate({ id: renameId, name: renameName.trim() })}
              className="touch-target"
            >
              {rename.isPending && <LoaderIcon className="size-4 animate-spin mr-2" />}
              Save
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Content */}
      <div className="p-3 space-y-3">
        {isPending ? (
          <div className="flex items-center justify-center py-12">
            <LoaderIcon className="size-8 animate-spin text-primary" />
          </div>
        ) : sorted.length === 0 ? (
          <div className="bg-white rounded-xl border border-gray-100 p-8 text-center">
            <UsersIcon className="size-10 text-gray-300 mx-auto mb-3" />
            <p className="font-medium text-gray-600">No rooms yet</p>
            <p className="text-sm text-gray-400 mt-1">Create a room for your team</p>
          </div>
        ) : (
          sorted.map((room) => (
            <RoomCard
              key={room.id}
              room={room}
              isOwner={room.ownerId === session?.user?.id}
              onRename={openRename}
              onDelete={(id) => remove.mutate({ id })}
            />
          ))
        )}
      </div>
    </div>
  );
});
