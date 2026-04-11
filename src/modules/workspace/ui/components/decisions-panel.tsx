"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { PlusIcon, TrashIcon, SparklesIcon, LoaderIcon, LightbulbIcon } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

import { useTRPC } from "@/trpc/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

export const DecisionsPanel = ({ meetingId, roomId, showExtract = false }: { meetingId?: string; roomId?: string; showExtract?: boolean }) => {
  const trpc = useTRPC();
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [content, setContent] = useState("");
  const [context, setContext] = useState("");

  const decisions = useQuery(
    roomId
      ? trpc.workspace.decisions.getByRoom.queryOptions({ roomId })
      : meetingId
        ? trpc.workspace.decisions.getByMeeting.queryOptions({ meetingId })
        : trpc.workspace.decisions.getMany.queryOptions(),
  );

  const invalidate = () => {
    queryClient.invalidateQueries(trpc.workspace.decisions.getMany.queryOptions());
    if (meetingId) queryClient.invalidateQueries(trpc.workspace.decisions.getByMeeting.queryOptions({ meetingId }));
    if (roomId) queryClient.invalidateQueries(trpc.workspace.decisions.getByRoom.queryOptions({ roomId }));
  };

  const create = useMutation(
    trpc.workspace.decisions.create.mutationOptions({
      onSuccess: () => { toast.success("Decision saved"); invalidate(); setOpen(false); setContent(""); setContext(""); },
      onError: (e) => toast.error(e.message),
    }),
  );

  const remove = useMutation(
    trpc.workspace.decisions.remove.mutationOptions({
      onSuccess: () => { toast.success("Decision removed"); invalidate(); },
      onError: (e) => toast.error(e.message),
    }),
  );

  const extract = useMutation(
    trpc.workspace.decisions.extractFromMeeting.mutationOptions({
      onSuccess: (data) => { toast.success(`${data.length} decisions extracted`); invalidate(); },
      onError: (e) => toast.error(e.message),
    }),
  );

  return (
    <div className="flex flex-col gap-6">
      <div className="grid grid-cols-1 gap-3">
        {showExtract && meetingId && (
          <Button 
            variant="outline" 
            disabled={extract.isPending} 
            onClick={() => extract.mutate({ meetingId })}
            className="h-14 rounded-3xl border-2 border-dashed border-amber-200 bg-amber-50 text-amber-700 font-bold hover:bg-amber-100 transition-all"
          >
            {extract.isPending ? <LoaderIcon className="size-5 animate-spin mr-2" /> : <SparklesIcon className="size-5 mr-2" />}
            AI EXTRACT DECISIONS
          </Button>
        )}
        <Button 
          onClick={() => setOpen(true)}
          className="h-14 rounded-3xl font-black tracking-widest bg-amber-600 hover:bg-amber-700 shadow-xl shadow-amber-200"
        >
          <PlusIcon className="size-5 mr-2" strokeWidth={3} />
          RECORD DECISION
        </Button>
      </div>

      <div className="flex flex-col gap-3">
        <AnimatePresence mode="popLayout">
          {decisions.isPending ? (
            Array.from({ length: 2 }).map((_, i) => (
              <div key={i} className="h-20 bg-gray-50 rounded-3xl animate-pulse" />
            ))
          ) : decisions.data?.length === 0 ? (
            <div className="py-20 text-center space-y-3 bg-gray-50 rounded-[3rem] border border-dashed border-gray-200">
               <LightbulbIcon className="size-10 text-gray-200 mx-auto" />
               <p className="font-bold text-gray-400 uppercase tracking-widest text-[10px]">No Decisions Recorded</p>
            </div>
          ) : (
            decisions.data?.map((d) => (
              <motion.div 
                key={d.id}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="bg-white p-5 rounded-3xl border border-amber-100 shadow-sm flex items-start justify-between gap-4"
              >
                <div className="flex items-start gap-4">
                  <div className="size-10 rounded-2xl bg-amber-500 text-white flex items-center justify-center shrink-0">
                    <LightbulbIcon className="size-5" />
                  </div>
                  <div>
                    <p className="font-bold text-gray-900 leading-tight pr-4">{d.content}</p>
                    {d.context && (
                      <p className="mt-2 text-xs font-medium text-gray-500 bg-gray-50 p-2 rounded-xl">
                        {d.context}
                      </p>
                    )}
                  </div>
                </div>
                <button 
                  onClick={() => remove.mutate({ id: d.id })}
                  className="size-8 rounded-full bg-red-50 text-red-400 flex items-center justify-center active:bg-red-100 transition-colors shrink-0"
                >
                  <TrashIcon className="size-4" />
                </button>
              </motion.div>
            ))
          )}
        </AnimatePresence>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="rounded-[2.5rem] max-w-md">
          <DialogHeader>
            <DialogTitle className="text-xl font-black tracking-tight">Record Decision</DialogTitle>
          </DialogHeader>
          <div className="flex flex-col gap-4 py-4">
            <div className="space-y-1">
              <label className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] ml-2">What was decided?</label>
              <Input 
                placeholder="Next.js will be our core framework..." 
                value={content} 
                onChange={(e) => setContent(e.target.value)} 
                className="h-14 rounded-2xl bg-gray-50 border-gray-100 font-bold px-4"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] ml-2">Context & Why?</label>
              <Textarea 
                placeholder="Better performance and DX..." 
                value={context} 
                onChange={(e) => setContext(e.target.value)} 
                className="rounded-2xl bg-gray-50 border-gray-100 font-bold px-4 pt-4"
                rows={3} 
              />
            </div>
            <Button
              disabled={!content.trim() || create.isPending}
              onClick={() => create.mutate({ content, context: context || null, meetingId: meetingId ?? null, roomId: roomId ?? null })}
              className="h-14 rounded-3xl font-black tracking-widest bg-amber-600 hover:bg-amber-700"
            >
              {create.isPending ? <LoaderIcon className="size-5 animate-spin mr-2" /> : null}
              SAVE DECISION
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};
