"use client";

import React, { useState, use } from 'react';
import { useProjectStore } from '@/lib/project-store';
import { GoalManager } from '@/components/goals/GoalManager';
import { ProjectAnalytics } from '@/components/explorer/ProjectAnalytics';
import { ArrowLeft, Trash2, AlertTriangle } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';

interface ContextField {
  label: string;
  value: string | string[] | undefined;
}

function FieldSection({ label, value }: ContextField) {
  if (!value || (Array.isArray(value) && value.length === 0)) return null;

  const display = Array.isArray(value) ? value.join(', ') : value;

  return (
    <div className="flex flex-col gap-1.5">
      <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-neutral-500">
        {label}
      </span>
      <p className="text-sm text-neutral-300 leading-relaxed whitespace-pre-wrap">
        {display}
      </p>
    </div>
  );
}

export default function ProjectDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const project = useProjectStore((state) => state.getProject(id));
  const deleteProject = useProjectStore((state) => state.deleteProject);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const handleDelete = () => {
    deleteProject(id);
    router.push('/');
  };

  if (!project) {
    return (
      <main className="min-h-dvh bg-background text-foreground flex flex-col items-center justify-center gap-6 p-8">
        <h1 className="text-5xl font-bold text-white">404</h1>
        <p className="text-neutral-500 text-sm">Project not found.</p>
        <Link
          href="/"
          id="not-found-back"
          className="flex items-center gap-2 text-neutral-500 hover:text-white transition-all text-sm"
        >
          <ArrowLeft size={16} />
          Back to Dashboard
        </Link>
      </main>
    );
  }

  const contextFields: ContextField[] = [
    { label: 'Qué', value: project.context_que },
    { label: 'Por qué', value: project.context_porque },
    { label: 'Problem', value: project.problem },
    { label: 'Scope (What NOT to do)', value: project.scope_no_do },
    { label: 'Definition of Done', value: project.definition_of_done },
    { label: 'Tools', value: project.tools },
    { label: 'Next Action', value: project.next_action },
  ];

  return (
    <motion.main
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
      className="min-h-dvh bg-background text-foreground p-8 md:p-20 max-w-4xl mx-auto flex flex-col gap-12"
    >
      {/* Back link */}
      <Link
        href="/"
        id="detail-back"
        className="flex items-center gap-2 text-neutral-500 hover:text-white transition-all text-sm w-fit group"
      >
        <ArrowLeft size={16} className="group-hover:-translate-x-0.5 transition-transform" />
        Dashboard
      </Link>

      {/* Title */}
      <header className="flex flex-col gap-2 border-b border-border pb-10">
        <h1 className="text-5xl md:text-7xl font-bold leading-none tracking-tight text-white">
          {project.title}<span className="text-white/20">.</span>
        </h1>
        <p className="text-neutral-500 text-sm font-medium">
          Created {new Date(project.created_at).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
        </p>
      </header>

      {/* Context / Bun */}
      <section className="flex flex-col gap-3">
        <div className="flex items-center gap-4">
          <h2 className="text-[10px] font-bold tracking-[0.2em] uppercase text-neutral-500">
            Project Context
          </h2>
          <div className="h-px flex-1 bg-border" />
        </div>

        <div className="card p-8 flex flex-col gap-6">
          {contextFields.map((field) => (
            <FieldSection key={field.label} label={field.label} value={field.value} />
          ))}

          {contextFields.every((f) => !f.value || (Array.isArray(f.value) && f.value.length === 0)) && (
            <p className="text-neutral-600 text-sm italic">No context fields defined.</p>
          )}
        </div>
      </section>

      {/* Goals */}
      <section className="flex flex-col gap-3">
        <div className="flex items-center gap-4">
          <h2 className="text-[10px] font-bold tracking-[0.2em] uppercase text-neutral-500">
            Milestones
          </h2>
          <div className="h-px flex-1 bg-border" />
        </div>

        <GoalManager project={project} />
      </section>

      {/* Analytics & Export */}
      <ProjectAnalytics project={project} />

      {/* Danger zone */}
      <section className="flex flex-col gap-3 pt-4 border-t border-border">
        <h2 className="text-[10px] font-bold tracking-[0.2em] uppercase text-neutral-500">
          Danger Zone
        </h2>

        {!showDeleteConfirm ? (
          <button
            id="detail-delete-toggle"
            onClick={() => setShowDeleteConfirm(true)}
            className="flex items-center gap-2 bg-red-950/50 border border-red-900/50 text-red-400 hover:bg-red-900/30 px-4 py-2.5 rounded-sm text-[10px] font-bold uppercase tracking-widest transition-all active:scale-[0.98] w-fit"
          >
            <Trash2 size={14} />
            Delete Project
          </button>
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            className="card p-6 border-red-900/50 flex flex-col gap-4"
          >
            <div className="flex items-start gap-3">
              <AlertTriangle size={20} className="text-red-400 shrink-0 mt-0.5" />
              <div className="flex flex-col gap-1">
                <span className="text-sm font-bold text-red-400">Delete this project?</span>
                <span className="text-neutral-500 text-xs">
                  This will permanently remove "{project.title}" and all its goals and sessions. This action cannot be undone.
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2 pl-8">
              <button
                id="detail-delete-cancel"
                onClick={() => setShowDeleteConfirm(false)}
                className="px-4 py-2 rounded-sm text-[10px] font-bold uppercase tracking-widest text-neutral-500 hover:text-white border border-neutral-800 hover:border-white/20 transition-all"
              >
                Cancel
              </button>
              <button
                id="detail-delete-confirm"
                onClick={handleDelete}
                className="flex items-center gap-2 bg-red-950 border border-red-900/50 text-red-400 hover:bg-red-900/40 px-4 py-2 rounded-sm text-[10px] font-bold uppercase tracking-widest transition-all active:scale-[0.98]"
              >
                <Trash2 size={12} />
                Confirm Delete
              </button>
            </div>
          </motion.div>
        )}
      </section>
    </motion.main>
  );
}
