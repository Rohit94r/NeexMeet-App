"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { 
  PlusIcon, TrashIcon, SparklesIcon, LoaderIcon, CalendarIcon, UserIcon, 
  InfoIcon, CheckCircle2Icon, CircleIcon
} from "lucide-react";
import { format } from "date-fns";
import { motion, AnimatePresence } from "framer-motion";

import { cn } from "@/lib/utils";
import { useTRPC } from "@/trpc/client";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

const priorityColors = {
  low: "bg-gray-50 text-gray-500 border-gray-100",
  medium: "bg-amber-50 text-amber-600 border-amber-100",
  high: "bg-red-50 text-red-600 border-red-100",
};

import { inferRouterOutputs } from "@trpc/server";
import { AppRouter } from "@/trpc/routers/_app";

type RouterOutput = inferRouterOutputs<AppRouter>;
type Task = RouterOutput["workspace"]["tasks"]["getMany"][number];

export const TasksPanel = ({ meetingId, roomId, showExtract = false }: { meetingId?: string; roomId?: string; showExtract?: boolean }) => {
  const trpc = useTRPC();
  const queryClient = useQueryClient();
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [newTaskOpen, setNewTaskOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [assigneeName, setAssigneeName] = useState("");
  const [priority, setPriority] = useState<"low" | "medium" | "high">("medium");
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [infoModalOpen, setInfoModalOpen] = useState(false);

  const tasks = useQuery(
    trpc.workspace.tasks.getMany.queryOptions({
      status: statusFilter !== "all" ? (statusFilter as "todo" | "in_progress" | "done") : undefined,
      meetingId: meetingId ?? undefined,
      roomId: roomId ?? undefined,
    }),
  );

  const invalidate = () =>
    queryClient.invalidateQueries(trpc.workspace.tasks.getMany.queryOptions({}));

  const createTask = useMutation(
    trpc.workspace.tasks.create.mutationOptions({
      onSuccess: () => { toast.success("Task created"); invalidate(); setNewTaskOpen(false); setTitle(""); setAssigneeName(""); },
      onError: (e) => toast.error(e.message),
    }),
  );

  const updateTask = useMutation(
    trpc.workspace.tasks.update.mutationOptions({
      onSuccess: () => invalidate(),
      onError: (e) => toast.error(e.message),
    }),
  );

  const removeTask = useMutation(
    trpc.workspace.tasks.remove.mutationOptions({
      onSuccess: () => { toast.success("Task deleted"); invalidate(); },
      onError: (e) => toast.error(e.message),
    }),
  );

  const extractTasks = useMutation(
    trpc.workspace.tasks.extractFromMeeting.mutationOptions({
      onSuccess: (data) => {
        toast.success(`${data.length} tasks extracted`);
        invalidate();
      },
      onError: (e) => toast.error(e.message),
    }),
  );

  const toggleDone = (task: Task) => {
    const newStatus = task.status === "done" ? "todo" : "done";
    updateTask.mutate({ id: task.id, status: newStatus });
  };

  return (
    <div className="flex flex-col gap-6 pb-24">
      {/* Header Controls */}
      <div className="flex items-center justify-between gap-3 overflow-hidden">
        <div className="flex-1 overflow-x-auto no-scrollbar flex gap-2">
          {["all", "todo", "in_progress", "done"].map((status) => (
            <button
              key={status}
              onClick={() => setStatusFilter(status)}
              className={cn(
                "px-4 py-2 rounded-full text-[10px] font-black uppercase tracking-widest transition-all",
                statusFilter === status 
                  ? "bg-gray-900 text-white shadow-lg" 
                  : "bg-gray-100 text-gray-500 hover:bg-gray-200"
              )}
            >
              {status}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3">
        {showExtract && meetingId && (
          <Button
            variant="outline"
            disabled={extractTasks.isPending}
            className="h-14 rounded-3xl border-2 border-dashed border-primary/20 bg-primary/5 text-primary font-bold hover:bg-primary/10 transition-all group"
            onClick={() => extractTasks.mutate({ meetingId })}
          >
            {extractTasks.isPending ? <LoaderIcon className="size-5 animate-spin mr-2" /> : <SparklesIcon className="size-5 mr-2 group-hover:scale-110 transition-transform" />}
            AI EXTRACT FROM MEETING
          </Button>
        )}

        <Button 
          onClick={() => setNewTaskOpen(true)}
          className="h-14 rounded-3xl font-black tracking-widest bg-gray-900 hover:bg-black shadow-xl "
        >
          <PlusIcon className="size-5 mr-2" strokeWidth={3} />
          ADD NEW TASK
        </Button>
      </div>

      <div className="flex flex-col gap-3">
        <AnimatePresence mode="popLayout" initial={false}>
          {tasks.isPending ? (
            Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="h-24 bg-gray-50 rounded-3xl animate-pulse" />
            ))
          ) : tasks.data?.length === 0 ? (
            <div className="py-20 text-center space-y-3 bg-gray-50 rounded-[3rem] border border-dashed border-gray-200">
              <CheckCircle2Icon className="size-10 text-gray-200 mx-auto" />
              <p className="font-bold text-gray-400 uppercase tracking-widest text-[10px]">Zero Pending Actions</p>
            </div>
          ) : (
            tasks.data?.map((task) => (
              <motion.div
                key={task.id}
                layout
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, x: -20 }}
                className={cn(
                  "group relative overflow-hidden bg-white rounded-3xl border border-gray-100 shadow-sm active:shadow-md transition-all",
                  task.status === "done" && "bg-gray-50 opacity-60"
                )}
              >
                <div className="p-4 flex items-start gap-3">
                  {/* Status Circle */}
                  <button 
                    onClick={() => toggleDone(task)}
                    className="mt-1 size-6 rounded-full flex items-center justify-center transition-colors active:scale-90"
                  >
                    {task.status === "done" ? (
                      <CheckCircle2Icon className="size-6 text-green-500" />
                    ) : (
                      <CircleIcon className="size-6 text-gray-200" />
                    )}
                  </button>

                  <div className="flex-1 min-w-0" onClick={() => { setSelectedTask(task); setInfoModalOpen(task.status === 'done'); }}>
                    <p className={cn(
                      "font-bold text-gray-900 leading-tight mb-2 truncate-2-lines transition-all",
                      task.status === "done" && "line-through text-gray-400"
                    )}>
                      {task.title}
                    </p>
                    
                    <div className="flex flex-wrap items-center gap-2">
                       {task.priority && (
                        <Badge variant="outline" className={cn("text-[8px] font-black px-2 py-0 border-none uppercase tracking-wider", priorityColors[task.priority as keyof typeof priorityColors])}>
                          {task.priority}
                        </Badge>
                       )}
                       {task.assigneeName && (
                        <div className="flex items-center gap-1 py-0.5 px-2 rounded-full bg-gray-50 border border-gray-100">
                          <UserIcon className="size-3 text-gray-400" />
                          <span className="text-[9px] font-bold text-gray-500 uppercase">{task.assigneeName}</span>
                        </div>
                       )}
                       {task.dueDate && (
                        <div className="flex items-center gap-1 text-[9px] font-bold text-gray-400 uppercase">
                          <CalendarIcon className="size-3" />
                          {format(new Date(task.dueDate), "MMM d")}
                        </div>
                       )}
                    </div>
                  </div>

                  <div className="flex items-center gap-1">
                    {task.status === "done" && (
                      <button onClick={() => { setSelectedTask(task); setInfoModalOpen(true); }} className="size-8 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center active:bg-emerald-100">
                        <InfoIcon className="size-4" />
                      </button>
                    )}
                    <button 
                      onClick={() => removeTask.mutate({ id: task.id })}
                      className="size-8 rounded-full bg-gray-50 text-gray-400 flex items-center justify-center hover:bg-red-50 hover:text-red-500 transition-colors"
                    >
                      <TrashIcon className="size-4" />
                    </button>
                  </div>
                </div>
              </motion.div>
            ))
          )}
        </AnimatePresence>
      </div>

      {/* New Task Dialog (Native Mobile Style) */}
      <Dialog open={newTaskOpen} onOpenChange={setNewTaskOpen}>
        <DialogContent className="max-w-md sm:rounded-[2rem]">
          <DialogHeader>
            <DialogTitle className="text-xl font-black tracking-tight">New Action Item</DialogTitle>
          </DialogHeader>
          <div className="flex flex-col gap-4 py-4">
            <div className="space-y-1">
              <label className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] ml-2">What needs doing?</label>
              <Input 
                placeholder="Buy the milk, Sync with Steve..." 
                value={title} 
                onChange={(e) => setTitle(e.target.value)}
                className="h-14 rounded-2xl bg-gray-50 border-gray-100 px-4 font-bold focus:ring-primary/20 focus:border-primary transition-all"
              />
            </div>
            
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] ml-2">Assigned To</label>
                <Input 
                  placeholder="Person name" 
                  value={assigneeName} 
                  onChange={(e) => setAssigneeName(e.target.value)}
                  className="h-12 rounded-2xl bg-gray-50 border-gray-100 font-bold"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] ml-2">Priority</label>
                <Select value={priority} onValueChange={(v) => setPriority(v as any)}>
                  <SelectTrigger className="h-12 rounded-2xl bg-gray-50 border-gray-100 font-bold">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="rounded-2xl">
                    <SelectItem value="low">Low</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="high">High</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <Button
              disabled={!title.trim() || createTask.isPending}
              onClick={() => createTask.mutate({ title, assigneeName: assigneeName || null, priority, meetingId: meetingId ?? null, roomId: roomId ?? null })}
              className="mt-4 h-14 rounded-3xl font-black tracking-widest bg-primary hover:bg-primary shadow-xl shadow-primary/20"
            >
              {createTask.isPending ? <LoaderIcon className="size-5 animate-spin mr-2" /> : null}
              CONFIRM TASK
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Info Modal */}
      <Dialog open={infoModalOpen} onOpenChange={setInfoModalOpen}>
        <DialogContent className="rounded-[2rem] max-w-sm">
           {selectedTask && (
             <div className="space-y-6 pt-4">
               <div className="flex items-center gap-3">
                  <div className="size-12 rounded-2xl bg-emerald-500 text-white flex items-center justify-center">
                    <CheckCircle2Icon className="size-7" />
                  </div>
                  <div>
                    <h3 className="font-black text-lg tracking-tight leading-none mb-1">Task Completed</h3>
                    <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Documentation Log</p>
                  </div>
               </div>

               <div className="p-5 bg-gray-50 rounded-3xl border border-gray-100 space-y-4">
                  <div className="space-y-1">
                    <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest">Title</p>
                    <p className="font-bold text-gray-900 leading-tight">{selectedTask.title}</p>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest">Assignee</p>
                      <p className="font-bold text-gray-700">{selectedTask.assigneeName || "Shared"}</p>
                    </div>
                    <div className="space-y-1 text-right">
                      <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest">Status</p>
                      <p className="font-bold text-emerald-600">VERIFIED</p>
                    </div>
                  </div>
               </div>

               <Button onClick={() => setInfoModalOpen(false)} className="w-full h-13 rounded-3xl font-black tracking-widest">
                  DISMISS
               </Button>
             </div>
           )}
        </DialogContent>
      </Dialog>
    </div>
  );
};
