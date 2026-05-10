"use client";

import React, { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { Project } from "@/lib/types";
import { ProjectCard } from "@/components/explorer/ProjectCard";
import { FocusTimer } from "@/components/focus/FocusTimer";
import ProjectExplorer from "@/components/explorer/ProjectExplorer";
import { UserAuthForm } from "@/components/auth/UserAuthForm";
import { calculateResilienceMetrics } from "@/lib/metrics";
import { Plus, LogOut, ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { User } from "@supabase/supabase-js";
import { motion, AnimatePresence } from "framer-motion";

export default function Home() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      const { data: { user: currentUser } } = await supabase.auth.getUser();
      setUser(currentUser);
      
      setLoading(true);
      
      if (currentUser) {
        const { data, error } = await supabase
          .from("projects")
          .select(`
            *,
            smart_goals (*, focus_sessions (*))
          `)
          .eq("user_id", currentUser.id)
          .order('created_at', { ascending: false });

        if (data && data.length > 0) {
          setProjects(data);
          setLoading(false);
          return;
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

    fetchData();

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
      if (session?.user) {
        fetchData();
      } else {
        setProjects([]);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const handleLogout = async () => {
    await supabase.auth.signOut();
  };

  const metrics = calculateResilienceMetrics(projects);
  const isPreview = !user;

  if (loading) {
    return (
      <main className="min-h-[100dvh] bg-base-200 flex items-center justify-center p-32">
        <motion.div 
          animate={{ opacity: [0.4, 1, 0.4] }}
          transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
          className="text-accent font-black text-4xl tracking-tighter"
        >
          Resonating...
        </motion.div>
      </main>
    );
  }

  return (
    <main className="min-h-[100dvh] bg-base-200 text-ink-900 p-24 md:p-64 max-w-[1400px] mx-auto flex flex-col gap-64">
      <FocusTimer />

      <header className="flex flex-col md:flex-row justify-between items-start md:items-end gap-32">
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="flex flex-col gap-8"
        >
          <h1 className="text-6xl md:text-8xl font-black leading-none tracking-tight">
            The Pulse<span className="text-accent">.</span>
          </h1>
          <div className="flex items-center gap-12">
            <p className="text-ink-600 font-medium">
              {isPreview ? "Exploration Mode" : user.email?.split('@')[0]}
            </p>
            {isPreview && (
              <span className="bg-accent/10 text-accent text-[10px] font-bold uppercase tracking-widest px-8 py-2 rounded-full">
                Preview
              </span>
            )}
          </div>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="flex items-center gap-12"
        >
          <Link
            href="/create"
            className="flex items-center gap-8 bg-ink-900 text-white hover:bg-ink-900/90 px-24 py-12 rounded-pill transition-all hover:scale-105 active:scale-95 group"
          >            <span className="font-bold">Plant Seed</span>
            <ArrowUpRight size={18} className="text-accent group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
          </Link>
          {!isPreview && (
            <button 
              onClick={handleLogout}
              className="p-12 rounded-full bg-white border border-base-300 text-ink-400 hover:text-red-500 transition-all hover:border-red-500/20"
            >
              <LogOut size={20} />
            </button>
          )}
        </motion.div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_400px] gap-64 items-start">
        <section className="flex flex-col gap-40">
          <div className="flex items-center gap-16 border-b border-base-300 pb-16">
            <h2 className="text-sm font-bold tracking-[0.2em] uppercase text-ink-400">
              Active Forests
            </h2>
            <div className="h-px flex-1 bg-base-300" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-24">
            <AnimatePresence mode="popLayout">
              {projects.map((project, idx) => (
                <motion.div
                  key={project.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 * idx }}
                >
                  <ProjectCard project={project} />
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </section>

        <aside className="sticky top-64 flex flex-col gap-48">
          <div className="flex flex-col gap-16">
            <h2 className="text-sm font-bold tracking-[0.2em] uppercase text-ink-400">
              Ecosystem Health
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
