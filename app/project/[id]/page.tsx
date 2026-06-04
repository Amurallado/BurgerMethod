"use client";

import React, { useState, use } from 'react';
import { useProjectStore } from '@/lib/project-store';
import { GoalManager } from '@/components/goals/GoalManager';
import { ProjectAnalytics } from '@/components/explorer/ProjectAnalytics';
import { ArrowLeft, Trash2, AlertTriangle, LayoutGrid, CheckSquare, FolderOpen } from 'lucide-react';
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
      <span className="text-xs font-bold uppercase tracking-wider text-text-muted">
        {label}
      </span>
      <p className="text-sm text-gray-900 dark:text-white leading-relaxed whitespace-pre-wrap font-medium">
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
      <main className="min-h-dvh bg-background-light dark:bg-background-dark text-gray-900 dark:text-white flex flex-col items-center justify-center gap-6 p-8">
        <h1 className="text-5xl font-black text-gray-900 dark:text-white">404</h1>
        <p className="text-text-muted text-sm font-medium">Project not found.</p>
        <Link
          href="/"
          id="not-found-back"
          className="flex items-center gap-2 text-text-muted hover:text-primary transition-all text-sm font-bold"
        >
          <ArrowLeft size={16} />
          Back to Dashboard
        </Link>
      </main>
    );
  }

  const contextFields: ContextField[] = [
    { label: 'What to build', value: project.context_que },
    { label: 'Why does it matter', value: project.context_porque },
    { label: 'Core Problem', value: project.problem },
    { label: 'Out of Scope', value: project.scope_no_do },
    { label: 'Definition of Done', value: project.definition_of_done },
    { label: 'Tools', value: project.tools },
    { label: 'Next Action', value: project.next_action },
  ];

  return (
    <div className="flex h-screen w-full flex-row overflow-hidden bg-background-light dark:bg-background-dark">
      
      {/* Side Navigation (Simplified for detail view) */}
      <aside className="hidden lg:flex w-72 flex-col border-r border-border-light dark:border-border-dark bg-background-light dark:bg-background-dark p-6 h-full justify-between z-10 shrink-0">
        <div className="flex flex-col gap-8">
          <Link href="/" className="flex items-center gap-3">
            <div className="bg-primary aspect-square rounded-lg size-10 flex items-center justify-center text-background-dark">
              <LayoutGrid size={24} />
            </div>
            <h1 className="text-xl font-bold tracking-tight text-gray-900 dark:text-white">ProjectFlow</h1>
          </Link>
          
          <nav className="flex flex-col gap-2">
            <Link href="/" className="flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-black/5 dark:hover:bg-white/5 text-text-muted hover:text-gray-900 dark:hover:text-white transition-colors font-medium">
              <ArrowLeft size={20} /> Back to Dashboard
            </Link>
            <div className="my-4 h-px bg-border-light dark:border-border-dark" />
            <div className="flex items-center gap-3 px-4 py-3 rounded-xl bg-primary/10 text-primary font-medium">
              <FolderOpen size={20} /> Project Details
            </div>
          </nav>
        </div>
      </aside>

      <main className="flex-1 flex flex-col h-full overflow-y-auto relative">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
          className="p-8 md:p-12 lg:p-16 max-w-5xl mx-auto w-full flex flex-col gap-12"
        >
          {/* Mobile Back link */}
          <Link
            href="/"
            className="lg:hidden flex items-center gap-2 text-text-muted hover:text-gray-900 dark:hover:text-white transition-colors text-sm w-fit font-medium"
          >
            <ArrowLeft size={16} />
            Dashboard
          </Link>

          {/* Title */}
          <header className="flex flex-col gap-4 border-b border-border-light dark:border-border-dark pb-8">
            <div className="flex flex-col gap-2">
              <h1 className="text-4xl md:text-6xl font-black leading-tight tracking-tight text-gray-900 dark:text-white">
                {project.title}
              </h1>
              <div className="flex items-center gap-3 text-text-muted text-sm font-medium">
                <span className="flex items-center gap-1.5"><FolderOpen size={16} /> Created {new Date(project.created_at).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</span>
              </div>
            </div>
          </header>

          {/* Context */}
          <section className="flex flex-col gap-4">
            <div className="flex items-center gap-4 border-b border-border-light dark:border-border-dark pb-3">
              <h2 className="text-lg font-bold text-gray-900 dark:text-white">
                Project Context
              </h2>
            </div>

            <div className="card p-8 flex flex-col gap-8 bg-surface-light dark:bg-[#2a2721] border-border-light dark:border-[#3e382e]">
              {contextFields.map((field) => (
                <FieldSection key={field.label} label={field.label} value={field.value} />
              ))}

              {contextFields.every((f) => !f.value || (Array.isArray(f.value) && f.value.length === 0)) && (
                <p className="text-text-muted text-sm italic font-medium">No context fields defined.</p>
              )}
            </div>
          </section>

          {/* Goals */}
          <section className="flex flex-col gap-4">
            <div className="flex items-center gap-4 border-b border-border-light dark:border-border-dark pb-3">
              <h2 className="text-lg font-bold text-gray-900 dark:text-white flex items-center gap-2">
                <CheckSquare size={20} className="text-primary" /> Milestones & Tasks
              </h2>
            </div>

            <GoalManager project={project} />
          </section>

          {/* Analytics & Export */}
          <ProjectAnalytics project={project} />

          {/* Danger zone */}
          <section className="flex flex-col gap-4 pt-8 border-t border-border-light dark:border-border-dark mt-8">
            <h2 className="text-sm font-bold text-red-500 flex items-center gap-2">
               <AlertTriangle size={18} /> Danger Zone
            </h2>

            {!showDeleteConfirm ? (
              <button
                onClick={() => setShowDeleteConfirm(true)}
                className="flex items-center gap-2 bg-red-500/10 border border-red-500/20 text-red-500 hover:bg-red-500 hover:text-white px-5 py-3 rounded-lg text-sm font-bold transition-all active:scale-[0.98] w-fit"
              >
                <Trash2 size={16} />
                Delete Project
              </button>
            ) : (
              <motion.div
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-red-500/5 border border-red-500/20 p-6 rounded-xl flex flex-col gap-5"
              >
                <div className="flex items-start gap-4">
                  <div className="bg-red-500/10 p-2 rounded-lg text-red-500 shrink-0 mt-0.5">
                     <AlertTriangle size={24} />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <span className="text-base font-bold text-red-500">Permanently delete this project?</span>
                    <span className="text-text-muted text-sm font-medium">
                      This will remove "{project.title}" and all its milestones, tasks, and focus sessions. This action cannot be undone.
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-3 pl-14">
                  <button
                    onClick={() => setShowDeleteConfirm(false)}
                    className="px-5 py-2.5 rounded-lg text-sm font-bold text-text-muted hover:text-gray-900 dark:hover:text-white bg-surface-light dark:bg-surface-dark border border-border-light dark:border-border-dark transition-all"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleDelete}
                    className="flex items-center gap-2 bg-red-500 hover:bg-red-600 text-white px-5 py-2.5 rounded-lg text-sm font-bold transition-all active:scale-[0.98] shadow-sm shadow-red-500/20"
                  >
                    <Trash2 size={16} />
                    Confirm Delete
                  </button>
                </div>
              </motion.div>
            )}
          </section>
        </motion.div>
      </main>
    </div>
  );
}
