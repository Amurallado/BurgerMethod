"use client";

import React, { useEffect, useState } from "react";
import pb from "@/lib/pocketbase";
import { Project } from "@/lib/types";
import { ProjectCard } from "@/components/explorer/ProjectCard";
import { FocusTimer } from "@/components/focus/FocusTimer";
import ProjectExplorer from "@/components/explorer/ProjectExplorer";
import { UserAuthForm } from "@/components/auth/UserAuthForm";
import { calculateResilienceMetrics } from "@/lib/metrics";
import { LogOut, ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";

export default function Home() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const initAuth = async () => {
      setLoading(true);
      const currentUser = pb.authStore.model;
      setUser(currentUser);
      
      if (currentUser) {
        try {
          const records = await pb.collection("projects").getFullList({
            sort: '-created',
            expand: 'smart_goals_via_project.focus_sessions_via_goal',
          });

          // Map PB records to our Project type
          const mappedProjects: Project[] = records.map(r => ({
            id: r.id,
            title: r.title,
            context_que: r.context_que,
            smart_goals: (r.expand?.smart_goals_via_project || []).map((g: any) => ({
              id: g.id,
              s: g.s,
              status: g.status,
              focus_sessions: g.expand?.focus_sessions_via_goal || []
            }))
          } as any));

          if (mappedProjects.length > 0) {
            setProjects(mappedProjects);
            setLoading(false);
            return;
          }
        } catch (error) {
          console.error("Error fetching projects:", error);
        }
      }

      // Fallback/Dummy data for preview
      setProjects([
        {
          id: "d1",
          title: "Sample Project: Growing",
          context_que: "Exploring the app",
          smart_goals: [
            { id: "g1", s: "Complete Tutorial", status: "completed", focus_sessions: [{ duration: 1500, completed_at: new Date().toISOString() }] },
            { id: "g2", s: "First Focus Session", status: "pending", focus_sessions: [] }
          ]
        } as any,
        {
          id: "d2",
          title: "Second Brain",
          context_que: "Obsidian integration",
          smart_goals: [
            { id: "g3", s: "Export PARA", status: "pending", focus_sessions: [] }
          ]
        } as any
      ]);
      setLoading(false);
    };

    initAuth();
  }, []);

  const handleLogout = () => {
    pb.authStore.clear();
    setUser(null);
    window.location.reload();
  };

  const metrics = calculateResilienceMetrics(projects);
  const isPreview = !user;

  if (loading) {
    return (
      <main className="min-h-[100dvh] bg-background flex items-center justify-center p-32">
        <div className="text-white font-bold text-2xl tracking-tight">
          Loading...
        </div>
      </main>
    );
  }

  if (isPreview && projects.length === 0) {
     return (
        <main className="min-h-[100dvh] bg-background flex items-center justify-center p-24">
           <UserAuthForm />
        </main>
     )
  }

  return (
    <main className="min-h-[100dvh] bg-background text-foreground p-24 md:p-64 max-w-[1400px] mx-auto flex flex-col gap-48">
      <FocusTimer />

      <header className="flex flex-col md:flex-row justify-between items-start md:items-end gap-24 border-b border-border pb-32">
        <div className="flex flex-col gap-4">
          <h1 className="text-5xl md:text-7xl font-bold leading-none tracking-tight text-white">
            Dashboard<span className="text-white/20">.</span>
          </h1>
          <div className="flex items-center gap-12">
            <p className="text-neutral-500 font-medium text-sm">
              {isPreview ? "Exploration Mode" : user.email}
            </p>
            {isPreview && (
              <span className="bg-white/5 border border-white/10 text-white/40 text-[10px] font-bold uppercase tracking-widest px-8 py-2 rounded-sm">
                Preview
              </span>
            )}
          </div>
        </div>

        <div className="flex items-center gap-8">
          <Link
            href="/create"
            className="flex items-center gap-8 bg-white text-black hover:bg-neutral-200 px-20 py-10 rounded-sm transition-all active:scale-[0.98] group text-sm font-bold"
          >
            <span>New Project</span>
            <ArrowUpRight size={16} />
          </Link>
          {!isPreview && (
            <button 
              onClick={handleLogout}
              className="p-10 rounded-sm bg-neutral-900 border border-border text-neutral-500 hover:text-white transition-all hover:border-white/20"
            >
              <LogOut size={16} />
            </button>
          )}
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_380px] gap-48 items-start">
        <section className="flex flex-col gap-32">
          <div className="flex items-center gap-16">
            <h2 className="text-[10px] font-bold tracking-[0.2em] uppercase text-neutral-500">
              Active Projects
            </h2>
            <div className="h-px flex-1 bg-border" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-20">
            <AnimatePresence mode="popLayout">
              {projects.map((project, idx) => (
                <motion.div
                  key={project.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.2 }}
                >
                  <ProjectCard project={project} />
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </section>

        <aside className="sticky top-48 flex flex-col gap-32">
          <div className="flex flex-col gap-16">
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
