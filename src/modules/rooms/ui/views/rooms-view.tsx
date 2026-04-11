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
  LoaderIcon,
  StarIcon,
  MoreVerticalIcon,
  PencilIcon,
  TrashIcon,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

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

import { inferRouterOutputs } from "@trpc/server";
import { AppRouter } from "@/trpc/routers/_app";

type RouterOutput = inferRouterOutputs<AppRouter>;
type Room = RouterOutput["rooms"]["getMany"][number];

const RoomCard = memo(function RoomCard({ 
  room, 
  isOwner,
  onRename,
  onDelete,
}: { 
  room: Room;
  isOwner: boolean;
  onRename: (id: string, name: string) => void;
  onDelete: (id: string) => void;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="group relative bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden active:scale-[0.98] transition-all"
    >
      <Link 
        href={`/rooms/${room.id}`} 
        className="flex items-center gap-4 p-5"
      >
        <div className="relative">
          <div className="size-14 rounded-2xl bg-primary/10 flex items-center justify-center text-primary border border-primary/20 shadow-inner">
            <UsersIcon className="size-7" />
          </div>
          {room.isPrivate && (
            <div className="absolute -top-1 -right-1 size-6 rounded-full bg-white shadow-sm flex items-center justify-center border border-gray-100">
               <LockIcon className="size-3 text-gray-500" />
            </div>
          )}
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-1.5 mb-0.5">
            <h3 className="font-black text-gray-900 truncate leading-tight tracking-tight">{room.name}</h3>
            {room.isStarred && (
              <StarIcon className="size-3.5 fill-amber-400 text-amber-400" />
            )}
          </div>
          <p className="text-xs font-bold text-gray-400 truncate uppercase tracking-widest leading-none">
            {room.description || "Active Workspace"}
          </p>
          
          <div className="flex items-center gap-3 mt-3">
             <div className="flex -space-x-1.5">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="size-6 rounded-full bg-gray-100 border-2 border-white flex items-center justify-center text-[8px] font-black text-gray-400">
                    {i}
                  </div>
                ))}
             </div>
             <span className="text-[10px] font-black text-primary uppercase tracking-tighter">12 Active</span>
          </div>
        </div>
      </Link>

      <div className="absolute top-4 right-4">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="size-9 rounded-full hover:bg-gray-50 active:scale-95 transition-transform">
              <MoreVerticalIcon className="size-4 text-gray-400" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="rounded-2xl min-w-[160px]">
            <DropdownMenuItem onClick={() => onRename(room.id, room.name)} className="rounded-xl font-bold py-3">
              <PencilIcon className="size-4 mr-2" />
              Rename
            </DropdownMenuItem>
            {isOwner && (
              <DropdownMenuItem onClick={() => onDelete(room.id)} className="rounded-xl font-bold py-3 text-red-600 focus:text-red-700">
                <TrashIcon className="size-4 mr-2" />
                Delete Room
              </DropdownMenuItem>
            )}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </motion.div>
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

  const sorted = useMemo(() => {
    return [...(roomsList ?? [])].sort((a, b) => {
      if (a.isStarred && !b.isStarred) return -1;
      if (!a.isStarred && b.isStarred) return 1;
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });
  }, [roomsList]);

  return (
    <div className="flex-1 bg-gray-50/50 min-h-screen">
      {/* Header */}
      <div className="bg-white/80 backdrop-blur-lg sticky top-0 z-30 px-4 py-8 border-b border-gray-100 overflow-hidden">
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="flex flex-col gap-6"
        >
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-black text-gray-900 tracking-tighter">Rooms</h1>
              <p className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]">{sorted.length} Workspaces Found</p>
            </div>
            
            <div className="flex gap-2">
              <JoinRoomDialog
                trigger={
                  <Button variant="outline" className="size-12 rounded-2xl border-gray-100 hover:bg-gray-50 active:scale-95 transition-all shadow-sm">
                    <LogInIcon className="size-6 text-gray-900 pr-0.5" />
                  </Button>
                }
              />
              <CreateRoomDialog
                trigger={
                  <Button className="size-12 rounded-2xl bg-primary hover:bg-primary shadow-xl shadow-primary/20 active:scale-95 transition-all">
                    <PlusIcon className="size-7" strokeWidth={3} />
                  </Button>
                }
              />
            </div>
          </div>

          <div className="relative group">
            <GlobeIcon className="absolute left-4 top-1/2 -translate-y-1/2 size-4 text-gray-400" />
            <Input 
              placeholder="Search workspaces..." 
              className="h-14 rounded-2xl bg-gray-50 border-gray-100 pl-11 font-bold focus:ring-primary/20 transition-all"
            />
          </div>
        </motion.div>
      </div>

      {/* Rename dialog */}
      <Dialog open={renameOpen} onOpenChange={setRenameOpen}>
        <DialogContent className="rounded-[2.5rem] sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-xl font-black tracking-tight">Rename Workspace</DialogTitle>
          </DialogHeader>
          <div className="flex flex-col gap-4 py-4">
            <Input
              value={renameName}
              onChange={(e) => setRenameName(e.target.value)}
              placeholder="Room name"
              className="h-14 rounded-2xl bg-gray-50 border-gray-100 font-bold px-4"
            />
            <Button
              disabled={!renameName.trim() || rename.isPending}
              onClick={() => rename.mutate({ id: renameId, name: renameName.trim() })}
              className="h-14 rounded-3xl font-black tracking-widest"
            >
              {rename.isPending && <LoaderIcon className="size-5 animate-spin mr-2" />}
              CONFIRM RENAME
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Content */}
      <div className="p-4 space-y-4 pb-32">
        {isPending ? (
          <div className="flex flex-col items-center justify-center py-24 space-y-4">
            <LoaderIcon className="size-10 animate-spin text-primary" strokeWidth={3} />
            <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Entering the lobby...</p>
          </div>
        ) : sorted.length === 0 ? (
          <div className="bg-white rounded-[3rem] border border-dashed border-gray-200 py-20 text-center space-y-4">
            <div className="size-20 bg-gray-50 rounded-[2rem] flex items-center justify-center mx-auto">
              <UsersIcon className="size-10 text-gray-200" />
            </div>
            <div>
              <p className="font-black text-gray-900 tracking-tight">No Active Rooms</p>
              <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mt-1">Start by creating a workspace</p>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4">
            {sorted.map((room) => (
              <RoomCard
                key={room.id}
                room={room}
                isOwner={room.ownerId === session?.user?.id}
                onRename={openRename}
                onDelete={(id) => remove.mutate({ id })}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
});
