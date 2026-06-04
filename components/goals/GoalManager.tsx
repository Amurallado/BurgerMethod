"use client";

import React, { useState } from 'react';
import { Project, SmartGoal } from '@/lib/types';
import { useProjectStore } from '@/lib/project-store';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, X, ChevronDown, ChevronRight, Check } from 'lucide-react';

interface GoalManagerProps {
  project: Project;
}

const STATUS_COLORS: Record<SmartGoal['status'], string> = {
  pending: 'bg-border-light dark:bg-border-dark border-border-light dark:border-border-dark',
  in_progress: 'bg-primary border-primary',
  completed: 'bg-green-500 border-green-500',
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
  const addTask = useProjectStore((s) => s.addTask);
  const toggleTask = useProjectStore((s) => s.toggleTask);
  const deleteTask = useProjectStore((s) => s.deleteTask);
  const updateTask = useProjectStore((s) => s.updateTask);

  const goals = project.smart_goals || [];

  const handleAddGoal = () => {
    addGoal(project.id, { s: '', m: '', a: '', r: '', t: '' });
  };

  const handleStatusCycle = (goal: SmartGoal) => {
    const nextStatus = STATUS_CYCLE[goal.status];
    if (nextStatus === 'completed' && goal.tasks?.some(t => !t.completed)) {
      console.log("Complete all tasks first");
      return;
    }
    updateGoalStatus(goal.id, nextStatus);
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
    <div className="flex flex-col gap-3">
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
              className="relative rounded-xl bg-surface-light dark:bg-surface-dark border border-border-light dark:border-border-dark overflow-hidden shadow-sm"
            >
              {/* Header row */}
              <div className="flex items-center gap-3 p-4">
                {/* Status dot */}
                <button
                  id={`goal-status-${goal.id}`}
                  onClick={() => handleStatusCycle(goal)}
                  className="flex-shrink-0 group/dot p-1 rounded-full border border-transparent hover:border-border-light dark:hover:border-border-dark transition-all"
                  title={`Status: ${goal.status}`}
                  role="button"
                  aria-label={`Status: ${goal.status}`}
                >
                  <span
                    className={`flex items-center justify-center h-4 w-4 rounded-full transition-colors border ${STATUS_COLORS[goal.status]}`}
                  >
                     {goal.status === 'completed' && <Check size={10} className="text-white" />}
                  </span>
                </button>

                {/* Title & deadline */}
                <button
                  id={`goal-expand-${goal.id}`}
                  onClick={() => toggleExpand(goal.id)}
                  className="flex flex-1 items-center gap-2 text-left min-w-0"
                >
                  {isExpanded ? (
                    <ChevronDown size={18} className="text-text-muted flex-shrink-0" />
                  ) : (
                    <ChevronRight size={18} className="text-text-muted flex-shrink-0" />
                  )}
                  <div className="flex flex-col min-w-0">
                    <span className={`font-bold text-sm tracking-tight truncate ${goal.status === 'completed' ? 'text-text-muted line-through' : 'text-gray-900 dark:text-white'}`}>
                      {goal.s || 'Untitled Milestone'}
                    </span>
                    <span className="text-text-muted text-[10px] font-bold uppercase tracking-widest">
                      {goal.t || 'No Deadline'}
                    </span>
                  </div>
                </button>

                {/* Delete */}
                <button
                  id={`goal-delete-${goal.id}`}
                  onClick={() => handleDelete(goal.id)}
                  className="flex-shrink-0 text-text-muted hover:text-red-500 hover:bg-red-500/10 transition-colors p-1.5 rounded-md"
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
                    <div className="px-5 pb-5 pt-2 flex flex-col gap-4 border-t border-border-light dark:border-border-dark bg-background-light/50 dark:bg-background-dark/30">
                      {/* Tasks Section */}
                      <div className="mb-2 pt-2">
                        <div className="flex items-center gap-2 mb-3">
                          <span className="text-xs font-bold uppercase tracking-wider text-text-muted ml-1">Tasks</span>
                          <span className="text-text-muted text-xs bg-border-light dark:bg-border-dark px-2 py-0.5 rounded-md">
                            {goal.tasks?.filter(t => t.completed).length || 0} / {goal.tasks?.length || 0}
                          </span>
                        </div>

                        <div className="space-y-2">
                          {goal.tasks?.map((task) => (
                            <div key={task.id} className="flex items-center gap-2 p-2 bg-background-light dark:bg-background-dark rounded-lg border border-border-light dark:border-border-dark group">
                              <label className="flex items-center gap-3 cursor-pointer flex-1 pl-1">
                                <input
                                  type="checkbox"
                                  checked={task.completed}
                                  onChange={() => toggleTask(goal.id, task.id)}
                                  className="h-4 w-4 rounded border-border-dark bg-transparent text-primary focus:ring-primary focus:ring-1"
                                  aria-label={task.label}
                                />
                                <input
                                  type="text"
                                  value={task.label}
                                  onChange={(e) => updateTask(goal.id, task.id, e.target.value)}
                                  className={`flex-1 bg-transparent text-sm outline-none border-b border-transparent focus:border-primary pb-0.5 ${task.completed ? 'line-through text-text-muted' : 'text-gray-900 dark:text-white'}`}
                                  disabled={goal.status === 'completed'}
                                />
                              </label>
                              <button
                                onClick={() => deleteTask(goal.id, task.id)}
                                className="text-text-muted hover:text-red-500 hover:bg-red-500/10 transition-colors p-1 rounded-md opacity-0 group-hover:opacity-100"
                                disabled={goal.status === 'completed'}
                              >
                                <X size={16} />
                              </button>
                            </div>
                          ))}
                          {/* Add Task Input */}
                          <div className="flex gap-2">
                            <input
                              type="text"
                              placeholder="Add task..."
                              onKeyDown={(e) => {
                                if (e.key === 'Enter' && e.currentTarget.value.trim()) {
                                  addTask(goal.id, e.currentTarget.value.trim());
                                  e.currentTarget.value = '';
                                }
                              }}
                              className="flex-1 bg-background-light dark:bg-background-dark border border-border-light dark:border-border-dark px-4 py-2.5 rounded-lg text-sm text-gray-900 dark:text-white outline-none focus:border-primary transition-all placeholder:text-text-muted/50"
                              disabled={goal.status === 'completed'}
                            />
                          </div>
                        </div>
                      </div>

                      <div className="h-px bg-border-light dark:bg-border-dark my-2" />

                      {/* S field — prominent */}
                      <div className="space-y-1.5">
                        <label className="text-xs font-bold uppercase tracking-wider text-text-muted ml-1">
                          Specific
                        </label>
                        <input
                          id={`goal-field-s-${goal.id}`}
                          type="text"
                          className="w-full text-base font-bold bg-transparent border-b border-border-light dark:border-border-dark focus:border-primary outline-none pb-1.5 text-gray-900 dark:text-white transition-colors"
                          value={goal.s || ''}
                          onChange={(e) => handleFieldChange(goal.id, 's', e.target.value)}
                        />
                      </div>

                      {/* M, A, R, T fields */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {SMART_FIELDS.map((field) => (
                          <div key={field.key} className="space-y-1.5">
                            <label className="text-xs font-bold uppercase tracking-wider text-text-muted ml-1">
                              {field.label}
                            </label>
                            <input
                              id={`goal-field-${field.key}-${goal.id}`}
                              type="text"
                              className="w-full bg-background-light dark:bg-background-dark px-3 py-2.5 rounded-lg text-sm outline-none border border-border-light dark:border-border-dark focus:border-primary text-gray-900 dark:text-white transition-colors"
                              value={goal[field.key] || ''}
                              onChange={(e) => handleFieldChange(goal.id, field.key, e.target.value)}
                            />
                          </div>
                        ))}
                      </div>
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
        className="flex w-full items-center justify-center gap-2 rounded-xl border-2 border-dashed border-border-light dark:border-border-dark py-4 text-sm font-bold text-text-muted hover:border-primary hover:text-primary transition-all active:scale-[0.98] bg-background-light/50 dark:bg-background-dark/50"
      >
        <Plus size={18} /> Add Milestone
      </button>
    </div>
  );
};
