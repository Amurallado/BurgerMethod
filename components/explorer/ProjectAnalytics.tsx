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
  const allSessions = useProjectStore((s) => s.sessions);
  const goalIds = project.smart_goals?.map(g => g.id) || [];
  const sessions = allSessions
    .filter(s => goalIds.includes(s.goal_id))
    .sort((a, b) => new Date(b.completed_at).getTime() - new Date(a.completed_at).getTime());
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
    a.download = `burgermethod-${project.id}.json`;
    a.click();
  };

  const handleExportMarkdown = () => {
    const md = formatObsidian(project, project.smart_goals || [], sessions);
    const dataStr = "data:text/markdown;charset=utf-8," + encodeURIComponent(md);
    const a = document.createElement('a');
    a.href = dataStr;
    a.download = `burgermethod-${project.title.replace(/\s+/g, '-').toLowerCase()}.md`;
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

      doc.save(`burgermethod-${project.title.replace(/\s+/g, '-').toLowerCase()}.pdf`);
      setExporting(null);
    }, 500);
  };

  return (
    <div className="flex flex-col gap-6 mt-8">
      <div className="flex items-center gap-4 pb-4">
         <div className="bg-primary/10 text-primary p-3 rounded-2xl">
            <BarChart3 size={24} />
         </div>
        <h2 className="text-2xl font-black tracking-tight text-gray-900 dark:text-white">
          Data & Insights
        </h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <button
          onClick={handleExportJSON}
          className="group flex flex-col items-start gap-4 bg-black/5 dark:bg-white/5 p-8 rounded-3xl hover:bg-black/10 dark:hover:bg-white/10 transition-all shadow-sm"
        >
          <Database size={32} className="text-text-muted group-hover:text-primary transition-colors" />
          <div className="flex flex-col items-start text-left">
            <span className="text-xl font-black text-gray-900 dark:text-white group-hover:text-primary transition-colors">JSON Backup</span>
            <span className="text-sm font-medium text-text-muted mt-1">Raw data schema</span>
          </div>
        </button>

        <button
          onClick={handleExportMarkdown}
          className="group flex flex-col items-start gap-4 bg-black/5 dark:bg-white/5 p-8 rounded-3xl hover:bg-black/10 dark:hover:bg-white/10 transition-all shadow-sm"
        >
          <FileText size={32} className="text-text-muted group-hover:text-primary transition-colors" />
          <div className="flex flex-col items-start text-left">
            <span className="text-xl font-black text-gray-900 dark:text-white group-hover:text-primary transition-colors">Markdown</span>
            <span className="text-sm font-medium text-text-muted mt-1">Obsidian format</span>
          </div>
        </button>

        <button
          onClick={handleExportPDF}
          disabled={exporting === 'pdf'}
          className="group flex flex-col items-start gap-4 bg-black/5 dark:bg-white/5 p-8 rounded-3xl hover:bg-black/10 dark:hover:bg-white/10 transition-all shadow-sm disabled:opacity-50"
        >
          <Printer size={32} className="text-text-muted group-hover:text-primary transition-colors" />
          <div className="flex flex-col items-start text-left">
            <span className="text-xl font-black text-gray-900 dark:text-white group-hover:text-primary transition-colors">
              {exporting === 'pdf' ? 'Generating...' : 'PDF Report'}
            </span>
            <span className="text-sm font-medium text-text-muted mt-1">Client-ready summary</span>
          </div>
        </button>
      </div>
    </div>
  );
};
