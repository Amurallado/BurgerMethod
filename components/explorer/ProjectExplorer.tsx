"use client";

import React from "react";
import { Project, SmartGoal } from "@/lib/types";
import { ShieldCheck, Zap } from "lucide-react";
import { motion } from "framer-motion";

interface ProjectExplorerProps {
  projects: Project[];
  goals: SmartGoal[];
  activeDays: number;
  effortDensity: number;
}

export default function ProjectExplorer({
  projects,
  goals,
  activeDays,
  effortDensity,
}: ProjectExplorerProps) {
  return (
    <div className="flex flex-col gap-8">
      {/* Resilience Stats */}
      <div className="flex flex-col gap-6 border-l border-neutral-800 pl-4">
        <div className="flex flex-col gap-0.5">
          <div className="flex items-center gap-1 text-neutral-500">
            <ShieldCheck size={12} />
            <span className="text-[10px] font-bold uppercase tracking-widest">Active Days</span>
          </div>
          <p className="text-3xl font-bold tracking-tight text-white">
            {activeDays} <span className="text-xs font-medium text-neutral-500 tracking-normal">days</span>
          </p>
        </div>

        <div className="flex flex-col gap-0.5">
          <div className="flex items-center gap-1 text-neutral-500">
            <Zap size={12} />
            <span className="text-[10px] font-bold uppercase tracking-widest">Effort Density</span>
          </div>
          <p className="text-3xl font-bold tracking-tight text-white">
            {effortDensity}h <span className="text-xs font-medium text-neutral-500 tracking-normal">/ day</span>
          </p>
        </div>
      </div>

      {/* Visualization */}
      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap gap-2 items-end min-h-[140px] p-5 bg-neutral-900 rounded-sm border border-neutral-800">
          {projects.map((project, idx) => {
            const projectGoals = goals.filter((g) => g.project_id === project.id);
            const completedCount = projectGoals.filter((g) => g.status === "completed").length;
            const totalCount = projectGoals.length;
            
            const height = Math.min(30 + totalCount * 12, 100);
            const opacity = totalCount > 0 ? 0.1 + (completedCount / totalCount) * 0.9 : 0.1;

            return (
              <motion.div 
                key={project.id} 
                initial={{ height: 0 }}
                animate={{ height: `${height}px` }}
                transition={{ duration: 0.2, delay: idx * 0.02 }}
                className="group relative w-2.5 flex flex-col items-center"
              >
                <div 
                  className="w-full h-full bg-white rounded-t-sm transition-all duration-200 group-hover:scale-x-110 origin-bottom"
                  style={{ opacity }}
                />
                
                {/* Tooltip */}
                <div className="absolute -top-6 left-1/2 -translate-x-1/2 bg-white text-black text-[8px] font-bold px-1 py-0.5 rounded-sm opacity-0 group-hover:opacity-100 transition-all pointer-events-none whitespace-nowrap z-20">
                  {project.title}
                </div>
              </motion.div>
            );
          })}
          {projects.length === 0 && (
            <div className="w-full flex items-center justify-center text-neutral-500 text-[10px] italic">
              Awaiting data...
            </div>
          )}
        </div>
        <p className="text-[9px] font-bold text-neutral-500 uppercase tracking-widest text-center">
          Vitality Metrics
        </p>
      </div>
    </div>
  );
}
