"use client";

import React, { useState, use, useEffect } from 'react';
import { useProjectStore } from '@/lib/project-store';
import { GoalManager } from '@/components/goals/GoalManager';
import { ProjectAnalytics } from '@/components/explorer/ProjectAnalytics';
import { ArrowLeft, Trash2, AlertTriangle, LayoutGrid, CheckSquare, FolderOpen } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';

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

  const [activeTab, setActiveTab] = useState<'foundation' | 'strategy' | 'execution' | 'analytics'>('foundation');
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return null; // Prevent hydration mismatch
  }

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

  const tabs = [
    { id: 'foundation', label: '🍞 The Bun' },
    { id: 'strategy', label: '🧀 The Cheese' },
    { id: 'execution', label: '🧅 The Onion' },
    { id: 'analytics', label: '🍅 The Tomato' },
  ] as const;

  const foundationFields: ContextField[] = [
    { label: 'What to build', value: project.context_que },
    { label: 'Why does it matter', value: project.context_porque },
    { label: 'Core Problem', value: project.problem },
  ];

  const strategyFields: ContextField[] = [
    { label: 'Out of Scope', value: project.scope_no_do },
    { label: 'Definition of Done', value: project.definition_of_done },
    { label: 'Tools', value: project.tools },
  ];

  return (
    <div className="flex h-screen w-full flex-col overflow-hidden bg-background-light dark:bg-background-dark">
      
      {/* Top Central Navigation */}
      <header className="shrink-0 h-16 bg-surface-light dark:bg-[#1a1814] z-50 flex items-center justify-between px-4 sm:px-8 shadow-sm">
        <div className="w-1/4 flex items-center">
          <Link href="/" className="flex items-center gap-2 text-text-muted hover:text-gray-900 dark:hover:text-white transition-colors font-medium text-sm">
            <ArrowLeft size={16} />
            <span className="hidden sm:inline font-bold">Dashboard</span>
          </Link>
        </div>

        <nav className="flex-1 flex justify-center">
          <div className="flex items-center bg-black/5 dark:bg-white/5 rounded-full p-1 shadow-sm">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`relative px-4 sm:px-6 py-2 text-xs sm:text-sm font-bold rounded-full transition-all ${
                  activeTab === tab.id ? 'text-primary dark:text-background-dark' : 'text-text-muted hover:text-gray-900 dark:hover:text-white'
                }`}
              >
                {activeTab === tab.id && (
                  <motion.div
                    layoutId="activeTabIndicator"
                    className="absolute inset-0 bg-white dark:bg-primary rounded-full z-0 shadow-sm"
                    transition={{ type: "spring", stiffness: 400, damping: 30 }}
                  />
                )}
                <span className="relative z-10">{tab.label}</span>
              </button>
            ))}
          </div>
        </nav>

        <div className="w-1/4 flex justify-end">
          <button
            onClick={() => setShowDeleteConfirm(true)}
            className="flex items-center gap-2 text-text-muted hover:text-red-500 hover:bg-red-500/10 px-3 py-1.5 rounded-full transition-colors text-sm font-bold"
          >
            <Trash2 size={16} />
            <span className="hidden sm:inline">Delete</span>
          </button>
        </div>
      </header>

      <main className="flex-1 overflow-y-auto relative p-6 md:p-12 lg:p-16">
        <div className="max-w-4xl mx-auto w-full flex flex-col gap-12 pb-24">
          
          {/* Title Header */}
          <header className="flex flex-col gap-4">
            <h1 className="text-4xl md:text-6xl font-black leading-tight tracking-tight text-gray-900 dark:text-white">
              {project.title}
            </h1>
            <div className="flex items-center gap-3 text-text-muted text-sm font-medium">
              <span className="flex items-center gap-1.5 bg-black/5 dark:bg-white/5 px-3 py-1 rounded-full">
                <FolderOpen size={16} /> 
                Created {new Date(project.created_at).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
              </span>
            </div>
          </header>

          {/* Delete Confirmation Modal (Absolute overlay) */}
          <AnimatePresence>
            {showDeleteConfirm && (
              <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="absolute top-8 right-8 z-50 bg-background-light dark:bg-[#1a1814] p-6 rounded-2xl shadow-2xl flex flex-col gap-5 max-w-sm ring-1 ring-black/5 dark:ring-white/5"
              >
                <div className="flex items-start gap-4">
                  <div className="bg-red-500/10 p-2 rounded-lg text-red-500 shrink-0 mt-0.5">
                     <AlertTriangle size={24} />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <span className="text-base font-bold text-red-500">Trash the Burger?</span>
                    <span className="text-text-muted text-sm font-medium leading-relaxed">
                      This removes "{project.title}" and all its goals permanently.
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-3 w-full">
                  <button
                    onClick={() => setShowDeleteConfirm(false)}
                    className="flex-1 py-2.5 rounded-xl text-sm font-bold text-gray-900 dark:text-white hover:bg-black/5 dark:hover:bg-white/5 transition-all"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleDelete}
                    className="flex-1 bg-red-500 hover:bg-red-600 text-white py-2.5 rounded-xl text-sm font-bold transition-all shadow-sm shadow-red-500/20"
                  >
                    Confirm
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Tab Content */}
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.2 }}
              className="flex flex-col gap-10"
            >
              {activeTab === 'foundation' && (
                <section className="flex flex-col gap-8">
                  <div className="flex flex-col gap-1">
                    <h2 className="text-2xl font-black text-gray-900 dark:text-white">🍞 The Bun</h2>
                    <p className="text-text-muted text-sm font-medium">Vision, context, and the core problem holding it together.</p>
                  </div>
                  <div className="card p-8 md:p-10 flex flex-col gap-8 bg-surface-light dark:bg-[#1a1814] rounded-3xl shadow-sm">
                    {foundationFields.map((field) => (
                      <FieldSection key={field.label} label={field.label} value={field.value} />
                    ))}
                    {foundationFields.every((f) => !f.value || (Array.isArray(f.value) && f.value.length === 0)) && (
                      <p className="text-text-muted text-sm italic font-medium">No bun baked yet.</p>
                    )}
                  </div>
                </section>
              )}

              {activeTab === 'strategy' && (
                <section className="flex flex-col gap-8">
                  <div className="flex flex-col gap-1">
                    <h2 className="text-2xl font-black text-gray-900 dark:text-white">🧀 The Cheese</h2>
                    <p className="text-text-muted text-sm font-medium">Constraints, scope, and the definition of done. The core.</p>
                  </div>
                  <div className="card p-8 md:p-10 flex flex-col gap-8 bg-surface-light dark:bg-[#1a1814] rounded-3xl shadow-sm">
                    {strategyFields.map((field) => (
                      <FieldSection key={field.label} label={field.label} value={field.value} />
                    ))}
                    {strategyFields.every((f) => !f.value || (Array.isArray(f.value) && f.value.length === 0)) && (
                      <p className="text-text-muted text-sm italic font-medium">No cheese on the burger.</p>
                    )}
                  </div>
                </section>
              )}

              {activeTab === 'execution' && (
                <section className="flex flex-col gap-10">
                  <div className="flex flex-col gap-6">
                    <div className="flex flex-col gap-1">
                      <h2 className="text-2xl font-black text-gray-900 dark:text-white">Next Action</h2>
                      <p className="text-text-muted text-sm font-medium">The absolute smallest next bite.</p>
                    </div>
                    {project.next_action ? (
                       <div className="p-6 bg-primary/10 rounded-2xl">
                         <p className="text-primary font-bold text-lg">{project.next_action}</p>
                       </div>
                    ) : (
                       <p className="text-text-muted text-sm italic">No next action defined.</p>
                    )}
                  </div>

                  <div className="flex flex-col gap-6">
                    <div className="flex flex-col gap-1">
                      <h2 className="text-2xl font-black text-gray-900 dark:text-white">🧅 The Onion</h2>
                      <p className="text-text-muted text-sm font-medium">Layers of SMART goals and micro-tasks.</p>
                    </div>
                    <GoalManager project={project} />
                  </div>
                </section>
              )}

              {activeTab === 'analytics' && (
                <section className="flex flex-col gap-8">
                  <div className="flex flex-col gap-1">
                    <h2 className="text-2xl font-black text-gray-900 dark:text-white">🍅 The Tomato</h2>
                    <p className="text-text-muted text-sm font-medium">Focus sessions and time distribution.</p>
                  </div>
                  <ProjectAnalytics project={project} />
                </section>
              )}

            </motion.div>
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
}
