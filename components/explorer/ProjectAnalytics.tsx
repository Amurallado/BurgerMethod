"use client";

import React, { useState } from 'react';
import { Project } from '@/lib/types';
import { useProjectStore } from '@/lib/project-store';
import { formatObsidian } from '@/lib/exporters';
import { motion } from 'framer-motion';
import { Database, FileText, Printer, Clock, BarChart3 } from 'lucide-react';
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
    a.download = `projectflow-${project.id}.json`;
    a.click();
  };

  const handleExportMarkdown = () => {
    const md = formatObsidian(project, project.smart_goals || [], sessions);
    const dataStr = "data:text/markdown;charset=utf-8," + encodeURIComponent(md);
    const a = document.createElement('a');
    a.href = dataStr;
    a.download = `projectflow-${project.title.replace(/\s+/g, '-').toLowerCase()}.md`;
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

      doc.save(`projectflow-${project.title.replace(/\s+/g, '-').toLowerCase()}.pdf`);
      setExporting(null);
    }, 500);
  };

  return (
    <div className="flex flex-col gap-6 mt-8">
      <div className="flex items-center gap-4 border-b border-border-light dark:border-border-dark pb-4">
         <div className="bg-primary/10 text-primary p-2 rounded-lg">
            <BarChart3 size={24} />
         </div>
        <h2 className="text-2xl font-bold tracking-tight text-gray-900 dark:text-white">
          Data & Insights
        </h2>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Analytics Section */}
        <div className="card p-6 flex flex-col gap-6 relative overflow-hidden group">
          <div className="absolute -right-12 -top-12 w-48 h-48 bg-primary/10 rounded-full blur-3xl opacity-50 transition-colors pointer-events-none" />
          
          <h3 className="text-lg font-bold text-gray-900 dark:text-white flex items-center gap-2">
            <Clock className="text-primary" size={18} /> Focus History (Mins)
          </h3>
          
          {chartData.length > 0 ? (
            <div className="flex items-end gap-3 h-48 mt-4 border-b border-border-light dark:border-border-dark pb-2 z-10">
              {chartData.map((d, i) => {
                const height = (d.duration / maxDuration) * 100;
                return (
                  <div key={i} className="flex-1 flex flex-col items-center gap-2 relative group/bar">
                    <motion.div 
                      initial={{ height: 0 }}
                      whileInView={{ height: `${height}%` }}
                      transition={{ type: 'spring', bounce: 0.4, delay: i * 0.1 }}
                      className="w-full bg-primary/80 relative rounded-t-sm hover:bg-primary transition-colors"
                    >
                      <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-gray-900 text-white dark:bg-white dark:text-gray-900 text-xs font-bold px-2 py-1 rounded shadow-sm opacity-0 group-hover/bar:opacity-100 transition-opacity whitespace-nowrap z-10 pointer-events-none">
                        {d.duration}m
                      </div>
                    </motion.div>
                    <span className="text-xs font-medium text-text-muted mt-1 truncate max-w-full">
                      {new Date(d.date).toLocaleDateString(undefined, { weekday: 'short' })}
                    </span>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="h-48 flex items-center justify-center text-text-muted text-sm border-2 border-dashed border-border-light dark:border-border-dark rounded-xl">
              No focus sessions yet
            </div>
          )}
        </div>

        {/* Exporters Section */}
        <div className="flex flex-col gap-4">
          <button
            onClick={handleExportJSON}
            className="group flex items-center justify-between bg-surface-light dark:bg-surface-dark p-5 border border-border-light dark:border-border-dark rounded-xl hover:border-primary transition-all shadow-sm"
          >
            <div className="flex flex-col items-start text-left">
              <span className="text-lg font-bold text-gray-900 dark:text-white group-hover:text-primary transition-colors">JSON Backup</span>
              <span className="text-sm font-medium text-text-muted">Raw data schema</span>
            </div>
            <Database size={24} className="text-text-muted group-hover:text-primary transition-colors" />
          </button>

          <button
            onClick={handleExportMarkdown}
            className="group flex items-center justify-between bg-surface-light dark:bg-surface-dark p-5 border border-border-light dark:border-border-dark rounded-xl hover:border-primary transition-all shadow-sm"
          >
            <div className="flex flex-col items-start text-left">
              <span className="text-lg font-bold text-gray-900 dark:text-white group-hover:text-primary transition-colors">Markdown</span>
              <span className="text-sm font-medium text-text-muted">Obsidian PARA format</span>
            </div>
            <FileText size={24} className="text-text-muted group-hover:text-primary transition-colors" />
          </button>

          <button
            onClick={handleExportPDF}
            disabled={exporting === 'pdf'}
            className="group flex items-center justify-between bg-surface-light dark:bg-surface-dark p-5 border border-border-light dark:border-border-dark rounded-xl hover:border-primary transition-all shadow-sm disabled:opacity-50"
          >
            <div className="flex flex-col items-start text-left">
              <span className="text-lg font-bold text-gray-900 dark:text-white group-hover:text-primary transition-colors">
                {exporting === 'pdf' ? 'Generating...' : 'PDF Report'}
              </span>
              <span className="text-sm font-medium text-text-muted">Client-ready summary</span>
            </div>
            <Printer size={24} className="text-text-muted group-hover:text-primary transition-colors" />
          </button>
        </div>
      </div>
    </div>
  );
};
