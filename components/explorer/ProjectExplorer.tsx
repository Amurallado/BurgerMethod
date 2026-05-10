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
    <div className="flex flex-col gap-48">
      {/* Resilience Stats */}
      <div className="flex flex-col gap-32 border-l border-base-300 pl-24">
        <div className="flex flex-col gap-4">
          <div className="flex items-center gap-8 text-ink-400">
            <ShieldCheck size={14} />
            <span className="text-[10px] font-bold uppercase tracking-widest">Active Resilience</span>
          </div>
          <p className="text-4xl font-bold tracking-tighter">
            {activeDays} <span className="text-sm font-medium text-ink-400 tracking-normal">days</span>
          </p>
        </div>

        <div className="flex flex-col gap-4">
          <div className="flex items-center gap-8 text-ink-400">
            <Zap size={14} />
            <span className="text-[10px] font-bold uppercase tracking-widest">Effort Density</span>
          </div>
          <p className="text-4xl font-bold tracking-tighter">
            {effortDensity}h <span className="text-sm font-medium text-ink-400 tracking-normal">/ day</span>
          </p>
        </div>
      </div>

      {/* Forest Visualization */}
      <div className="flex flex-col gap-24">
        <div className="flex flex-wrap gap-12 items-end min-h-[160px] p-24 bg-white rounded-card border border-base-300 shadow-sm">
          {projects.map((project, idx) => {
            const projectGoals = goals.filter((g) => g.project_id === project.id);
            const completedCount = projectGoals.filter((g) => g.status === "completed").length;
            const totalCount = projectGoals.length;
            
            const height = Math.min(40 + totalCount * 15, 120);
            const opacity = totalCount > 0 ? 0.2 + (completedCount / totalCount) * 0.8 : 0.2;

            return (
              <motion.div 
                key={project.id} 
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: `${height}px`, opacity: 1 }}
                transition={{ 
                  type: "spring", 
                  stiffness: 100, 
                  damping: 15, 
                  delay: idx * 0.05 
                }}
                className="group relative w-12 flex flex-col items-center"
              >
                <div 
                  className="w-full h-full bg-accent rounded-t-full transition-transform duration-500 group-hover:scale-x-125 origin-bottom"
                  style={{ opacity }}
                />
                
                {/* Tooltip */}
                <div className="absolute -top-32 left-1/2 -translate-x-1/2 bg-ink-900 text-white text-[9px] px-8 py-4 rounded-sm opacity-0 group-hover:opacity-100 transition-all pointer-events-none whitespace-nowrap z-20">
                  {project.title}: {completedCount}/{totalCount}
                </div>
              </motion.div>
            );
          })}
          {projects.length === 0 && (
            <div className="w-full flex items-center justify-center text-ink-400 text-xs italic">
              Awaiting first growth...
            </div>
          )}
        </div>
        <p className="text-[10px] font-bold text-ink-400 uppercase tracking-widest text-center">
          Project Vitality Map
        </p>
      </div>
    </div>
  );
}
