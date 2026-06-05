"use client";

import React, { useState } from 'react';
import { Project, SmartGoal } from '@/lib/types';
import { useTimerStore } from '@/lib/store';
import { Play, Clipboard, FileText, Check, Loader2, ArrowRight, MoreHorizontal, Smartphone, Languages, Megaphone, FolderOpen } from 'lucide-react';
import { copyToTodoist, copyToObsidian } from '@/lib/exporters';
import { useProjectStore } from '@/lib/project-store';
import { motion } from "framer-motion";
import Link from 'next/link';

interface ProjectCardProps {
  project: Project;
}

export const ProjectCard: React.FC<ProjectCardProps> = ({ project }) => {
  const startTimer = useTimerStore((state) => state.start);
  const [copyingTodoist, setCopyingTodoist] = useState<string | null>(null);
  const [copyingObsidian, setCopyingObsidian] = useState(false);
  const [showObsidianCheck, setShowObsidianCheck] = useState(false);

  const handleTodoistExport = async (goal: SmartGoal) => {
    setCopyingTodoist(goal.id);
    const success = await copyToTodoist(goal);
    if (success) {
      setTimeout(() => setCopyingTodoist(null), 2000);
    } else {
      setCopyingTodoist(null);
    }
  };

  const handleObsidianExport = async () => {
    setCopyingObsidian(true);
    const goalIds = project.smart_goals?.map(g => g.id) || [];
    const sessions = useProjectStore.getState().getSessionsByGoalIds(goalIds);
    const success = await copyToObsidian(project, project.smart_goals || [], sessions);
    setCopyingObsidian(false);
    if (success) {
      setShowObsidianCheck(true);
      setTimeout(() => setShowObsidianCheck(false), 2000);
    }
  };

  const completedGoals = project.smart_goals?.filter(g => g.status === 'completed').length || 0;
  const totalGoals = project.smart_goals?.length || 0;
  const progress = totalGoals > 0 ? Math.round((completedGoals / totalGoals) * 100) : 0;
  
  const validGoals = project.smart_goals?.filter(g => g.s?.trim()) || [];

  // Assign a random icon based on project title length just for visual variety
  const iconOptions = [
    { icon: <Smartphone size={20} />, bg: 'bg-blue-500/20 text-blue-500', bar: 'bg-blue-500' },
    { icon: <Languages size={20} />, bg: 'bg-purple-500/20 text-purple-500', bar: 'bg-purple-500' },
    { icon: <Megaphone size={20} />, bg: 'bg-orange-500/20 text-orange-500', bar: 'bg-orange-500' },
    { icon: <FolderOpen size={20} />, bg: 'bg-primary/20 text-primary', bar: 'bg-primary' },
  ];
  
  const iconStyle = iconOptions[project.title.length % iconOptions.length];

  return (
    <div className="group p-6 rounded-3xl bg-surface-light dark:bg-[#1a1814] hover:bg-black/5 dark:hover:bg-white/5 transition-all cursor-pointer flex flex-col h-full relative shadow-sm">
      <Link href={`/project/${project.id}`} className="absolute inset-0 z-0" aria-label={`View project ${project.title}`}></Link>
      <div className="flex justify-between items-start mb-6 z-10">
        <div className={`p-2.5 rounded-xl ${iconStyle.bg}`}>
          {iconStyle.icon}
        </div>
        <div className="flex items-center gap-2">
           <button
            onClick={handleObsidianExport}
            disabled={copyingObsidian}
            title="Export to Obsidian"
            className="text-text-muted hover:text-primary transition-colors disabled:opacity-50 size-8 flex items-center justify-center rounded-full hover:bg-black/5 dark:hover:bg-white/5"
          >
            {copyingObsidian ? (
              <Loader2 size={16} className="animate-spin" />
            ) : showObsidianCheck ? (
              <Check size={16} className="text-green-500" />
            ) : (
              <FileText size={16} />
            )}
          </button>
          <button className="text-text-muted group-hover:text-primary transition-colors size-8 flex items-center justify-center rounded-full hover:bg-black/5 dark:hover:bg-white/5">
            <MoreHorizontal size={18} />
          </button>
        </div>
      </div>
      
      <h4 className="font-black text-xl mb-1 tracking-tight">{project.title}</h4>
      <p className="text-sm text-text-muted mb-8 truncate font-medium">{project.context_que || 'No description provided'}</p>
      
      <div className="mt-auto z-10 flex flex-col gap-5">
        <div>
          <div className="flex items-center justify-between text-xs font-bold text-text-muted mb-2 uppercase tracking-widest">
            <span>Progress</span>
            <span className="text-gray-900 dark:text-white">{progress}%</span>
          </div>
          <div className="w-full bg-black/5 dark:bg-white/5 rounded-full h-1.5 mb-2 overflow-hidden">
            <div className={`h-1.5 rounded-full ${iconStyle.bar}`} style={{ width: `${progress}%` }}></div>
          </div>
        </div>

        <div className="flex flex-col gap-2">
          {validGoals.slice(0, 2).map((goal, idx) => (
            <div 
              key={goal.id} 
              className="flex items-center justify-between p-3 rounded-2xl bg-black/5 dark:bg-[#2a2721] hover:bg-black/10 dark:hover:bg-[#3e382e] transition-all group/goal"
            >
              <div className="flex flex-col pl-1 min-w-0 pr-2">
                <span className="font-bold text-sm tracking-tight truncate text-gray-900 dark:text-white">{goal.s}</span>
                <span className="text-text-muted text-[10px] font-bold uppercase tracking-widest truncate">{goal.t || 'No Deadline'}</span>
              </div>
              
              <div className="flex items-center gap-1 shrink-0">
                {goal.tasks && goal.tasks.length > 0 && (
                  <span className="px-2 py-0.5 text-[10px] font-bold text-text-muted bg-background-light dark:bg-[#1a1814] rounded-md hidden sm:inline-block">
                    {goal.tasks.filter(t => t.completed).length}/{goal.tasks.length}
                  </span>
                )}
                
                <button
                  onClick={() => startTimer(goal.id)}
                  className="flex items-center justify-center size-8 bg-primary/10 text-primary hover:bg-primary hover:text-background-dark rounded-xl transition-all active:scale-[0.98]"
                  title="Focus on goal"
                >
                  <Play size={14} fill="currentColor" className="ml-0.5" />
                </button>
              </div>
            </div>
          ))}
          
          {validGoals.length === 0 && (
            <div className="flex flex-col items-center gap-2 py-5 bg-black/5 dark:bg-white/5 rounded-2xl">
              <p className="text-text-muted text-xs font-medium">No layers added yet.</p>
              <Link href={`/project/${project.id}`} className="text-[10px] font-bold text-primary uppercase tracking-widest flex items-center gap-1 hover:underline">
                Add Onion Layer <ArrowRight size={12} />
              </Link>
            </div>
          )}
          {validGoals.length > 2 && (
             <Link href={`/project/${project.id}`} className="text-xs text-center font-bold text-text-muted hover:text-primary transition-colors py-1">
                +{validGoals.length - 2} more layers
             </Link>
          )}
        </div>
      </div>
    </div>
  );
};
