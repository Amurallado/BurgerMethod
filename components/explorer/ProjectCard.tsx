"use client";

import React, { useState } from 'react';
import { Project, SmartGoal } from '@/lib/types';
import { useTimerStore } from '@/lib/store';
import { Play, Clipboard, FileText, Check, Loader2, ArrowRight } from 'lucide-react';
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

  return (
    <div className="card p-6 flex flex-col gap-6 hover:border-bun-600 transition-all group bg-bun-50 border-bun-300">
      <div className="flex justify-between items-start">
        <div className="flex flex-col gap-0.5">
          <Link href={`/project/${project.id}`} className="text-xl font-bold text-meat tracking-tight leading-none hover:underline decoration-bun-300 underline-offset-4 transition-all">
            {project.title}
          </Link>
          <p className="text-meat-300 text-xs font-medium">{project.context_que}</p>
        </div>
        <button
          onClick={handleObsidianExport}
          disabled={copyingObsidian}
          className="flex items-center gap-1.5 bg-bun-100 border border-bun-300 hover:text-meat hover:border-bun-600 px-3 py-1.5 rounded-sm text-[9px] font-bold text-meat-300 uppercase tracking-widest transition-all disabled:opacity-50 disabled:bg-bun-50"
        >
          {copyingObsidian ? (
            <Loader2 size={10} className="animate-spin" />
          ) : showObsidianCheck ? (
            <Check size={10} className="text-lettuce" />
          ) : (
            <FileText size={10} />
          )}
          {showObsidianCheck ? 'Copied' : 'Obsidian'}
        </button>
      </div>
      
      <div className="flex flex-col gap-1">
        {project.smart_goals?.map((goal, idx) => (
          <div 
            key={goal.id} 
            className="flex items-center justify-between p-3 rounded-sm bg-bun-100 border border-bun-300 hover:border-bun-600 transition-all group/goal"
          >
            <div className="flex flex-col pl-1">
              <span className="text-meat font-bold text-sm tracking-tight">{goal.s || 'Untitled Goal'}</span>
              <span className="text-meat-300 text-[8px] font-bold uppercase tracking-widest">{goal.t || 'No Deadline'}</span>
            </div>
            
            <div className="flex items-center gap-1">
              {/* Task progress badge */}
              {goal.tasks && goal.tasks.length > 0 && (
                <span className="px-2 py-1 text-[9px] font-bold text-meat-300 bg-bun-50 rounded-sm border border-bun-300">
                  {goal.tasks.filter(t => t.completed).length}/{goal.tasks.length} tasks
                </span>
              )}

              <button
                onClick={() => handleTodoistExport(goal)}
                className="p-2 rounded-sm text-meat-300 hover:text-meat transition-all"
                title="Copy to Todoist"
              >
                {copyingTodoist === goal.id ? (
                  <Check size={14} />
                ) : (
                  <Clipboard size={14} />
                )}
              </button>
              
              <button
                onClick={() => startTimer(goal.id)}
                className="flex items-center gap-1.5 bg-lettuce text-meat-900 px-3 py-1.5 rounded-sm text-[10px] font-bold hover:bg-lettuce-600 transition-all active:scale-[0.98]"
              >
                <Play size={10} fill="currentColor" />
                Focus
              </button>
            </div>
          </div>
        ))}
        
        {(!project.smart_goals || project.smart_goals.length === 0) && (
          <div className="flex flex-col items-center gap-2 py-3">
            <p className="text-meat-300 text-[10px] italic">No milestones defined yet.</p>
            <button className="text-[9px] font-bold text-meat uppercase tracking-widest flex items-center gap-1 hover:underline decoration-bun-600">
              Add Goal <ArrowRight size={10} />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
