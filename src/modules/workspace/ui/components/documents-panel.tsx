"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { PlusIcon, TrashIcon, FileTextIcon, LoaderIcon, PencilIcon, CheckIcon, XIcon, CalendarIcon } from "lucide-react";
import { format } from "date-fns";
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

export const DocumentsPanel = () => {
  const trpc = useTRPC();
  const queryClient = useQueryClient();
  const [createOpen, setCreateOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editContent, setEditContent] = useState("");

  const docs = useQuery(trpc.workspace.documents.getMany.queryOptions());

  const invalidate = () => queryClient.invalidateQueries(trpc.workspace.documents.getMany.queryOptions());

  const create = useMutation(
    trpc.workspace.documents.create.mutationOptions({
      onSuccess: () => { toast.success("Document created"); invalidate(); setCreateOpen(false); setTitle(""); },
      onError: (e) => toast.error(e.message),
    }),
  );

  const update = useMutation(
    trpc.workspace.documents.update.mutationOptions({
      onSuccess: () => { toast.success("Saved"); invalidate(); setEditingId(null); },
      onError: (e) => toast.error(e.message),
    }),
  );

  const remove = useMutation(
    trpc.workspace.documents.remove.mutationOptions({
      onSuccess: () => { toast.success("Document deleted"); invalidate(); },
      onError: (e) => toast.error(e.message),
    }),
  );

  const startEdit = (doc: { id: string; title: string; content: string | null }) => {
    setEditingId(doc.id);
    setEditTitle(doc.title);
    setEditContent(doc.content || "");
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="grid grid-cols-1">
        <Button 
          onClick={() => setCreateOpen(true)}
          className="h-14 rounded-3xl font-black tracking-widest bg-blue-600 hover:bg-blue-700 shadow-xl shadow-blue-200"
        >
          <PlusIcon className="size-5 mr-2" strokeWidth={3} />
          NEW DOCUMENT
        </Button>
      </div>

      <div className="flex flex-col gap-3">
        <AnimatePresence mode="popLayout">
          {docs.isPending ? (
            Array.from({ length: 2 }).map((_, i) => (
              <div key={i} className="h-24 bg-gray-50 rounded-3xl animate-pulse" />
            ))
          ) : docs.data?.length === 0 ? (
            <div className="py-20 text-center space-y-3 bg-gray-50 rounded-[3rem] border border-dashed border-gray-200">
               <FileTextIcon className="size-10 text-gray-200 mx-auto" />
               <p className="font-bold text-gray-400 uppercase tracking-widest text-[10px]">No Documents Found</p>
            </div>
          ) : (
            docs.data?.map((doc) => (
              <motion.div 
                key={doc.id}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className={cn(
                  "bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden transition-all",
                  editingId === doc.id ? "ring-2 ring-blue-500 shadow-lg" : ""
                )}
              >
                {editingId === doc.id ? (
                  <div className="flex flex-col gap-4 p-5">
                    <Input 
                      value={editTitle} 
                      onChange={(e) => setEditTitle(e.target.value)} 
                      className="h-12 rounded-xl bg-gray-50 border-gray-100 font-bold"
                    />
                    <Textarea
                      value={editContent}
                      onChange={(e) => setEditContent(e.target.value)}
                      rows={6}
                      placeholder="Start typing your notes..."
                      className="rounded-xl bg-gray-50 border-gray-100 font-medium text-sm p-4"
                    />
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        disabled={update.isPending}
                        onClick={() => update.mutate({ id: doc.id, title: editTitle, content: editContent })}
                        className="flex-1 h-12 rounded-2xl font-bold bg-blue-600"
                      >
                        {update.isPending ? <LoaderIcon className="size-4 animate-spin" /> : <CheckIcon className="size-4 mr-2" strokeWidth={3} />}
                        SAVE CHANGES
                      </Button>
                      <Button size="icon" variant="ghost" onClick={() => setEditingId(null)} className="h-12 w-12 rounded-2xl bg-gray-100">
                        <XIcon className="size-5" />
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-start justify-between gap-4 p-5">
                    <div className="flex items-start gap-4 flex-1 min-w-0">
                      <div className="size-12 rounded-2xl bg-blue-50 text-blue-500 flex items-center justify-center shrink-0 border border-blue-100 shadow-inner">
                        <FileTextIcon className="size-6" />
                      </div>
                      <div className="min-w-0" onClick={() => startEdit(doc)}>
                        <h3 className="font-bold text-gray-900 leading-tight pr-4 line-clamp-1">{doc.title}</h3>
                        <p className="mt-1.5 text-xs font-medium text-gray-500 line-clamp-2 leading-relaxed">
                          {doc.content || "No content content yet. Tap to start writing."}
                        </p>
                        <div className="flex items-center gap-2 mt-3 text-[9px] font-black text-gray-400 uppercase tracking-widest">
                           <CalendarIcon className="size-3" />
                           {format(new Date(doc.updatedAt), "MMM d, yyyy")}
                        </div>
                      </div>
                    </div>
                    <div className="flex flex-col gap-2 shrink-0">
                      <button 
                        onClick={() => startEdit(doc)}
                        className="size-9 rounded-full bg-gray-50 text-gray-400 flex items-center justify-center active:bg-gray-100 transition-colors"
                      >
                        <PencilIcon className="size-4" />
                      </button>
                      <button 
                        onClick={() => remove.mutate({ id: doc.id })}
                        className="size-9 rounded-full bg-red-50 text-red-400 flex items-center justify-center active:bg-red-100 transition-colors"
                      >
                        <TrashIcon className="size-4" />
                      </button>
                    </div>
                  </div>
                )}
              </motion.div>
            ))
          )}
        </AnimatePresence>
      </div>

      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="rounded-[2.5rem] max-w-md">
          <DialogHeader>
            <DialogTitle className="text-xl font-black tracking-tight">New Document</DialogTitle>
          </DialogHeader>
          <div className="flex flex-col gap-4 py-4">
            <div className="space-y-1">
               <label className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] ml-2">Document Title</label>
               <Input 
                 placeholder="Product Requirements..." 
                 value={title} 
                 onChange={(e) => setTitle(e.target.value)} 
                 className="h-14 rounded-2xl bg-gray-50 border-gray-100 font-bold px-4"
               />
            </div>
            <Button
              disabled={!title.trim() || create.isPending}
              onClick={() => create.mutate({ title })}
              className="h-14 rounded-3xl font-black tracking-widest bg-blue-600 hover:bg-blue-700"
            >
              {create.isPending ? <LoaderIcon className="size-5 animate-spin mr-2" /> : null}
              CREATE DOCUMENT
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};
