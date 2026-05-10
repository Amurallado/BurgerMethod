"use client";

import React, { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { Project } from "@/lib/types";
import { ProjectCard } from "@/components/explorer/ProjectCard";
import { FocusTimer } from "@/components/focus/FocusTimer";
import { EcosystemView } from "@/components/explorer/EcosystemView";
import { Auth } from "@/components/auth/Auth";
import { calculateResilienceMetrics } from "@/lib/metrics";
import { Plus, LogOut } from "lucide-react";
import Link from "next/link";
import { User } from "@supabase/supabase-js";

export default function Home() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      const { data: { user: currentUser } } = await supabase.auth.getUser();
      setUser(currentUser);
      
      if (!currentUser) {
        setLoading(false);
        return;
      }

      setLoading(true);
      const { data, error } = await supabase
        .from("projects")
        .select(`
          *,
          smart_goals (*, focus_sessions (*))
        `)
        .eq("user_id", currentUser.id)
        .order('created_at', { ascending: false });

      if (data) {
        setProjects(data);
      }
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

  if (loading) {
    return (
      <main className="min-h-screen bg-near-black text-white p-32 flex items-center justify-center">
        <div className="animate-pulse text-future-purple font-bold text-2xl tracking-tighter">
          Resonating Ecosystem...
        </div>
      </main>
    );
  }

  if (!user) {
    return (
      <main className="min-h-screen bg-near-black text-white p-32 flex flex-col items-center justify-center gap-64">
        <h1 className="text-6xl font-black tracking-tighter text-future-purple">
          The Pulse
        </h1>
        <Auth />
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-near-black text-white p-32 flex flex-col gap-64">
      <FocusTimer />

      <header className="flex justify-between items-center">
        <div className="flex flex-col gap-8">
          <h1 className="text-5xl font-black tracking-tighter text-future-purple">
            The Pulse
          </h1>
          <p className="text-white/50 text-lg">
            Welcome back, {user.email?.split('@')[0]}
          </p>
        </div>

        <div className="flex items-center gap-16">
          <Link 
            href="/new-project"
            className="flex items-center gap-12 bg-white/5 hover:bg-white/10 border border-white/10 px-32 py-16 rounded-pill transition-all hover:scale-105 active:scale-95"
          >
            <Plus size={20} className="text-future-purple" />
            <span className="font-bold">New Project</span>
          </Link>
          <button 
            onClick={handleLogout}
            className="p-16 rounded-full bg-white/5 hover:bg-white/10 text-white/40 hover:text-red-400 transition-all"
            title="Sign Out"
          >
            <LogOut size={20} />
          </button>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-64">
        <section className="lg:col-span-2 flex flex-col gap-32">
          <h2 className="text-2xl font-bold tracking-tight text-white/80 uppercase">
            Projects
          </h2>

          {loading ? (
            <div className="flex justify-center py-128">
              <div className="animate-pulse text-future-purple font-bold">Resonating...</div>
            </div>
          ) : projects.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-32">
              {projects.map((project) => (
                <ProjectCard key={project.id} project={project} />
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center gap-32 py-128 border-2 border-dashed border-white/5 rounded-card">
              <p className="text-white/30 italic text-lg">No projects have been planted yet.</p>
              <Link 
                href="/new-project"
                className="bg-future-purple px-32 py-16 rounded-pill font-bold hover:bg-future-purple/80 transition-all"
              >
                Plant Your First Seed
              </Link>
            </div>
          )}
        </section>

        <aside className="flex flex-col gap-32">
          <h2 className="text-2xl font-bold tracking-tight text-white/80 uppercase">
            Ecosystem
          </h2>
          <EcosystemView 
            projects={projects} 
            activeDays={metrics.activeDays} 
            effortDensity={metrics.effortDensity} 
          />
        </aside>
      </div>
    </main>
  );
}
