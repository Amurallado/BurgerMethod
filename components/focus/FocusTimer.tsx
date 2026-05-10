"use client";

import React, { useEffect, useState } from 'react';
import { useTimerStore } from '@/lib/store';
import { supabase } from '@/lib/supabase';
import { Play, Pause, RotateCcw, X, Brain, Battery, HelpCircle, BellOff } from 'lucide-react';
import { SmartGoal } from '@/lib/types';

export const FocusTimer: React.FC = () => {
  const { seconds, isActive, activeGoalId, mode, tick, pause, start, reset } = useTimerStore();
  const [goal, setGoal] = useState<SmartGoal | null>(null);
  const [isReflecting, setIsReflecting] = useState(false);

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
        const { data, error } = await supabase
          .from('smart_goals')
          .select('*')
          .eq('id', activeGoalId)
          .single();
        
        if (data) setGoal(data);
      }
    };
    fetchGoal();
  }, [activeGoalId]);

  // Session persistence
  useEffect(() => {
    if (seconds === 0 && isActive && mode === 'pomodoro' && activeGoalId) {
      const saveSession = async () => {
        await supabase.from('focus_sessions').insert({
          goal_id: activeGoalId,
          duration: 25, // Assuming 25m for pomodoro
        });
      };
      saveSession();
    }
  }, [seconds, isActive, mode, activeGoalId]);

  if (!activeGoalId) return null;

  const formatTime = (s: number) => {
    const mins = Math.floor(s / 60);
    const secs = s % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handlePauseRequest = () => {
    if (isActive) {
      setIsReflecting(true);
      pause();
    }
  };

  const handleResume = () => {
    setIsReflecting(false);
    start(activeGoalId);
  };

  const reflectionOptions = [
    { icon: <Brain size={24} />, label: "Resistance", detail: "It feels too big or scary." },
    { icon: <Battery size={24} />, label: "Fatigue", detail: "Mental energy is low." },
    { icon: <HelpCircle size={24} />, label: "Clarity", detail: "I don't know the next step." },
    { icon: <BellOff size={24} />, label: "External", detail: "Environment interrupted me." },
  ];

  return (
    <div className="fixed inset-0 z-50 bg-near-black flex flex-col items-center justify-center gap-128 p-32 text-white overflow-hidden">
      {/* Background Ambience */}
      <div className="absolute inset-0 opacity-5 pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-future-purple rounded-full blur-[128px]" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-future-purple rounded-full blur-[128px]" />
      </div>

      <button 
        onClick={reset}
        className="absolute top-32 right-32 p-16 rounded-full hover:bg-white/10 transition-all z-10"
      >
        <X size={32} className="text-white/20 hover:text-white" />
      </button>

      {isReflecting ? (
        <div className="flex flex-col items-center gap-64 max-w-2xl animate-in fade-in zoom-in duration-500 z-10">
          <div className="flex flex-col items-center gap-16 text-center">
            <h2 className="text-4xl font-bold tracking-tight">Pause and Reflect</h2>
            <p className="text-white/40 text-lg">What is currently in your way?</p>
          </div>

          <div className="grid grid-cols-2 gap-24">
            {reflectionOptions.map((opt, i) => (
              <button
                key={i}
                onClick={handleResume}
                className="flex flex-col gap-12 p-24 bg-white/5 border border-white/10 rounded-card hover:border-future-purple/50 transition-all hover:bg-white/10 text-left group"
              >
                <div className="text-future-purple group-hover:scale-110 transition-transform">{opt.icon}</div>
                <div>
                  <div className="font-bold text-lg">{opt.label}</div>
                  <div className="text-white/40 text-xs">{opt.detail}</div>
                </div>
              </button>
            ))}
          </div>

          <button 
            onClick={() => setIsReflecting(false)}
            className="text-white/20 hover:text-white text-sm font-bold uppercase tracking-widest transition-colors mt-32"
          >
            Actually, I need a true break
          </button>
        </div>
      ) : (
        <>
          <div className="flex flex-col items-center gap-16 text-center z-10">
            <span className="text-future-purple font-bold tracking-widest uppercase text-sm animate-pulse">
              Active Focus
            </span>
            <h2 className="text-5xl font-bold max-w-2xl tracking-tight">
              {goal?.s || 'Loading goal...'}
            </h2>
          </div>

          <div className="flex flex-col items-center gap-64 z-10">
            <div className="text-[180px] font-black tabular-nums leading-none tracking-tighter text-white">
              {formatTime(seconds)}
            </div>

            <div className="flex items-center gap-32">
              {isActive ? (
                <button 
                  onClick={handlePauseRequest}
                  className="p-32 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 transition-all hover:scale-105 active:scale-95 group"
                >
                  <Pause size={48} className="text-white/40 group-hover:text-white" />
                </button>
              ) : (
                <button 
                  onClick={() => start(activeGoalId)}
                  className="p-32 rounded-full bg-future-purple hover:bg-future-purple/80 transition-all hover:scale-105 active:scale-95 shadow-2xl shadow-future-purple/40"
                >
                  <Play size={48} fill="currentColor" />
                </button>
              )}
              
              <button 
                onClick={reset}
                className="p-32 rounded-full bg-white/5 hover:bg-white/10 transition-all hover:scale-105 active:scale-95 text-white/20 hover:text-white"
              >
                <RotateCcw size={48} />
              </button>
            </div>
          </div>

          <div className="flex gap-24 z-10">
            <div className={`px-24 py-12 rounded-pill transition-all ${mode === 'pomodoro' ? 'bg-future-purple/10 text-future-purple font-bold border border-future-purple/30' : 'text-white/20'}`}>
              Pomodoro
            </div>
            <div className={`px-24 py-12 rounded-pill transition-all ${mode === 'break' ? 'bg-future-purple/10 text-future-purple font-bold border border-future-purple/30' : 'text-white/20'}`}>
              Short Break
            </div>
          </div>
        </>
      )}
    </div>
  );
};
