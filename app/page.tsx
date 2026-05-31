"use client";

import React from "react";
import { Project } from "@/lib/types";
import { useProjectStore } from "@/lib/project-store";
import { useProfileStore } from "@/lib/profile-store";
import { ProjectCard } from "@/components/explorer/ProjectCard";
import { FocusTimer } from "@/components/focus/FocusTimer";
import ProjectExplorer from "@/components/explorer/ProjectExplorer";
import { UserAuthForm } from "@/components/auth/UserAuthForm";
import { calculateResilienceMetrics } from "@/lib/metrics";
import { LogOut, ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";

export default function Home() {
  const projects = useProjectStore((state) => state.projects);
  const profile = useProfileStore((state) => state.profile);
  const clearProfile = useProfileStore((state) => state.clearProfile);

  const handleLogout = () => {
    clearProfile();
    window.location.reload();
  };

  // If no profile, show auth form
  if (!profile) {
    return (
      <main className="min-h-[100dvh] bg-background flex items-center justify-center p-24">
        <UserAuthForm />
      </main>
    );
  }

  const metrics = calculateResilienceMetrics(projects);

  return (
    <main className="min-h-dvh bg-background text-foreground p-8 md:p-20 max-w-[1500px] mx-auto flex flex-col gap-16">
      <FocusTimer />

      <header className="flex flex-col md:flex-row justify-between items-start md:items-end gap-8 border-b border-border pb-12">
        <div className="flex flex-col gap-1">
          <h1 className="text-5xl md:text-7xl font-bold leading-none tracking-tight text-white">
            Dashboard<span className="text-white/20">.</span>
          </h1>
          <p className="text-neutral-500 font-medium text-sm">
            {profile.name}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href="/create"
            className="flex items-center gap-2 bg-white text-black hover:bg-neutral-200 px-5 py-2.5 rounded-sm transition-all active:scale-[0.98] group text-sm font-bold"
          >
            <span>New Project</span>
            <ArrowUpRight size={16} />
          </Link>
          <button 
            onClick={handleLogout}
            className="p-2.5 rounded-sm bg-neutral-900 border border-border text-neutral-500 hover:text-white transition-all hover:border-white/20"
          >
            <LogOut size={16} />
          </button>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_380px] gap-12 items-start">
        <section className="flex flex-col gap-8">
          <div className="flex items-center gap-4">
            <h2 className="text-[10px] font-bold tracking-[0.2em] uppercase text-neutral-500">
              Active Projects
            </h2>
            <div className="h-px flex-1 bg-border" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <AnimatePresence mode="popLayout">
              {projects.length > 0 ? (
                projects.map((project) => (
                  <motion.div
                    key={project.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.2 }}
                  >
                    <ProjectCard project={project} />
                  </motion.div>
                ))
              ) : (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="md:col-span-2 flex flex-col items-center gap-4 py-16 text-center"
                >
                  <p className="text-neutral-600 text-sm">No projects yet. Create your first burger.</p>
                  <Link
                    href="/create"
                    className="flex items-center gap-2 bg-white text-black hover:bg-neutral-200 px-5 py-2.5 rounded-sm transition-all active:scale-[0.98] text-sm font-bold"
                  >
                    <span>New Project</span>
                    <ArrowUpRight size={16} />
                  </Link>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </section>

        <aside className="sticky top-12 flex flex-col gap-8">
          <div className="flex flex-col gap-4">
            <h2 className="text-[10px] font-bold tracking-[0.2em] uppercase text-neutral-500">
              Health Metrics
            </h2>
            <ProjectExplorer 
              projects={projects} 
              goals={projects.flatMap(p => p.smart_goals || [])}
              activeDays={metrics.activeDays} 
              effortDensity={metrics.effortDensity} 
            />
          </div>
        </aside>
      </div>
    </main>
  );
}
