"use client";

import React, { useState } from 'react';
import { Project, SmartGoal } from '@/lib/types';
import { useProjectStore } from '@/lib/project-store';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, X, ChevronDown, ChevronRight, Circle } from 'lucide-react';

interface GoalManagerProps {
  project: Project;
}

const STATUS_COLORS: Record<SmartGoal['status'], string> = {
  pending: 'bg-neutral-600',
  in_progress: 'bg-amber-400',
  completed: 'bg-emerald-400',
};

const STATUS_CYCLE: Record<SmartGoal['status'], SmartGoal['status']> = {
  pending: 'in_progress',
  in_progress: 'completed',
  completed: 'pending',
};

const SMART_FIELDS: { key: keyof Pick<SmartGoal, 'm' | 'a' | 'r' | 't'>; label: string }[] = [
  { key: 'm', label: 'Measurable' },
  { key: 'a', label: 'Achievable' },
  { key: 'r', label: 'Relevant' },
  { key: 't', label: 'Timeframe' },
];

export const GoalManager: React.FC<GoalManagerProps> = ({ project }) => {
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const addGoal = useProjectStore((s) => s.addGoal);
  const updateGoal = useProjectStore((s) => s.updateGoal);
  const updateGoalStatus = useProjectStore((s) => s.updateGoalStatus);
  const deleteGoal = useProjectStore((s) => s.deleteGoal);

  const goals = project.smart_goals || [];

  const handleAddGoal = () => {
    addGoal(project.id, { s: '', m: '', a: '', r: '', t: '' });
  };

  const handleStatusCycle = (goal: SmartGoal) => {
    updateGoalStatus(goal.id, STATUS_CYCLE[goal.status]);
  };

  const handleFieldChange = (goalId: string, field: string, value: string) => {
    updateGoal(goalId, { [field]: value });
  };

  const handleDelete = (goalId: string) => {
    if (expandedId === goalId) setExpandedId(null);
    deleteGoal(goalId);
  };

  const toggleExpand = (goalId: string) => {
    setExpandedId((prev) => (prev === goalId ? null : goalId));
  };

  return (
    <div className="flex flex-col gap-2">
      <AnimatePresence initial={false}>
        {goals.map((goal) => {
          const isExpanded = expandedId === goal.id;

          return (
            <motion.div
              key={goal.id}
              layout
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.2 }}
              className="relative rounded-sm bg-neutral-900/50 border border-neutral-800/50 overflow-hidden"
            >
              {/* Header row */}
              <div className="flex items-center gap-3 p-4">
                {/* Status dot */}
                <button
                  id={`goal-status-${goal.id}`}
                  onClick={() => handleStatusCycle(goal)}
                  className="flex-shrink-0 group/dot"
                  title={`Status: ${goal.status}`}
                >
                  <span
                    className={`block h-2.5 w-2.5 rounded-full transition-colors ${STATUS_COLORS[goal.status]} group-hover/dot:ring-2 group-hover/dot:ring-white/20`}
                  />
                </button>

                {/* Title & deadline */}
                <button
                  id={`goal-expand-${goal.id}`}
                  onClick={() => toggleExpand(goal.id)}
                  className="flex flex-1 items-center gap-2 text-left min-w-0"
                >
                  {isExpanded ? (
                    <ChevronDown size={14} className="text-neutral-600 flex-shrink-0" />
                  ) : (
                    <ChevronRight size={14} className="text-neutral-600 flex-shrink-0" />
                  )}
                  <div className="flex flex-col min-w-0">
                    <span className="text-white font-bold text-sm tracking-tight truncate">
                      {goal.s || 'Untitled Goal'}
                    </span>
                    <span className="text-neutral-600 text-[8px] font-bold uppercase tracking-widest">
                      {goal.t || 'No Deadline'}
                    </span>
                  </div>
                </button>

                {/* Delete */}
                <button
                  id={`goal-delete-${goal.id}`}
                  onClick={() => handleDelete(goal.id)}
                  className="flex-shrink-0 text-neutral-600 hover:text-red-500 transition-colors p-1"
                >
                  <X size={16} />
                </button>
              </div>

              {/* Expanded content */}
              <AnimatePresence initial={false}>
                {isExpanded && (
                  <motion.div
                    key="detail"
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.15 }}
                    className="overflow-hidden"
                  >
                    <div className="px-4 pb-4 pt-1 flex flex-col gap-3 border-t border-neutral-800/50">
                      {/* S field — prominent */}
                      <div className="space-y-0.5">
                        <label className="text-[10px] font-bold uppercase tracking-widest text-neutral-600">
                          Specific
                        </label>
                        <input
                          id={`goal-field-s-${goal.id}`}
                          type="text"
                          className="w-full text-lg font-bold bg-transparent border-b border-neutral-800 focus:border-white outline-none pb-0.5 text-white transition-colors"
                          value={goal.s || ''}
                          onChange={(e) => handleFieldChange(goal.id, 's', e.target.value)}
                        />
                      </div>

                      {/* M, A, R, T fields */}
                      {SMART_FIELDS.map((field) => (
                        <div key={field.key} className="space-y-0.5">
                          <label className="text-[10px] font-bold uppercase tracking-widest text-neutral-600">
                            {field.label}
                          </label>
                          <input
                            id={`goal-field-${field.key}-${goal.id}`}
                            type="text"
                            className="w-full bg-neutral-950 px-4 py-2.5 rounded-sm text-xs outline-none border border-neutral-800 focus:border-white/20 text-white transition-colors"
                            value={goal[field.key] || ''}
                            onChange={(e) => handleFieldChange(goal.id, field.key, e.target.value)}
                          />
                        </div>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          );
        })}
      </AnimatePresence>

      {/* Add Goal button */}
      <button
        id="goal-add-btn"
        onClick={handleAddGoal}
        className="flex w-full items-center justify-center gap-2 rounded-sm border border-dashed border-neutral-800 py-4 text-[10px] font-bold uppercase tracking-widest text-neutral-500 hover:border-white/20 hover:text-white transition-all active:scale-[0.98]"
      >
        <Plus size={16} /> Add Goal
      </button>
    </div>
  );
};
