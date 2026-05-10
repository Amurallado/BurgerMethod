"use client";

import React, { useEffect, useState } from 'react';
import { useTimerStore } from '@/lib/store';
import { supabase } from '@/lib/supabase';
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
        const { data } = await supabase
          .from('smart_goals')
          .select('*')
          .eq('id', activeGoalId)
          .single();
        if (data) setGoal(data);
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
    <div className="fixed inset-0 z-50 bg-base-100 flex flex-col items-center justify-center p-32 text-ink-900 overflow-hidden">
      {/* Background Ambience - Perpetual Motion */}
      <motion.div 
        animate={{ 
          scale: [1, 1.2, 1],
          opacity: [0.03, 0.08, 0.03] 
        }}
        transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
        className="absolute inset-0 pointer-events-none"
      >
        <div className="absolute top-1/4 left-1/4 w-[600px] h-[600px] bg-emerald-500 rounded-full blur-[160px]" />
        <div className="absolute bottom-1/4 right-1/4 w-[600px] h-[600px] bg-emerald-500 rounded-full blur-[160px]" />
      </motion.div>

      <button 
        onClick={reset}
        className="absolute top-32 right-32 p-16 rounded-full hover:bg-base-200 transition-all z-10"
      >
        <X size={32} className="text-ink-400 hover:text-ink-900" />
      </button>

      <AnimatePresence mode="wait">
        {isReflecting ? (
          <motion.div 
            key="reflect"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="flex flex-col items-center gap-64 max-w-2xl z-10"
          >
            <div className="flex flex-col items-center gap-16 text-center">
              <h2 className="text-5xl font-bold tracking-tighter">Breathe & Reflect</h2>
              <p className="text-ink-600 text-lg">What's the current friction?</p>
            </div>

            {resumeSuggestion ? (
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex flex-col items-center gap-32"
              >
                <div className="p-40 bg-accent-soft border border-accent/20 rounded-card text-center">
                  <p className="text-accent font-bold text-2xl tracking-tight">{resumeSuggestion}</p>
                </div>
                <div className="flex gap-16">
                  <button 
                    onClick={handleResume}
                    className="bg-ink-900 text-white px-48 py-20 rounded-pill font-bold hover:bg-accent transition-all hover:scale-105 active:scale-95"
                  >
                    Accept Micro-Step
                  </button>
                  <button 
                    onClick={() => setIsReflecting(false)}
                    className="bg-base-200 hover:bg-base-300 px-48 py-20 rounded-pill font-bold text-ink-600 transition-all"
                  >
                    Just a Break
                  </button>
                </div>
              </motion.div>
            ) : (
              <div className="grid grid-cols-2 gap-24">
                {reflectionOptions.map((opt, i) => (
                  <button
                    key={i}
                    onClick={() => handleReflectionSelect(opt.label)}
                    className="flex flex-col gap-16 p-32 bg-white border border-base-300 rounded-card hover:border-accent transition-all hover:shadow-xl hover:shadow-accent/5 text-left group"
                  >
                    <div className="text-accent group-hover:scale-110 transition-transform">{opt.icon}</div>
                    <div>
                      <div className="font-bold text-xl tracking-tight">{opt.label}</div>
                      <div className="text-ink-400 text-xs">{opt.detail}</div>
                    </div>
                  </button>
                ))}
              </div>
            )}

            {!resumeSuggestion && (
              <button 
                onClick={() => setIsReflecting(false)}
                className="text-ink-400 hover:text-ink-900 text-[10px] font-bold uppercase tracking-[0.2em] transition-colors mt-32"
              >
                Full break needed
              </button>
            )}
          </motion.div>
        ) : (
          <motion.div 
            key="timer"
            initial={{ opacity: 0, scale: 1.05 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.05 }}
            className="flex flex-col items-center gap-64 z-10"
          >
            <div className="flex flex-col items-center gap-16 text-center">
              <span className="text-accent font-bold tracking-[0.3em] uppercase text-[10px]">
                Deep Work Protocol
              </span>
              <h2 className="text-5xl md:text-7xl font-black max-w-3xl tracking-tighter leading-none">
                {goal?.s || 'Initializing...'}
              </h2>
            </div>

            <div className="flex flex-col items-center gap-64">
              <div className="text-[200px] md:text-[240px] font-black tabular-nums leading-none tracking-tighter text-ink-900 select-none">
                {formatTime(seconds)}
              </div>

              <div className="flex items-center gap-32">
                {isActive ? (
                  <button 
                    onClick={handlePauseRequest}
                    className="p-32 rounded-full bg-base-200 hover:bg-base-300 text-ink-400 hover:text-ink-900 transition-all hover:scale-105 active:scale-95 group"
                  >
                    <Pause size={48} />
                  </button>
                ) : (
                  <button 
                    onClick={() => start(activeGoalId)}
                    className="p-40 rounded-full bg-ink-900 text-white hover:bg-accent transition-all hover:scale-105 active:scale-95 shadow-2xl shadow-ink-900/20"
                  >
                    <Play size={56} fill="currentColor" />
                  </button>
                )}
                
                <button 
                  onClick={reset}
                  className="p-32 rounded-full text-ink-400 hover:text-ink-900 transition-all hover:scale-105 active:scale-95"
                >
                  <RotateCcw size={48} />
                </button>
              </div>
            </div>

            <div className="flex gap-24">
              <div className={`px-24 py-12 rounded-pill transition-all text-[10px] font-bold uppercase tracking-widest ${mode === 'pomodoro' ? 'bg-accent text-white' : 'text-ink-400 border border-base-300'}`}>
                Focus
              </div>
              <div className={`px-24 py-12 rounded-pill transition-all text-[10px] font-bold uppercase tracking-widest ${mode === 'break' ? 'bg-accent text-white' : 'text-ink-400 border border-base-300'}`}>
                Short Break
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
