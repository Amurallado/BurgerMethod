"use client";

import React from 'react';
import { Project } from '@/lib/types';

interface EcosystemViewProps {
  projects: Project[];
  activeDays: number;
  effortDensity: number;
}

export const EcosystemView: React.FC<EcosystemViewProps> = ({ projects, activeDays, effortDensity }) => {
  return (
    <div className="bg-white/5 p-32 rounded-card border border-white/10 flex flex-col gap-32">
      <div className="flex flex-col gap-8">
        <h3 className="text-xl font-bold tracking-tight text-white/80 uppercase">The Forest</h3>
        <p className="text-white/40 text-xs italic">Every project a tree. Every minute a growth.</p>
      </div>

      <div className="flex items-end justify-center gap-16 h-48 border-b border-white/5 pb-4 px-16">
        {projects.length > 0 ? (
          projects.map((p) => {
            const sessions = p.smart_goals?.flatMap((g: any) => g.focus_sessions || []) || [];
            const totalMins = sessions.reduce((acc: number, s: any) => acc + s.duration, 0);
            // 300 mins = full height (48px / 12rem relative)
            const heightPercentage = Math.min(100, (totalMins / 300) * 100);
            
            return (
              <div key={p.id} className="group relative flex flex-col items-center">
                <div 
                  className="w-8 bg-future-purple rounded-t-full transition-all duration-1000 ease-out"
                  style={{ height: `${Math.max(10, heightPercentage)}%` }}
                />
                <div className="h-4 w-[2px] bg-future-purple/20" /> {/* Trunk anchor */}
                
                <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-8 bg-near-black border border-white/10 px-12 py-6 rounded-pill opacity-0 group-hover:opacity-100 text-[10px] font-bold whitespace-nowrap z-10 transition-all pointer-events-none">
                  {p.title}: <span className="text-future-purple">{totalMins}m</span>
                </div>
              </div>
            );
          })
        ) : (
          <div className="text-white/10 text-xs italic pb-16">Waiting for the first sprout...</div>
        )}
      </div>
      
      <div className="grid grid-cols-2 gap-32 text-center pt-8 border-t border-white/5">
        <div>
          <span className="text-white/40 text-[10px] uppercase tracking-widest font-bold block mb-4">Resilience</span>
          <span className="text-3xl font-black text-white tracking-tighter">
            {activeDays} <span className="text-future-purple text-sm uppercase">Days</span>
          </span>
          <p className="text-[10px] text-white/20 mt-4 italic">Total Focus Days</p>
        </div>
        <div>
          <span className="text-white/40 text-[10px] uppercase tracking-widest font-bold block mb-4">Vitality</span>
          <span className="text-3xl font-black text-white tracking-tighter">
            {effortDensity}<span className="text-future-purple text-sm uppercase">m/d</span>
          </span>
          <p className="text-[10px] text-white/20 mt-4 italic">Average Effort</p>
        </div>
      </div>
    </div>
  );
};
