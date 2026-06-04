"use client";

import React, { useState } from 'react';
import { Project, SmartGoal } from '@/lib/types';
import { useProjectStore } from '@/lib/project-store';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, X, ChevronDown, ChevronRight } from 'lucide-react';

interface GoalManagerProps {
  project: Project;
}

const STATUS_COLORS: Record<SmartGoal['status'], string> = {
  pending: 'bg-bun-600',
  in_progress: 'bg-bun-800',
  completed: 'bg-lettuce',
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
              className="relative rounded-sm bg-bun-50 border border-bun-300 overflow-hidden"
            >
              {/* Header row */}
              <div className="flex items-center gap-3 p-4">
                {/* Status dot */}
                <button
                  id={`goal-status-${goal.id}`}
                  onClick={() => handleStatusCycle(goal)}
                  className="flex-shrink-0 group/dot"
                  title={`Status: ${goal.status}`}
                  role="button"
                  aria-label={`Status: ${goal.status}`}
                >
                  <span
                    className={`block h-2.5 w-2.5 rounded-full transition-colors ${STATUS_COLORS[goal.status]} group-hover/dot:ring-2 group-hover/dot:ring-bun-600`}
                  />
                </button>

                {/* Title & deadline */}
                <button
                  id={`goal-expand-${goal.id}`}
                  onClick={() => toggleExpand(goal.id)}
                  className="flex flex-1 items-center gap-2 text-left min-w-0"
                >
                  {isExpanded ? (
                    <ChevronDown size={14} className="text-meat-300 flex-shrink-0" />
                  ) : (
                    <ChevronRight size={14} className="text-meat-300 flex-shrink-0" />
                  )}
                  <div className="flex flex-col min-w-0">
                    <span className="text-meat font-bold text-sm tracking-tight truncate">
                      {goal.s || 'Untitled Goal'}
                    </span>
                    <span className="text-meat-300 text-[8px] font-bold uppercase tracking-widest">
                      {goal.t || 'No Deadline'}
                    </span>
                  </div>
                </button>

                {/* Delete */}
                <button
                  id={`goal-delete-${goal.id}`}
                  onClick={() => handleDelete(goal.id)}
                  className="flex-shrink-0 text-meat-300 hover:text-tomato transition-colors p-1"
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
                    <div className="px-4 pb-4 pt-1 flex flex-col gap-3 border-t border-bun-300">
                      {/* Tasks Section */}
                      <div className="mb-4 pt-4 border-b border-bun-300 pb-4">
                        <div className="flex items-center gap-2 mb-2">
                          <span className="text-[10px] font-bold uppercase tracking-widest text-meat-300">Tasks</span>
                          <span className="text-meat-300 text-sm">
                            {goal.tasks?.filter(t => t.completed).length || 0} / {goal.tasks?.length || 0}
                          </span>
                        </div>

                        <div className="space-y-2">
                          {goal.tasks?.map((task) => (
                            <div key={task.id} className="flex items-center gap-2 p-2 bg-bun-50 rounded-sm border border-bun-300">
                              <label className="flex items-center gap-2 cursor-pointer flex-1">
                                <input
                                  type="checkbox"
                                  checked={task.completed}
                                  onChange={() => toggleTask(goal.id, task.id)}
                                  className="h-4 w-4 rounded border-bun-600 text-lettuce focus:ring-lettuce focus:ring-2"
                                  aria-label={task.label}
                                />
                                <input
                                  type="text"
                                  value={task.label}
                                  onChange={(e) => updateTask(goal.id, task.id, e.target.value)}
                                  className={`flex-1 bg-transparent text-meat font-medium outline-none focus:border-lettuce border-b border-bun-300 ${task.completed ? 'line-through opacity-50' : ''}`}
                                  disabled={goal.status === 'completed'}
                                />
                              </label>
                              <button
                                onClick={() => deleteTask(goal.id, task.id)}
                                className="text-meat-300 hover:text-tomato transition-colors p-1"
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
                              className="flex-1 bg-bun-50 border border-bun-300 px-3 py-2 rounded-sm text-sm text-meat outline-none focus:border-bun-600"
                              disabled={goal.status === 'completed'}
                            />
                          </div>
                        </div>
                      </div>

                      {/* S field — prominent */}
                      <div className="space-y-0.5">
                        <label className="text-[10px] font-bold uppercase tracking-widest text-meat-300">
                          Specific
                        </label>
                        <input
                          id={`goal-field-s-${goal.id}`}
                          type="text"
                          className="w-full text-lg font-bold bg-transparent border-b border-bun-300 focus:border-bun-600 outline-none pb-0.5 text-meat transition-colors"
                          value={goal.s || ''}
                          onChange={(e) => handleFieldChange(goal.id, 's', e.target.value)}
                        />
                      </div>

                      {/* M, A, R, T fields */}
                      {SMART_FIELDS.map((field) => (
                        <div key={field.key} className="space-y-0.5">
                          <label className="text-[10px] font-bold uppercase tracking-widest text-meat-300">
                            {field.label}
                          </label>
                          <input
                            id={`goal-field-${field.key}-${goal.id}`}
                            type="text"
                            className="w-full bg-bun-100 px-4 py-2.5 rounded-sm text-xs outline-none border border-bun-300 focus:border-bun-600 text-meat transition-colors"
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
        className="flex w-full items-center justify-center gap-2 rounded-sm border border-dashed border-bun-300 py-4 text-[10px] font-bold uppercase tracking-widest text-meat-300 hover:border-bun-600 hover:text-meat transition-all active:scale-[0.98]"
      >
        <Plus size={16} /> Add Goal
      </button>
    </div>
  );
};
