"use client";

import React, { useState } from 'react';
import { Project, SmartGoal, FocusSession } from '@/lib/types';
import { useTimerStore } from '@/lib/store';
import { Play, Clipboard, FileText, Check, Loader2, ArrowRight } from 'lucide-react';
import { copyToTodoist, copyToObsidian } from '@/lib/exporters';
import { supabase } from '@/lib/supabase';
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
      const { data } = await supabase
        .from('focus_sessions')
        .select('*')
        .in('goal_id', goalIds)
        .order('completed_at', { ascending: false });
      if (data) sessions = data;
    }
    const success = await copyToObsidian(project, project.smart_goals || [], sessions);
    setCopyingObsidian(false);
    if (success) {
      setShowObsidianCheck(true);
      setTimeout(() => setShowObsidianCheck(false), 2000);
    }
  };

  return (
    <div className="bg-white border border-base-300 p-32 rounded-card flex flex-col gap-32 hover:border-accent/20 transition-all group shadow-sm hover:shadow-xl hover:shadow-accent/5">
      <div className="flex justify-between items-start">
        <div className="flex flex-col gap-4">
          <h3 className="text-3xl font-bold text-ink-900 tracking-tight leading-none">{project.title}</h3>
          <p className="text-ink-600 text-sm font-medium">{project.context_que}</p>
        </div>
        <button
          onClick={handleObsidianExport}
          disabled={copyingObsidian}
          className="flex items-center gap-8 bg-base-200 hover:bg-base-300 px-16 py-8 rounded-pill text-[10px] font-bold text-ink-600 uppercase tracking-widest transition-all disabled:opacity-50"
        >
          {copyingObsidian ? (
            <Loader2 size={12} className="animate-spin" />
          ) : showObsidianCheck ? (
            <Check size={12} className="text-accent" />
          ) : (
            <FileText size={12} className="text-accent" />
          )}
          {showObsidianCheck ? 'Copied' : 'Obsidian'}
        </button>
      </div>
      
      <div className="flex flex-col gap-8">
        {project.smart_goals?.map((goal, idx) => (
          <motion.div 
            key={goal.id} 
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 + (idx * 0.05) }}
            className="flex items-center justify-between p-16 rounded-pill border border-base-300 hover:border-accent transition-all group/goal"
          >
            <div className="flex flex-col pl-8">
              <span className="text-ink-900 font-bold text-sm tracking-tight">{goal.s || 'Untitled Goal'}</span>
              <span className="text-ink-400 text-[9px] font-mono uppercase tracking-wider">{goal.t || 'No Deadline'}</span>
            </div>
            
            <div className="flex items-center gap-8 pr-4">
              <button
                onClick={() => handleTodoistExport(goal)}
                className="p-8 rounded-full text-ink-400 hover:text-accent hover:bg-accent-soft transition-all"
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
                className="flex items-center gap-8 bg-ink-900 text-white px-16 py-8 rounded-pill text-xs font-bold hover:bg-accent transition-all hover:scale-105 active:scale-95"
              >
                <Play size={10} fill="currentColor" />
                Focus
              </button>
            </div>
          </motion.div>
        ))}
        
        {(!project.smart_goals || project.smart_goals.length === 0) && (
          <div className="flex flex-col items-center gap-12 py-16">
            <p className="text-ink-400 text-xs italic">No growth points defined yet.</p>
            <button className="text-[10px] font-bold text-accent uppercase tracking-widest flex items-center gap-4 hover:underline">
              Add Goal <ArrowRight size={10} />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
