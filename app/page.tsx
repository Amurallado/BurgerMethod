"use client";

import React, { useState, useEffect } from "react";
import { Project } from "@/lib/types";
import { useProjectStore } from "@/lib/project-store";
import { useProfileStore } from "@/lib/profile-store";
import { ProjectCard } from "@/components/explorer/ProjectCard";
import { FocusTimer } from "@/components/focus/FocusTimer";
import { UserAuthForm } from "@/components/auth/UserAuthForm";
import { LogOut, ArrowUpRight, Download, Search, LayoutGrid, FolderOpen, CheckSquare, Users, BarChart3, Settings, Plus, Bell } from "lucide-react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";

export default function Home() {
  const projects = useProjectStore((state) => state.projects);
  const profile = useProfileStore((state) => state.profile);
  const clearProfile = useProfileStore((state) => state.clearProfile);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const handleLogout = () => {
    clearProfile();
    window.location.reload();
  };

  const handleGlobalExport = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(projects, null, 2));
    const a = document.createElement('a');
    a.href = dataStr;
    a.download = `projectflow-backup.json`;
    a.click();
  };

  if (!mounted) return null;

  // If no profile, show auth form
  if (!profile) {
    return (
      <main className="min-h-dvh bg-background-light dark:bg-background-dark flex items-center justify-center p-6">
        <UserAuthForm />
      </main>
    );
  }

  // Calculate some simple stats
  const activeProjectsCount = projects.length;
  const tasksCount = projects.flatMap(p => p.smart_goals?.flatMap(g => g.tasks) || []).filter(t => !t.completed).length;
  const completedGoalsCount = projects.flatMap(p => p.smart_goals || []).filter(g => g.status === 'completed').length;

  return (
    <div className="flex h-screen w-full flex-row overflow-hidden">
      <FocusTimer />
      
      {/* Side Navigation */}
      <aside className="hidden lg:flex w-72 flex-col border-r border-border-light dark:border-border-dark bg-background-light dark:bg-background-dark p-6 h-full justify-between z-10 shrink-0">
        <div className="flex flex-col gap-8">
          <div className="flex items-center gap-3">
            <div className="bg-primary aspect-square rounded-lg size-10 flex items-center justify-center text-background-dark">
              <LayoutGrid size={24} />
            </div>
            <h1 className="text-xl font-bold tracking-tight text-gray-900 dark:text-white">ProjectFlow</h1>
          </div>
          
          <nav className="flex flex-col gap-2">
            <a className="flex items-center gap-3 px-4 py-3 rounded-xl bg-primary text-background-dark font-medium transition-colors" href="#">
              <LayoutGrid size={20} /> Dashboard
            </a>
            <a className="flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-black/5 dark:hover:bg-white/5 text-text-muted hover:text-gray-900 dark:hover:text-white transition-colors font-medium" href="#">
              <FolderOpen size={20} /> Projects
            </a>
            <a className="flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-black/5 dark:hover:bg-white/5 text-text-muted hover:text-gray-900 dark:hover:text-white transition-colors font-medium" href="#">
              <CheckSquare size={20} /> Tasks
              {tasksCount > 0 && (
                <span className="ml-auto bg-primary/20 text-primary-darker dark:text-primary text-xs font-bold px-2 py-0.5 rounded-full">{tasksCount}</span>
              )}
            </a>
            <a className="flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-black/5 dark:hover:bg-white/5 text-text-muted hover:text-gray-900 dark:hover:text-white transition-colors font-medium" href="#">
              <Users size={20} /> Team
            </a>
            <a className="flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-black/5 dark:hover:bg-white/5 text-text-muted hover:text-gray-900 dark:hover:text-white transition-colors font-medium" href="#">
              <BarChart3 size={20} /> Reports
            </a>
          </nav>
        </div>
        
        <div className="flex flex-col gap-2">
          <button onClick={handleGlobalExport} className="flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-black/5 dark:hover:bg-white/5 text-text-muted hover:text-gray-900 dark:hover:text-white transition-colors font-medium w-full text-left">
            <Download size={20} /> Backup Data
          </button>
          <button onClick={handleLogout} className="flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-black/5 dark:hover:bg-white/5 text-text-muted hover:text-red-500 transition-colors font-medium w-full text-left">
            <LogOut size={20} /> Log Out
          </button>
          
          <div className="mt-4 pt-4 border-t border-border-light dark:border-border-dark flex items-center gap-3">
            <div className="size-10 rounded-full bg-surface-dark flex items-center justify-center text-primary font-bold">
              {profile.name.charAt(0).toUpperCase()}
            </div>
            <div className="flex flex-col min-w-0">
              <span className="text-sm font-bold text-gray-900 dark:text-white truncate">{profile.name}</span>
              <span className="text-xs text-text-muted truncate">Product Manager</span>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-full overflow-hidden relative">
        {/* Top Header */}
        <header className="h-20 border-b border-border-light dark:border-border-dark flex items-center justify-between px-8 bg-background-light dark:bg-background-dark z-10 shrink-0">
          <div className="flex items-center gap-4 lg:hidden">
            <div className="bg-primary aspect-square rounded-lg size-8 flex items-center justify-center text-background-dark">
              <LayoutGrid size={18} />
            </div>
            <span className="font-bold text-lg text-gray-900 dark:text-white">ProjectFlow</span>
          </div>
          
          <div className="hidden lg:flex flex-col justify-center">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">Dashboard</h2>
          </div>
          
          <div className="flex items-center gap-6 ml-auto">
            {/* Search Bar */}
            <div className="hidden md:flex items-center bg-surface-light dark:bg-[#2a2721] rounded-lg h-10 px-3 w-64 border border-transparent focus-within:border-primary transition-colors border-border-light dark:border-none shadow-sm">
              <Search className="text-text-muted" size={18} />
              <input 
                className="bg-transparent border-none text-sm w-full focus:ring-0 placeholder:text-text-muted text-gray-900 dark:text-white px-2 outline-none" 
                placeholder="Search projects..." 
                type="text" 
              />
            </div>
            
            {/* Actions */}
            <div className="flex items-center gap-3">
              <button className="size-10 rounded-lg flex items-center justify-center hover:bg-black/5 dark:hover:bg-white/5 text-text-muted transition-colors relative">
                <Bell size={20} />
                {tasksCount > 0 && (
                  <span className="absolute top-2 right-2.5 size-2 bg-red-500 rounded-full border-2 border-background-light dark:border-background-dark"></span>
                )}
              </button>
              <Link 
                href="/create"
                className="h-10 px-4 rounded-lg bg-primary hover:bg-primary-darker text-background-dark font-bold text-sm transition-colors flex items-center gap-2"
              >
                <Plus size={18} />
                <span className="hidden sm:inline">New Project</span>
              </Link>
            </div>
          </div>
        </header>

        {/* Scrollable Content Area */}
        <div className="flex-1 overflow-y-auto p-6 md:p-8">
          <div className="max-w-[1200px] mx-auto flex flex-col gap-8">
            
            {/* Welcome & Stats */}
            <section className="flex flex-col gap-6">
              <div className="flex flex-col gap-1">
                <h1 className="text-3xl font-black tracking-tight text-gray-900 dark:text-white">Good morning, {profile.name.split(' ')[0]}</h1>
                <p className="text-text-muted">Here's what's happening with your projects today.</p>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {/* Stat Card 1 */}
                <div className="p-6 rounded-xl bg-surface-light dark:bg-surface-dark border border-gray-100 dark:border-border-dark shadow-sm flex flex-col gap-4">
                  <div className="flex items-start justify-between">
                    <div className="p-2 bg-primary/10 rounded-lg text-primary">
                      <FolderOpen size={24} />
                    </div>
                  </div>
                  <div>
                    <p className="text-text-muted text-sm font-medium">Active Projects</p>
                    <p className="text-3xl font-bold mt-1 text-gray-900 dark:text-white">{activeProjectsCount}</p>
                  </div>
                </div>
                
                {/* Stat Card 2 */}
                <div className="p-6 rounded-xl bg-surface-light dark:bg-surface-dark border border-gray-100 dark:border-border-dark shadow-sm flex flex-col gap-4">
                  <div className="flex items-start justify-between">
                    <div className="p-2 bg-primary/10 rounded-lg text-primary">
                      <CheckSquare size={24} />
                    </div>
                    {tasksCount > 0 && <span className="bg-orange-500/10 text-orange-500 text-xs font-bold px-2 py-1 rounded">Action Needed</span>}
                  </div>
                  <div>
                    <p className="text-text-muted text-sm font-medium">Pending Tasks</p>
                    <p className="text-3xl font-bold mt-1 text-gray-900 dark:text-white">{tasksCount}</p>
                  </div>
                </div>
                
                {/* Stat Card 3 */}
                <div className="p-6 rounded-xl bg-surface-light dark:bg-surface-dark border border-gray-100 dark:border-border-dark shadow-sm flex flex-col gap-4">
                  <div className="flex items-start justify-between">
                    <div className="p-2 bg-primary/10 rounded-lg text-primary">
                      <BarChart3 size={24} />
                    </div>
                    {completedGoalsCount > 0 && <span className="bg-primary/20 text-primary-darker dark:text-primary text-xs font-bold px-2 py-1 rounded">Great job</span>}
                  </div>
                  <div>
                    <p className="text-text-muted text-sm font-medium">Completed Goals</p>
                    <p className="text-3xl font-bold mt-1 text-gray-900 dark:text-white">{completedGoalsCount}</p>
                  </div>
                </div>
              </div>
            </section>

            {/* Main Dashboard Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              
              {/* Left Column: Active Projects */}
              <div className="lg:col-span-2 flex flex-col gap-6">
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-lg text-gray-900 dark:text-white">Active Projects</h3>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <AnimatePresence mode="popLayout">
                    {projects.length > 0 ? (
                      projects.map((project) => (
                        <motion.div
                          key={project.id}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ duration: 0.2 }}
                        >
                          <ProjectCard project={project} />
                        </motion.div>
                      ))
                    ) : (
                       <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="md:col-span-2 flex flex-col items-center justify-center p-8 rounded-xl border-2 border-dashed border-border-light dark:border-border-dark text-text-muted min-h-[220px]"
                      >
                        <FolderOpen size={48} className="mb-4 opacity-50" />
                        <p className="text-sm font-medium mb-4">No projects yet. Start by creating one.</p>
                        <Link
                          href="/create"
                          className="bg-primary hover:bg-primary-darker text-background-dark px-4 py-2 rounded-lg text-sm font-bold transition-colors"
                        >
                          Create New Project
                        </Link>
                      </motion.div>
                    )}
                  </AnimatePresence>
                  
                  {/* Create New Project Card */}
                  {projects.length > 0 && (
                    <Link href="/create" className="flex flex-col items-center justify-center p-5 rounded-xl border-2 border-dashed border-border-light dark:border-border-dark text-text-muted hover:border-primary hover:text-primary transition-colors cursor-pointer gap-2 min-h-[220px]">
                      <Plus size={36} />
                      <span className="font-bold">Create New Project</span>
                    </Link>
                  )}
                </div>
              </div>

              {/* Right Column: Quick Tasks / Productivity */}
              <div className="flex flex-col gap-8">
                <div className="bg-surface-light dark:bg-surface-dark p-6 rounded-xl border border-gray-100 dark:border-border-dark flex flex-col h-full">
                  <div className="flex items-center justify-between mb-6">
                    <h3 className="font-bold text-lg text-gray-900 dark:text-white">Quick Tasks</h3>
                    <CheckSquare className="text-primary" size={20} />
                  </div>
                  
                  {tasksCount > 0 ? (
                    <div className="flex flex-col gap-4">
                      {projects.flatMap(p => p.smart_goals?.flatMap(g => {
                        return g.tasks.filter(t => !t.completed).map(t => ({...t, projectTitle: p.title, goalS: g.s}))
                      }) || []).slice(0, 5).map(task => (
                        <div key={task.id} className="flex flex-col gap-1 border-b border-border-light dark:border-border-dark pb-3 last:border-0 last:pb-0">
                          <label className="flex items-start gap-3 cursor-pointer group">
                            <input className="mt-0.5 rounded border-border-dark bg-transparent text-primary focus:ring-0 w-4 h-4" type="checkbox" />
                            <div className="flex flex-col">
                              <span className="text-sm text-gray-900 dark:text-white font-medium group-hover:text-primary transition-colors leading-tight">{task.label}</span>
                              <span className="text-xs text-text-muted mt-1">{task.projectTitle}</span>
                            </div>
                          </label>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="flex-1 flex flex-col items-center justify-center text-center">
                      <p className="text-text-muted text-sm">No pending tasks found across your active goals.</p>
                    </div>
                  )}
                </div>
              </div>
              
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
