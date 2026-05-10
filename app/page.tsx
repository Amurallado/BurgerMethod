"use client";

import React, { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { Project } from "@/lib/types";
import { ProjectCard } from "@/components/explorer/ProjectCard";
import { FocusTimer } from "@/components/focus/FocusTimer";
import { EcosystemView } from "@/components/explorer/EcosystemView";
import { calculateResilienceMetrics } from "@/lib/metrics";
import { Plus } from "lucide-react";
import Link from "next/link";

export default function Home() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      
      const { data: { user } } = await supabase.auth.getUser();
      
      let query = supabase
        .from("projects")
        .select(`
          *,
          smart_goals (*, focus_sessions (*))
        `);
      
      // If we have a user, filter by user_id
      if (user) {
        query = query.eq("user_id", user.id);
      }

      const { data, error } = await query.order('created_at', { ascending: false });

      if (data) {
        setProjects(data);
      }
      setLoading(false);
    };

    fetchData();
  }, []);

  const metrics = calculateResilienceMetrics(projects);

  return (
    <main className="min-h-screen bg-near-black text-white p-32 flex flex-col gap-64">
      <FocusTimer />

      <header className="flex justify-between items-center">
        <div className="flex flex-col gap-8">
          <h1 className="text-5xl font-black tracking-tighter text-future-purple">
            The Pulse
          </h1>
          <p className="text-white/50 text-lg">
            Your productivity ecosystem, active and flowing.
          </p>
        </div>

        <Link 
          href="/new-project"
          className="flex items-center gap-12 bg-white/5 hover:bg-white/10 border border-white/10 px-32 py-16 rounded-pill transition-all hover:scale-105 active:scale-95"
        >
          <Plus size={20} className="text-future-purple" />
          <span className="font-bold">New Project</span>
        </Link>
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
