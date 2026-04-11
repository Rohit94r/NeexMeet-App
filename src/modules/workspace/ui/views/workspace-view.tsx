"use client";

import { CheckSquareIcon, LightbulbIcon, FileTextIcon, SparklesIcon } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { TasksPanel } from "../components/tasks-panel";
import { DecisionsPanel } from "../components/decisions-panel";
import { DocumentsPanel } from "../components/documents-panel";
import { motion } from "framer-motion";

export const WorkspaceView = () => {
  return (
    <div className="flex-1 bg-white md:bg-gray-50/50 min-h-screen">
      {/* Header */}
      <div className="bg-white px-4 py-6 md:px-8 border-b border-gray-100">
        <motion.div 
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
        >
          <div className="flex items-center gap-2 mb-1">
            <h1 className="text-2xl font-black text-gray-900 tracking-tight">Workspace</h1>
            <SparklesIcon className="size-5 text-primary animate-pulse" />
          </div>
          <p className="text-sm font-medium text-gray-500">
            Intelligent tracking of tasks, decisions, and documents
          </p>
        </motion.div>
      </div>

      <Tabs defaultValue="tasks" className="w-full">
        <div className="sticky top-0 z-20 bg-white/80 backdrop-blur-md border-b border-gray-100 px-4">
          <TabsList className="w-full h-14 p-0 bg-transparent justify-around flex gap-4">
            {[
              { value: "tasks", icon: CheckSquareIcon, label: "Tasks" },
              { value: "decisions", icon: LightbulbIcon, label: "Decisions" },
              { value: "documents", icon: FileTextIcon, label: "Docs" },
            ].map((tab) => (
              <TabsTrigger
                key={tab.value}
                value={tab.value}
                className="relative flex-1 h-full font-bold text-[10px] uppercase tracking-[0.15em] text-gray-400 data-[state=active]:text-primary rounded-none border-none bg-transparent transition-all"
              >
                <div className="flex flex-col items-center gap-1">
                  <tab.icon className="size-4" strokeWidth={2.5} />
                  {tab.label}
                </div>
                <TabsTriggerChild value={tab.value} />
              </TabsTrigger>
            ))}
          </TabsList>
        </div>

        <div className="p-4 md:p-8">
          <TabsContent value="tasks" className="mt-0 focus-visible:outline-none focus-visible:ring-0">
            <TasksPanel />
          </TabsContent>
          <TabsContent value="decisions" className="mt-0 focus-visible:outline-none focus-visible:ring-0">
            <DecisionsPanel />
          </TabsContent>
          <TabsContent value="documents" className="mt-0 focus-visible:outline-none focus-visible:ring-0">
            <DocumentsPanel />
          </TabsContent>
        </div>
      </Tabs>
    </div>
  );
};

// Helper component for active line
const TabsTriggerChild = ({ value }: { value: string }) => {
  return (
    <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary rounded-full opacity-0 scale-x-0 transition-all duration-300 pointer-events-none [.data-\[state\=active\]_&]:opacity-100 [.data-\[state\=active\]_&]:scale-x-75" />
  );
};
