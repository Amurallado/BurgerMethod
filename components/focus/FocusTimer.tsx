"use client";

import React, { useEffect, useState } from 'react';
import { useTimerStore } from '@/lib/store';
import { useProjectStore } from '@/lib/project-store';
import { Play, Pause, RotateCcw, X, Brain, Battery, HelpCircle, BellOff, Plus, Minus, Check } from 'lucide-react';
import { SmartGoal } from '@/lib/types';
import { motion, AnimatePresence } from 'framer-motion';

export const FocusTimer: React.FC = () => {
  const { seconds, isActive, activeGoalId, mode, tick, pause, start, reset, pomodoroMinutes, breakMinutes, setPomodoroMinutes, setBreakMinutes, setMode } = useTimerStore();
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
    if (seconds === 0 && !isActive && activeGoalId) {
      if (mode === 'pomodoro') {
        useProjectStore.getState().addSession(activeGoalId, pomodoroMinutes * 60);
        setMode('break');
      } else {
        setMode('pomodoro');
      }
    }
  }, [seconds, isActive, mode, activeGoalId, pomodoroMinutes, setMode]);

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
    <div className="fixed inset-0 z-50 bg-background-dark/95 backdrop-blur-md flex flex-col items-center justify-center p-8 md:p-32 text-white overflow-hidden">
      {/* Background Ambience */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full blur-[120px] transition-all duration-1000 ${mode === 'pomodoro' ? 'bg-primary/10' : 'bg-green-500/10'}`} />
      </div>

      <button 
        onClick={reset}
        className="absolute top-8 right-8 p-3 rounded-full bg-surface-dark hover:bg-black/20 text-text-muted hover:text-white transition-all z-10 shadow-sm"
      >
        <X size={20} />
      </button>

      <AnimatePresence mode="wait">
        {isReflecting ? (
          <motion.div 
            key="reflect"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="flex flex-col items-center gap-12 max-w-2xl z-10 w-full"
          >
            <div className="flex flex-col items-center gap-4 text-center">
              <h2 className="text-3xl md:text-5xl font-black tracking-tight text-white">Friction Detected</h2>
              <p className="text-text-muted text-lg font-medium">Why did we stop?</p>
            </div>

            {resumeSuggestion ? (
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex flex-col items-center gap-8 w-full max-w-md"
              >
                <div className="p-8 bg-surface-dark rounded-xl text-center w-full shadow-lg shadow-primary/5">
                  <p className="text-white font-bold text-lg">{resumeSuggestion}</p>
                </div>
                <div className="flex flex-col sm:flex-row gap-4 w-full">
                  <button 
                    onClick={handleResume}
                    className="flex-1 bg-primary hover:bg-primary-darker text-background-dark py-4 rounded-lg font-bold transition-all active:scale-[0.98] shadow-sm"
                  >
                    Accept Micro-Step
                  </button>
                  <button 
                    onClick={() => setIsReflecting(false)}
                    className="flex-1 bg-surface-dark hover:bg-black/20 py-4 rounded-xl font-bold text-white transition-all"
                  >
                    Continue Anyhow
                  </button>
                </div>
              </motion.div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full max-w-xl">
                {reflectionOptions.map((opt, i) => (
                  <button
                    key={i}
                    onClick={() => handleReflectionSelect(opt.label)}
                    className="flex flex-col gap-6 p-6 bg-surface-dark rounded-2xl hover:bg-black/20 transition-all text-left group shadow-sm"
                  >
                    <div className="text-primary group-hover:scale-110 transition-transform">{opt.icon}</div>
                    <div>
                      <div className="font-bold text-lg text-white">{opt.label}</div>
                      <div className="text-text-muted text-xs uppercase tracking-wider font-medium mt-1">{opt.detail}</div>
                    </div>
                  </button>
                ))}
              </div>
            )}

            {!resumeSuggestion && (
              <button 
                onClick={() => setIsReflecting(false)}
                className="text-text-muted hover:text-white text-sm font-bold transition-colors mt-8 underline underline-offset-4 decoration-text-muted/30 hover:decoration-white"
              >
                End Session
              </button>
            )}
          </motion.div>
        ) : (
          <motion.div 
            key="timer"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
            className="flex flex-col items-center gap-16 z-10 w-full"
          >
            <div className="flex flex-col items-center gap-6 text-center">
              <span className="bg-surface-dark text-primary px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-widest shadow-sm">
                {mode === 'pomodoro' ? '🍅 Tomato Session' : 'Rest Session'}
              </span>
              <h2 className="text-3xl md:text-5xl font-black max-w-3xl tracking-tight leading-tight text-white">
                {goal?.s || 'Thinking...'}
              </h2>

              {/* Next task suggestion */}
              {nextTask && (
                <div className="flex flex-col sm:flex-row items-center gap-4 px-6 py-4 bg-surface-dark rounded-xl mt-2 shadow-sm">
                  <span className="text-text-muted text-sm font-medium">Up next: <span className="text-white ml-1">{nextTask.label}</span></span>
                  <button
                    onClick={() => useProjectStore.getState().toggleTask(activeGoalId, nextTask.id)}
                    className="flex items-center gap-1.5 bg-background-dark text-white px-4 py-2 rounded-lg text-xs font-bold hover:bg-primary/20 hover:text-primary transition-all"
                  >
                    <Check size={14} /> Mark Done
                  </button>
                </div>
              )}
              {!nextTask && pendingTasks.length === 0 && goal?.tasks?.length > 0 && (
                <div className="px-6 py-3 bg-green-500/10 rounded-xl text-green-400 font-bold mt-2 shadow-sm">
                  All tasks complete! 🎉
                </div>
              )}
            </div>

            <div className="flex flex-col items-center gap-16">
              <div className={`text-[100px] md:text-[180px] font-black tabular-nums leading-none tracking-tighter select-none drop-shadow-2xl ${mode === 'break' ? 'text-green-400' : 'text-white'}`}>
                {formatTime(seconds)}
              </div>

              <div className="flex items-center gap-8">
                {isActive ? (
                  <button 
                    onClick={handlePauseRequest}
                    className="size-20 flex items-center justify-center rounded-full bg-surface-dark text-text-muted hover:text-white transition-all active:scale-[0.98] shadow-lg"
                  >
                    <Pause size={32} />
                  </button>
                ) : (
                  <button 
                    onClick={() => start(activeGoalId)}
                    className="size-24 flex items-center justify-center rounded-full bg-primary hover:bg-primary-darker text-background-dark transition-all active:scale-[0.98] shadow-xl shadow-primary/20"
                  >
                    <Play size={40} fill="currentColor" className="ml-2" />
                  </button>
                )}
                
                <button 
                  onClick={reset}
                  className="size-20 flex items-center justify-center rounded-full bg-transparent text-text-muted hover:text-white transition-all active:scale-[0.98]"
                  title="Reset Timer"
                >
                  <RotateCcw size={28} />
                </button>
              </div>
            </div>

            {/* Duration controls */}
            <div className="flex flex-col sm:flex-row gap-6 mt-4 p-6 bg-surface-dark rounded-3xl shadow-sm">
              <div className="flex items-center justify-between sm:justify-center gap-4">
                <span className="text-xs font-bold uppercase tracking-widest text-text-muted w-16 text-left sm:text-right">Focus</span>
                <div className="flex items-center gap-3">
                  <button onClick={() => setPomodoroMinutes(pomodoroMinutes - 5)} className="p-2 rounded-lg bg-background-dark text-text-muted hover:text-white transition-colors" aria-label="Decrease focus time"><Minus size={16} /></button>
                  <span className="text-white font-bold tabular-nums w-12 text-center text-lg">{pomodoroMinutes}m</span>
                  <button onClick={() => setPomodoroMinutes(pomodoroMinutes + 5)} className="p-2 rounded-lg bg-background-dark text-text-muted hover:text-white transition-colors" aria-label="Increase focus time"><Plus size={16} /></button>
                </div>
              </div>
              <div className="hidden sm:block w-px bg-border-dark h-8 self-center"></div>
              <div className="flex items-center justify-between sm:justify-center gap-4">
                <span className="text-xs font-bold uppercase tracking-widest text-text-muted w-16 text-left sm:text-right">Rest</span>
                <div className="flex items-center gap-3">
                  <button onClick={() => setBreakMinutes(breakMinutes - 5)} className="p-2 rounded-lg bg-background-dark text-text-muted hover:text-white transition-colors" aria-label="Decrease rest time"><Minus size={16} /></button>
                  <span className="text-white font-bold tabular-nums w-12 text-center text-lg">{breakMinutes}m</span>
                  <button onClick={() => setBreakMinutes(breakMinutes + 5)} className="p-2 rounded-lg bg-background-dark text-text-muted hover:text-white transition-colors" aria-label="Increase rest time"><Plus size={16} /></button>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
