"use client";

import React, { useState } from 'react';
import { Project, SmartGoal, FocusSession } from '@/lib/types';
import { useTimerStore } from '@/lib/store';
import { Play, Clipboard, FileText, Check, Loader2, ArrowRight } from 'lucide-react';
import { copyToTodoist, copyToObsidian } from '@/lib/exporters';
import pb from '@/lib/pocketbase';
import { motion } from "framer-motion";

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
    let sessions: FocusSession[] = [];
    if (goalIds.length > 0) {
      try {
        const records = await pb.collection('focus_sessions').getFullList({
          filter: goalIds.map(id => `goal_id="${id}"`).join(' || '),
          sort: '-completed_at',
        });
        sessions = records.map(r => ({
          id: r.id,
          goal_id: r.goal_id,
          duration: r.duration,
          completed_at: r.completed_at
        }));
      } catch (error) {
        console.error("Error fetching sessions:", error);
      }
    }
    const success = await copyToObsidian(project, project.smart_goals || [], sessions);
    setCopyingObsidian(false);
    if (success) {
      setShowObsidianCheck(true);
      setTimeout(() => setShowObsidianCheck(false), 2000);
    }
  };

  return (
    <div className="card p-6 flex flex-col gap-6 hover:border-white/20 transition-all group">
      <div className="flex justify-between items-start">
        <div className="flex flex-col gap-0.5">
          <h3 className="text-xl font-bold text-white tracking-tight leading-none">{project.title}</h3>
          <p className="text-neutral-500 text-xs font-medium">{project.context_que}</p>
        </div>
        <button
          onClick={handleObsidianExport}
          disabled={copyingObsidian}
          className="flex items-center gap-1.5 bg-neutral-900 border border-neutral-800 hover:text-white px-3 py-1.5 rounded-sm text-[9px] font-bold text-neutral-500 uppercase tracking-widest transition-all disabled:opacity-50"
        >
          {copyingObsidian ? (
            <Loader2 size={10} className="animate-spin" />
          ) : showObsidianCheck ? (
            <Check size={10} className="text-white" />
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
            className="flex items-center justify-between p-3 rounded-sm bg-neutral-900/50 border border-neutral-800/50 hover:border-white/10 transition-all group/goal"
          >
            <div className="flex flex-col pl-1">
              <span className="text-white font-bold text-sm tracking-tight">{goal.s || 'Untitled Goal'}</span>
              <span className="text-neutral-600 text-[8px] font-bold uppercase tracking-widest">{goal.t || 'No Deadline'}</span>
            </div>
            
            <div className="flex items-center gap-1">
              <button
                onClick={() => handleTodoistExport(goal)}
                className="p-2 rounded-sm text-neutral-600 hover:text-white transition-all"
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
                className="flex items-center gap-1.5 bg-white text-black px-3 py-1.5 rounded-sm text-[10px] font-bold hover:bg-neutral-200 transition-all active:scale-[0.98]"
              >
                <Play size={10} fill="currentColor" />
                Focus
              </button>
            </div>
          </div>
        ))}
        
        {(!project.smart_goals || project.smart_goals.length === 0) && (
          <div className="flex flex-col items-center gap-2 py-3">
            <p className="text-neutral-600 text-[10px] italic">No milestones defined yet.</p>
            <button className="text-[9px] font-bold text-white uppercase tracking-widest flex items-center gap-1 hover:underline">
              Add Goal <ArrowRight size={10} />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
