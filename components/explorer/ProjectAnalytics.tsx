"use client";

import React, { useState } from 'react';
import { Project } from '@/lib/types';
import { useProjectStore } from '@/lib/project-store';
import { formatObsidian } from '@/lib/exporters';
import { motion } from 'framer-motion';
import { Database, FileText, Printer, TrendingUp, Clock } from 'lucide-react';
import jsPDF from 'jspdf';

interface ProjectAnalyticsProps {
  project: Project;
}

export const ProjectAnalytics: React.FC<ProjectAnalyticsProps> = ({ project }) => {
  const sessions = useProjectStore((s) => s.getSessionsByGoalIds(project.smart_goals?.map(g => g.id) || []));
  const [exporting, setExporting] = useState<string | null>(null);

  // Group sessions by day
  const sessionsByDay = sessions.reduce((acc, session) => {
    const date = new Date(session.completed_at).toLocaleDateString();
    if (!acc[date]) acc[date] = 0;
    acc[date] += session.duration;
    return acc;
  }, {} as Record<string, number>);

  const chartData = Object.entries(sessionsByDay)
    .map(([date, duration]) => ({ date, duration: Math.round(duration / 60) }))
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
    .slice(-7); // Last 7 active days

  const maxDuration = Math.max(...chartData.map(d => d.duration), 1);

  const handleExportJSON = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(project, null, 2));
    const a = document.createElement('a');
    a.href = dataStr;
    a.download = `burger-project-${project.id}.json`;
    a.click();
  };

  const handleExportMarkdown = () => {
    const md = formatObsidian(project, project.smart_goals || [], sessions);
    const dataStr = "data:text/markdown;charset=utf-8," + encodeURIComponent(md);
    const a = document.createElement('a');
    a.href = dataStr;
    a.download = `burger-project-${project.title.replace(/\s+/g, '-').toLowerCase()}.md`;
    a.click();
  };

  const handleExportPDF = () => {
    setExporting('pdf');
    setTimeout(() => {
      const doc = new jsPDF();
      doc.setFont("helvetica", "bold");
      doc.setFontSize(22);
      doc.text(project.title, 20, 20);
      
      doc.setFontSize(12);
      doc.setFont("helvetica", "normal");
      doc.text(`Context: ${project.context_que || 'N/A'}`, 20, 35);
      
      doc.setFont("helvetica", "bold");
      doc.text("SMART Goals:", 20, 50);
      
      doc.setFont("helvetica", "normal");
      let y = 60;
      (project.smart_goals || []).forEach((goal, i) => {
        doc.text(`${i + 1}. [${goal.status}] ${goal.s}`, 20, y);
        y += 10;
      });

      doc.save(`burger-project-${project.title.replace(/\s+/g, '-').toLowerCase()}.pdf`);
      setExporting(null);
    }, 500);
  };

  return (
    <div className="flex flex-col gap-12 mt-12 mb-24 relative">
      <div className="absolute -left-8 top-0 w-4 h-full bg-neutral-900 opacity-20 pointer-events-none" />
      
      {/* Brutalist Header */}
      <div className="flex items-end justify-between border-b-4 border-meat pb-4">
        <h2 className="text-6xl md:text-8xl font-black tracking-tighter text-meat uppercase leading-[0.8]">
          Data<br/><span className="text-lettuce">&</span> Flow
        </h2>
        <TrendingUp size={48} className="text-tomato mb-2" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Analytics Section */}
        <div className="bg-bun-100 border-4 border-meat p-8 shadow-[8px_8px_0px_0px_#450101] relative overflow-hidden group">
          <div className="absolute -right-12 -top-12 w-48 h-48 bg-bun-300 rounded-full blur-3xl opacity-50 group-hover:bg-tomato-100 transition-colors" />
          
          <h3 className="text-2xl font-black uppercase tracking-widest text-meat mb-8 flex items-center gap-3">
            <Clock className="text-tomato" /> History (Mins)
          </h3>
          
          {chartData.length > 0 ? (
            <div className="flex items-end gap-3 h-48 mt-8 border-b-2 border-meat/20 pb-2">
              {chartData.map((d, i) => {
                const height = (d.duration / maxDuration) * 100;
                return (
                  <div key={i} className="flex-1 flex flex-col items-center gap-2 relative group/bar">
                    <motion.div 
                      initial={{ height: 0 }}
                      whileInView={{ height: `${height}%` }}
                      transition={{ type: 'spring', bounce: 0.4, delay: i * 0.1 }}
                      className="w-full bg-lettuce border-2 border-meat relative shadow-[2px_2px_0px_0px_#450101] hover:bg-tomato transition-colors"
                    >
                      <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-meat text-bun-50 text-[10px] font-bold px-2 py-1 rounded-sm opacity-0 group-hover/bar:opacity-100 transition-opacity whitespace-nowrap z-10">
                        {d.duration} mins
                      </div>
                    </motion.div>
                    <span className="text-[9px] font-bold text-meat-300 uppercase rotate-[-45deg] origin-top-left mt-2">
                      {new Date(d.date).toLocaleDateString(undefined, { weekday: 'short' })}
                    </span>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="h-48 flex items-center justify-center text-meat-300 font-bold uppercase tracking-widest text-sm border-2 border-dashed border-meat/20">
              No Focus Sessions Yet
            </div>
          )}
        </div>

        {/* Exporters Section */}
        <div className="flex flex-col gap-4">
          <button
            onClick={handleExportJSON}
            className="group flex items-center justify-between bg-meat text-bun-50 p-6 border-4 border-meat hover:bg-bun-50 hover:text-meat shadow-[8px_8px_0px_0px_#450101] hover:translate-x-1 hover:translate-y-1 hover:shadow-[4px_4px_0px_0px_#450101] transition-all"
          >
            <div className="flex flex-col items-start text-left">
              <span className="text-3xl font-black uppercase tracking-tight">JSON</span>
              <span className="text-[10px] font-bold uppercase tracking-widest opacity-70">Raw backup schema</span>
            </div>
            <Database size={32} className="group-hover:scale-110 transition-transform" />
          </button>

          <button
            onClick={handleExportMarkdown}
            className="group flex items-center justify-between bg-lettuce text-meat-900 p-6 border-4 border-meat hover:bg-bun-50 hover:text-meat shadow-[8px_8px_0px_0px_#450101] hover:translate-x-1 hover:translate-y-1 hover:shadow-[4px_4px_0px_0px_#450101] transition-all"
          >
            <div className="flex flex-col items-start text-left">
              <span className="text-3xl font-black uppercase tracking-tight">Markdown</span>
              <span className="text-[10px] font-bold uppercase tracking-widest opacity-70">Obsidian PARA format</span>
            </div>
            <FileText size={32} className="group-hover:scale-110 transition-transform" />
          </button>

          <button
            onClick={handleExportPDF}
            disabled={exporting === 'pdf'}
            className="group flex items-center justify-between bg-tomato text-white p-6 border-4 border-meat hover:bg-bun-50 hover:text-meat shadow-[8px_8px_0px_0px_#450101] hover:translate-x-1 hover:translate-y-1 hover:shadow-[4px_4px_0px_0px_#450101] transition-all disabled:opacity-50"
          >
            <div className="flex flex-col items-start text-left">
              <span className="text-3xl font-black uppercase tracking-tight">
                {exporting === 'pdf' ? 'Generating...' : 'PDF Print'}
              </span>
              <span className="text-[10px] font-bold uppercase tracking-widest opacity-70">Client-ready report</span>
            </div>
            <Printer size={32} className="group-hover:scale-110 transition-transform" />
          </button>
        </div>
      </div>
    </div>
  );
};
