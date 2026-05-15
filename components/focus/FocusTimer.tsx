"use client";

import React, { useEffect, useState } from 'react';
import { useTimerStore } from '@/lib/store';
import pb from '@/lib/pocketbase';
import { Play, Pause, RotateCcw, X, Brain, Battery, HelpCircle, BellOff } from 'lucide-react';
import { SmartGoal } from '@/lib/types';
import { motion, AnimatePresence } from 'framer-motion';

export const FocusTimer: React.FC = () => {
  const { seconds, isActive, activeGoalId, mode, tick, pause, start, reset } = useTimerStore();
  const [goal, setGoal] = useState<SmartGoal | null>(null);
  const [isReflecting, setIsReflecting] = useState(false);
  const [resumeSuggestion, setResumeSuggestion] = useState<string | null>(null);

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
    const fetchGoal = async () => {
      if (activeGoalId) {
        try {
          const record = await pb.collection('smart_goals').getOne(activeGoalId);
          if (record) setGoal({
            id: record.id,
            s: record.s,
            status: record.status
          } as any);
        } catch (error) {
          console.error("Error fetching goal:", error);
        }
      }
    };
    fetchGoal();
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
        className="absolute top-32 right-32 p-16 rounded-sm hover:bg-neutral-900 transition-all z-10"
      >
        <X size={24} className="text-neutral-500 hover:text-white" />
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
              <h2 className="text-4xl font-bold tracking-tight">Friction Detected</h2>
              <p className="text-neutral-500 text-lg">Why did we stop?</p>
            </div>

            {resumeSuggestion ? (
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex flex-col items-center gap-24"
              >
                <div className="p-32 bg-neutral-900 border border-neutral-800 rounded-sm text-center">
                  <p className="text-white font-bold text-xl tracking-tight">{resumeSuggestion}</p>
                </div>
                <div className="flex gap-12">
                  <button 
                    onClick={handleResume}
                    className="bg-white text-black px-32 py-12 rounded-sm font-bold hover:bg-neutral-200 transition-all active:scale-[0.98]"
                  >
                    Accept Micro-Step
                  </button>
                  <button 
                    onClick={() => setIsReflecting(false)}
                    className="bg-neutral-900 hover:bg-neutral-800 border border-neutral-800 px-32 py-12 rounded-sm font-bold text-neutral-400 transition-all"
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
                    className="flex flex-col gap-12 p-24 bg-neutral-900 border border-neutral-800 rounded-sm hover:border-white/20 transition-all text-left group"
                  >
                    <div className="text-white group-hover:scale-105 transition-transform">{opt.icon}</div>
                    <div>
                      <div className="font-bold text-lg tracking-tight text-white">{opt.label}</div>
                      <div className="text-neutral-500 text-[10px] uppercase tracking-wider">{opt.detail}</div>
                    </div>
                  </button>
                ))}
              </div>
            )}

            {!resumeSuggestion && (
              <button 
                onClick={() => setIsReflecting(false)}
                className="text-neutral-600 hover:text-white text-[10px] font-bold uppercase tracking-widest transition-colors mt-16"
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
              <span className="text-neutral-500 font-bold tracking-[0.2em] uppercase text-[10px]">
                Deep Work Loop
              </span>
              <h2 className="text-4xl md:text-5xl font-bold max-w-2xl tracking-tight leading-none text-white">
                {goal?.s || 'Thinking...'}
              </h2>
            </div>

            <div className="flex flex-col items-center gap-48">
              <div className="text-[140px] md:text-[200px] font-bold tabular-nums leading-none tracking-tighter text-white select-none">
                {formatTime(seconds)}
              </div>

              <div className="flex items-center gap-24">
                {isActive ? (
                  <button 
                    onClick={handlePauseRequest}
                    className="p-24 rounded-full bg-neutral-900 border border-neutral-800 hover:text-white text-neutral-500 transition-all active:scale-[0.98] group"
                  >
                    <Pause size={40} />
                  </button>
                ) : (
                  <button 
                    onClick={() => start(activeGoalId)}
                    className="p-32 rounded-full bg-white text-black hover:bg-neutral-200 transition-all active:scale-[0.98] shadow-2xl shadow-white/5"
                  >
                    <Play size={48} fill="currentColor" />
                  </button>
                )}
                
                <button 
                  onClick={reset}
                  className="p-24 rounded-full text-neutral-600 hover:text-white transition-all active:scale-[0.98]"
                >
                  <RotateCcw size={40} />
                </button>
              </div>
            </div>

            <div className="flex gap-16">
              <div className={`px-16 py-6 rounded-sm text-[10px] font-bold uppercase tracking-widest transition-all ${mode === 'pomodoro' ? 'bg-white text-black' : 'text-neutral-600 border border-neutral-800'}`}>
                Focus
              </div>
              <div className={`px-16 py-6 rounded-sm text-[10px] font-bold uppercase tracking-widest transition-all ${mode === 'break' ? 'bg-white text-black' : 'text-neutral-600 border border-neutral-800'}`}>
                Rest
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
