"use client";

import React, { useEffect, useState } from 'react';
import { useTimerStore } from '@/lib/store';
import { useProjectStore } from '@/lib/project-store';
import { Play, Pause, RotateCcw, X, Brain, Battery, HelpCircle, BellOff, Plus, Minus, Check } from 'lucide-react';
import { SmartGoal } from '@/lib/types';
import { motion, AnimatePresence } from 'framer-motion';

export const FocusTimer: React.FC = () => {
  const { seconds, isActive, activeGoalId, mode, tick, pause, start, reset, pomodoroMinutes, breakMinutes, setPomodoroMinutes, setBreakMinutes } = useTimerStore();
  const [goal, setGoal] = useState<SmartGoal | null>(null);
  const [isReflecting, setIsReflecting] = useState(false);
  const [resumeSuggestion, setResumeSuggestion] = useState<string | null>(null);

  // Get pending tasks for active goal
  const pendingTasks = activeGoalId ? useProjectStore.getState().getPendingTasks(activeGoalId) : [];
  const nextTask = pendingTasks[0] || null;

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isActive && !isReflecting) {
      interval = setInterval(() => {
        tick();
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isActive, isReflecting, tick]);

  useEffect(() => {
    if (activeGoalId) {
      const found = useProjectStore.getState().getGoal(activeGoalId);
      if (found) setGoal(found);
    }
  }, [activeGoalId]);

  if (!activeGoalId) return null;

  const formatTime = (s: number) => {
    const mins = Math.floor(s / 60);
    const secs = s % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handlePauseRequest = () => {
    if (isActive) {
      setIsReflecting(true);
      setResumeSuggestion(null);
      pause();
    }
  };

  const handleReflectionSelect = (label: string) => {
    if (label === "Resistance" || label === "Clarity") {
      setResumeSuggestion("Try a 5-minute micro-step to break the ice.");
    } else {
      setIsReflecting(false);
      start(activeGoalId);
    }
  };

  const handleResume = () => {
    setIsReflecting(false);
    setResumeSuggestion(null);
    start(activeGoalId);
  };

  const reflectionOptions = [
    { icon: <Brain size={24} />, label: "Resistance", detail: "Too big or scary." },
    { icon: <Battery size={24} />, label: "Fatigue", detail: "Energy is low." },
    { icon: <HelpCircle size={24} />, label: "Clarity", detail: "Unsure of next step." },
    { icon: <BellOff size={24} />, label: "External", detail: "Environment noise." },
  ];

  return (
    <div className="fixed inset-0 z-50 bg-background flex flex-col items-center justify-center p-32 text-foreground overflow-hidden">
      {/* Background Ambience */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-white/[0.02] rounded-full blur-[120px]" />
      </div>

      <button 
        onClick={reset}
        className="absolute top-32 right-32 p-16 rounded-sm hover:bg-bun-100 transition-all z-10"
      >
        <X size={24} className="text-meat-300 hover:text-meat" />
      </button>

      <AnimatePresence mode="wait">
        {isReflecting ? (
          <motion.div 
            key="reflect"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex flex-col items-center gap-48 max-w-2xl z-10"
          >
            <div className="flex flex-col items-center gap-8 text-center">
              <h2 className="text-4xl font-bold tracking-tight text-meat">Friction Detected</h2>
              <p className="text-meat-300 text-lg">Why did we stop?</p>
            </div>

            {resumeSuggestion ? (
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex flex-col items-center gap-24"
              >
                <div className="p-32 bg-bun-100 border border-bun-300 rounded-sm text-center">
                  <p className="text-meat font-bold text-xl tracking-tight">{resumeSuggestion}</p>
                </div>
                <div className="flex gap-12">
                  <button 
                    onClick={handleResume}
                    className="bg-tomato text-white px-32 py-12 rounded-sm font-bold hover:bg-tomato-600 transition-all active:scale-[0.98]"
                  >
                    Accept Micro-Step
                  </button>
                  <button 
                    onClick={() => setIsReflecting(false)}
                    className="bg-bun-100 hover:bg-bun-300 border border-bun-300 px-32 py-12 rounded-sm font-bold text-meat-300 transition-all"
                  >
                    Continue
                  </button>
                </div>
              </motion.div>
            ) : (
              <div className="grid grid-cols-2 gap-16">
                {reflectionOptions.map((opt, i) => (
                  <button
                    key={i}
                    onClick={() => handleReflectionSelect(opt.label)}
                    className="flex flex-col gap-12 p-24 bg-bun-100 border border-bun-300 rounded-sm hover:border-bun-600 transition-all text-left group"
                  >
                    <div className="text-meat group-hover:scale-105 transition-transform">{opt.icon}</div>
                    <div>
                      <div className="font-bold text-lg tracking-tight text-meat">{opt.label}</div>
                      <div className="text-meat-300 text-[10px] uppercase tracking-wider">{opt.detail}</div>
                    </div>
                  </button>
                ))}
              </div>
            )}

            {!resumeSuggestion && (
              <button 
                onClick={() => setIsReflecting(false)}
                className="text-meat-300 hover:text-meat text-[10px] font-bold uppercase tracking-widest transition-colors mt-16"
              >
                End Session
              </button>
            )}
          </motion.div>
        ) : (
          <motion.div 
            key="timer"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex flex-col items-center gap-48 z-10"
          >
            <div className="flex flex-col items-center gap-8 text-center">
              <span className="text-meat-300 font-bold tracking-[0.2em] uppercase text-[10px]">
                Deep Work Loop
              </span>
              <h2 className="text-4xl md:text-5xl font-bold max-w-2xl tracking-tight leading-none text-meat">
                {goal?.s || 'Thinking...'}
              </h2>

              {/* Next task suggestion */}
              {nextTask && (
                <div className="flex flex-col items-center gap-3 px-8 py-4 bg-bun-50 border border-bun-300 rounded-sm mt-4">
                  <span className="text-meat-300 text-sm">Suggested: {nextTask.label}</span>
                  <button
                    onClick={() => useProjectStore.getState().toggleTask(activeGoalId, nextTask.id)}
                    className="flex items-center gap-1.5 bg-lettuce text-meat-900 px-4 py-2 rounded-sm text-[10px] font-bold hover:bg-lettuce-600 transition-all"
                  >
                    <Check size={12} /> Mark Complete
                  </button>
                </div>
              )}
              {!nextTask && pendingTasks.length === 0 && goal?.tasks?.length > 0 && (
                <div className="px-8 py-4 bg-lettuce-50 border border-lettuce-300 rounded-sm text-lettuce-900 font-bold mt-4">
                  All tasks complete! 🎉
                </div>
              )}
            </div>

            <div className="flex flex-col items-center gap-48">
              <div className="text-[140px] md:text-[200px] font-bold tabular-nums leading-none tracking-tighter text-meat select-none">
                {formatTime(seconds)}
              </div>

              <div className="flex items-center gap-24">
                {isActive ? (
                  <button 
                    onClick={handlePauseRequest}
                    className="p-24 rounded-full bg-bun-100 border border-bun-300 hover:text-tomato text-meat-300 transition-all active:scale-[0.98] group"
                  >
                    <Pause size={40} />
                  </button>
                ) : (
                  <button 
                    onClick={() => start(activeGoalId)}
                    className="p-32 rounded-full bg-tomato text-white hover:bg-tomato-600 transition-all active:scale-[0.98] shadow-2xl"
                  >
                    <Play size={48} fill="currentColor" />
                  </button>
                )}
                
                <button 
                  onClick={reset}
                  className="p-24 rounded-full text-meat-300 hover:text-meat transition-all active:scale-[0.98]"
                >
                  <RotateCcw size={40} />
                </button>
              </div>
            </div>

            <div className="flex gap-16">
              <div className={`px-16 py-6 rounded-sm text-[10px] font-bold uppercase tracking-widest transition-all ${mode === 'pomodoro' ? 'bg-tomato text-white' : 'text-meat-300 border border-bun-300'}`}>
                Focus
              </div>
              <div className={`px-16 py-6 rounded-sm text-[10px] font-bold uppercase tracking-widest transition-all ${mode === 'break' ? 'bg-lettuce text-meat-900' : 'text-meat-300 border border-bun-300'}`}>
                Rest
              </div>
            </div>

            {/* Duration controls */}
            <div className="flex flex-col gap-4 mt-8">
              <div className="flex items-center justify-center gap-4">
                <span className="text-[10px] font-bold uppercase tracking-widest text-meat-300 w-16 text-right">Focus</span>
                <button onClick={() => setPomodoroMinutes(pomodoroMinutes - 5)} className="p-2 rounded-sm bg-bun-100 hover:bg-bun-300 text-meat-300" aria-label="Decrease focus time"><Minus size={16} /></button>
                <span className="text-meat font-bold tabular-nums w-12 text-center">{pomodoroMinutes}m</span>
                <button onClick={() => setPomodoroMinutes(pomodoroMinutes + 5)} className="p-2 rounded-sm bg-bun-100 hover:bg-bun-300 text-meat-300" aria-label="Increase focus time"><Plus size={16} /></button>
              </div>
              <div className="flex items-center justify-center gap-4">
                <span className="text-[10px] font-bold uppercase tracking-widest text-meat-300 w-16 text-right">Rest</span>
                <button onClick={() => setBreakMinutes(breakMinutes - 5)} className="p-2 rounded-sm bg-bun-100 hover:bg-bun-300 text-meat-300" aria-label="Decrease rest time"><Minus size={16} /></button>
                <span className="text-meat font-bold tabular-nums w-12 text-center">{breakMinutes}m</span>
                <button onClick={() => setBreakMinutes(breakMinutes + 5)} className="p-2 rounded-sm bg-bun-100 hover:bg-bun-300 text-meat-300" aria-label="Increase rest time"><Plus size={16} /></button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
