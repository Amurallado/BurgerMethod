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
    a.download = `burgermethod-backup.json`;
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
    <div className="flex h-screen w-full flex-col overflow-hidden bg-background-light dark:bg-background-dark">
      <FocusTimer />
      
      {/* Top Header replacing aside */}
      <header className="h-16 flex items-center justify-between px-6 bg-surface-light dark:bg-[#1a1814] z-10 shrink-0 shadow-sm">
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-3">
            <div className="bg-primary aspect-square rounded-lg size-10 flex items-center justify-center text-background-dark shadow-sm">
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                <path d="M4 10C4 6.68629 8 4 12 4C16 4 20 6.68629 20 10H4Z" />
                <rect x="2" y="12" width="20" height="3" rx="1.5" />
                <path d="M4 17C4 19.2091 6 21 12 21C18 21 20 19.2091 20 17H4Z" />
              </svg>
            </div>
            <span className="font-black tracking-tight text-gray-900 dark:text-white hidden sm:block">BurgerMethod</span>
          </div>

          <nav className="hidden lg:flex items-center gap-2 bg-black/5 dark:bg-white/5 p-1 rounded-full">
            <Link className="flex items-center gap-2 px-5 py-2 rounded-full hover:bg-black/5 dark:hover:bg-white/5 text-text-muted hover:text-gray-900 dark:hover:text-white transition-all font-bold text-sm" href="/how-to-use">
              🍔 The Burger Method
            </Link>
            <Link className="flex items-center gap-2 px-5 py-2 rounded-full hover:bg-black/5 dark:hover:bg-white/5 text-text-muted hover:text-gray-900 dark:hover:text-white transition-all font-bold text-sm" href="/how-to-use">
              💡 How to use it
            </Link>
          </nav>
        </div>
        
        <div className="flex items-center gap-4">
          <div className="hidden md:flex items-center bg-black/5 dark:bg-white/5 rounded-full h-9 px-3 w-64 focus-within:bg-black/10 dark:focus-within:bg-white/10 transition-colors">
            <Search className="text-text-muted" size={16} />
            <input 
              className="bg-transparent border-none text-sm w-full focus:ring-0 placeholder:text-text-muted text-gray-900 dark:text-white px-2 outline-none" 
              placeholder="Search burgers..." 
              type="text" 
            />
          </div>
          
          <div className="flex items-center gap-2">
            <button className="size-9 rounded-full flex items-center justify-center hover:bg-black/5 dark:hover:bg-white/5 text-text-muted transition-colors relative">
              <Bell size={18} />
              {tasksCount > 0 && (
                <span className="absolute top-2 right-2.5 size-2 bg-red-500 rounded-full"></span>
              )}
            </button>
            <button onClick={handleGlobalExport} className="size-9 rounded-full flex items-center justify-center hover:bg-black/5 dark:hover:bg-white/5 text-text-muted transition-colors" title="Export Backup">
              <Download size={18} />
            </button>
            <button onClick={handleLogout} className="size-9 rounded-full flex items-center justify-center hover:bg-red-500/10 hover:text-red-500 text-text-muted transition-colors" title="Log Out">
              <LogOut size={18} />
            </button>
            <Link 
              href="/create"
              className="h-9 px-4 rounded-full bg-primary hover:bg-primary-darker text-background-dark font-bold text-sm transition-colors flex items-center gap-2 shadow-sm shadow-primary/20"
            >
              <Plus size={16} />
              <span className="hidden sm:inline">New Burger</span>
            </Link>
          </div>
        </div>
      </header>

      {/* Scrollable Content Area */}
      <main className="flex-1 overflow-y-auto p-6 md:p-8">
        <div className="max-w-[1200px] mx-auto flex flex-col gap-8">
          
          {/* Welcome & Stats */}
          <section className="flex flex-col gap-6">
            <div className="flex flex-col gap-1">
              <h1 className="text-3xl font-black tracking-tight text-gray-900 dark:text-white">Good morning, {profile.name.split(' ')[0]}</h1>
              <p className="text-text-muted">Here's what's cooking on your grill today.</p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Stat Card 1 */}
              <div className="p-6 rounded-2xl bg-surface-light dark:bg-[#1a1814] flex flex-col gap-4">
                <div className="flex items-start justify-between">
                  <div className="p-2 bg-primary/10 rounded-xl text-primary">
                    <FolderOpen size={24} />
                  </div>
                </div>
                <div>
                  <p className="text-text-muted text-sm font-medium">Active Burgers</p>
                  <p className="text-3xl font-bold mt-1 text-gray-900 dark:text-white">{activeProjectsCount}</p>
                </div>
              </div>
              
              {/* Stat Card 2 */}
              <div className="p-6 rounded-2xl bg-surface-light dark:bg-[#1a1814] flex flex-col gap-4">
                <div className="flex items-start justify-between">
                  <div className="p-2 bg-primary/10 rounded-xl text-primary">
                    <CheckSquare size={24} />
                  </div>
                  {tasksCount > 0 && <span className="bg-orange-500/10 text-orange-500 text-[10px] uppercase tracking-widest font-bold px-2 py-1 rounded-full">Action Needed</span>}
                </div>
                <div>
                  <p className="text-text-muted text-sm font-medium">Pending Tasks</p>
                  <p className="text-3xl font-bold mt-1 text-gray-900 dark:text-white">{tasksCount}</p>
                </div>
              </div>
              
              {/* Stat Card 3 */}
              <div className="p-6 rounded-2xl bg-surface-light dark:bg-[#1a1814] flex flex-col gap-4">
                <div className="flex items-start justify-between">
                  <div className="p-2 bg-primary/10 rounded-xl text-primary">
                    <BarChart3 size={24} />
                  </div>
                  {completedGoalsCount > 0 && <span className="bg-primary/20 text-primary-darker dark:text-primary text-[10px] uppercase tracking-widest font-bold px-2 py-1 rounded-full">Great job</span>}
                </div>
                <div>
                  <p className="text-text-muted text-sm font-medium">Completed Milestones</p>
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
                <h3 className="font-bold text-lg text-gray-900 dark:text-white">Your Burgers</h3>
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
                      className="md:col-span-2 flex flex-col items-center justify-center p-8 rounded-2xl bg-black/5 dark:bg-white/5 text-text-muted min-h-[220px]"
                    >
                      <FolderOpen size={48} className="mb-4 opacity-50" />
                      <p className="text-sm font-medium mb-4">Grill is empty. Start by making a burger.</p>
                      <Link
                        href="/create"
                        className="bg-primary hover:bg-primary-darker text-background-dark px-4 py-2 rounded-full text-sm font-bold transition-colors shadow-sm shadow-primary/20"
                      >
                        Create New Burger
                      </Link>
                    </motion.div>
                  )}
                </AnimatePresence>
                
                {/* Create New Project Card */}
                {projects.length > 0 && (
                  <Link href="/create" className="flex flex-col items-center justify-center p-5 rounded-2xl bg-black/5 dark:bg-white/5 text-text-muted hover:bg-primary/10 hover:text-primary transition-all cursor-pointer gap-2 min-h-[220px]">
                    <Plus size={36} />
                    <span className="font-bold">Create New Burger</span>
                  </Link>
                )}
              </div>
            </div>

            {/* Right Column: Quick Tasks / Productivity */}
            <div className="flex flex-col gap-8">
              <div className="bg-surface-light dark:bg-[#1a1814] p-6 rounded-2xl flex flex-col h-full">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="font-bold text-lg text-gray-900 dark:text-white">Quick Tasks</h3>
                  <CheckSquare className="text-primary" size={20} />
                </div>
                
                {tasksCount > 0 ? (
                  <div className="flex flex-col gap-4">
                    {projects.flatMap(p => p.smart_goals?.flatMap(g => {
                      return g.tasks.filter(t => !t.completed).map(t => ({...t, projectTitle: p.title, goalS: g.s}))
                    }) || []).slice(0, 5).map(task => (
                      <div key={task.id} className="flex flex-col gap-1 pb-3 last:pb-0">
                        <label className="flex items-start gap-3 cursor-pointer group bg-black/5 dark:bg-white/5 p-3 rounded-xl transition-colors hover:bg-black/10 dark:hover:bg-white/10">
                          <input className="mt-0.5 rounded border-transparent bg-background-light dark:bg-[#2a2721] text-primary focus:ring-0 w-4 h-4" type="checkbox" />
                          <div className="flex flex-col">
                            <span className="text-sm text-gray-900 dark:text-white font-medium group-hover:text-primary transition-colors leading-tight">{task.label}</span>
                            <span className="text-[10px] uppercase tracking-widest text-text-muted mt-1 font-bold">{task.projectTitle}</span>
                          </div>
                        </label>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="flex-1 flex flex-col items-center justify-center text-center p-6 bg-black/5 dark:bg-white/5 rounded-xl">
                    <p className="text-text-muted text-sm font-medium">No pending tasks found across your active goals.</p>
                  </div>
                )}
              </div>
            </div>
            
          </div>
        </div>
      </main>
    </div>
  );
}
