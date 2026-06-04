"use client";

import React, { useState } from 'react';
import { Project, SmartGoal } from '@/lib/types';
import { useTimerStore } from '@/lib/store';
import { Play, Clipboard, FileText, Check, Loader2, ArrowRight, MoreHorizontal, Smartphone, Language, Campaign, FolderOpen } from 'lucide-react';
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

  // Assign a random icon based on project title length just for visual variety
  const iconOptions = [
    { icon: <Smartphone size={20} />, bg: 'bg-blue-500/20 text-blue-500', bar: 'bg-blue-500' },
    { icon: <Language size={20} />, bg: 'bg-purple-500/20 text-purple-500', bar: 'bg-purple-500' },
    { icon: <Campaign size={20} />, bg: 'bg-orange-500/20 text-orange-500', bar: 'bg-orange-500' },
    { icon: <FolderOpen size={20} />, bg: 'bg-primary/20 text-primary', bar: 'bg-primary' },
  ];
  
  const iconStyle = iconOptions[project.title.length % iconOptions.length];

  return (
    <div className="group p-5 rounded-xl bg-surface-light dark:bg-surface-dark border border-gray-100 dark:border-border-dark hover:border-primary/50 transition-all cursor-pointer flex flex-col h-full relative">
      <Link href={`/project/${project.id}`} className="absolute inset-0 z-0" aria-label={`View project ${project.title}`}></Link>
      <div className="flex justify-between items-start mb-4 z-10">
        <div className={`p-2 rounded-lg ${iconStyle.bg}`}>
          {iconStyle.icon}
        </div>
        <div className="flex items-center gap-2">
           <button
            onClick={handleObsidianExport}
            disabled={copyingObsidian}
            title="Export to Obsidian"
            className="text-text-muted hover:text-primary transition-colors disabled:opacity-50"
          >
            {copyingObsidian ? (
              <Loader2 size={18} className="animate-spin" />
            ) : showObsidianCheck ? (
              <Check size={18} className="text-green-500" />
            ) : (
              <FileText size={18} />
            )}
          </button>
          <button className="text-text-muted group-hover:text-primary transition-colors">
            <MoreHorizontal size={20} />
          </button>
        </div>
      </div>
      
      <h4 className="font-bold text-lg mb-1">{project.title}</h4>
      <p className="text-sm text-text-muted mb-6 truncate">{project.context_que || 'No description provided'}</p>
      
      <div className="mt-auto z-10 flex flex-col gap-4">
        <div>
          <div className="flex items-center justify-between text-xs font-medium text-text-muted mb-2">
            <span>Progress</span>
            <span className="text-gray-900 dark:text-white">{progress}%</span>
          </div>
          <div className="w-full bg-border-light dark:bg-border-dark rounded-full h-1.5 mb-4">
            <div className={`h-1.5 rounded-full ${iconStyle.bar}`} style={{ width: `${progress}%` }}></div>
          </div>
        </div>

        <div className="flex flex-col gap-2">
          {project.smart_goals?.slice(0, 2).map((goal, idx) => (
            <div 
              key={goal.id} 
              className="flex items-center justify-between p-2 rounded-lg bg-background-light dark:bg-background-dark border border-transparent hover:border-border-light dark:hover:border-border-dark transition-all group/goal"
            >
              <div className="flex flex-col pl-1 min-w-0 pr-2">
                <span className="font-semibold text-sm tracking-tight truncate text-gray-900 dark:text-white">{goal.s || 'Untitled Goal'}</span>
                <span className="text-text-muted text-[10px] font-bold uppercase tracking-widest truncate">{goal.t || 'No Deadline'}</span>
              </div>
              
              <div className="flex items-center gap-1 shrink-0">
                {goal.tasks && goal.tasks.length > 0 && (
                  <span className="px-2 py-0.5 text-[10px] font-bold text-text-muted bg-surface-light dark:bg-surface-dark rounded-md border border-border-light dark:border-border-dark hidden sm:inline-block">
                    {goal.tasks.filter(t => t.completed).length}/{goal.tasks.length}
                  </span>
                )}
                
                <button
                  onClick={() => startTimer(goal.id)}
                  className="flex items-center justify-center size-7 bg-primary/10 text-primary hover:bg-primary hover:text-background-dark rounded-md transition-all active:scale-[0.98]"
                  title="Focus on goal"
                >
                  <Play size={14} fill="currentColor" />
                </button>
              </div>
            </div>
          ))}
          
          {(!project.smart_goals || project.smart_goals.length === 0) && (
            <div className="flex flex-col items-center gap-2 py-3 border border-dashed border-border-light dark:border-border-dark rounded-lg">
              <p className="text-text-muted text-[10px] italic">No milestones defined yet.</p>
              <Link href={`/project/${project.id}`} className="text-[10px] font-bold text-primary uppercase tracking-widest flex items-center gap-1 hover:underline">
                Add Goal <ArrowRight size={12} />
              </Link>
            </div>
          )}
          {project.smart_goals && project.smart_goals.length > 2 && (
             <Link href={`/project/${project.id}`} className="text-xs text-center text-text-muted hover:text-primary transition-colors py-1">
                +{project.smart_goals.length - 2} more goals
             </Link>
          )}
        </div>
      </div>
    </div>
  );
};
