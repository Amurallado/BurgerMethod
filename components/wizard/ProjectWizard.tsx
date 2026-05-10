"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { formatObsidian, parseObsidian } from "@/lib/exporters";
import { Plus, Trash2, Clipboard, ChevronRight, ChevronLeft, Check, Sparkles } from "lucide-react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

type SmartGoal = {
  s: string;
  m: string;
  a: string;
  r: string;
  t: string;
};

type ProjectData = {
  title: string;
  context_que: string;
  context_porque: string;
  context_para: string;
  context_donde: string;
};

export default function ProjectWizard() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [userId, setUserId] = useState<string | null>(null);
  const [importText, setImportText] = useState("");
  const [showImport, setShowImport] = useState(false);

  const [project, setProject] = useState<ProjectData>({
    title: "",
    context_que: "",
    context_porque: "",
    context_para: "",
    context_donde: "",
  });

  const [goals, setGoals] = useState<SmartGoal[]>([
    { s: "", m: "", a: "", r: "", t: "" },
  ]);

  const handleImport = () => {
    const { project: pData, goals: gData } = parseObsidian(importText);
    
    if (pData.title) {
      setProject({
        title: pData.title || "",
        context_que: pData.context_que || "",
        context_porque: pData.context_porque || "",
        context_para: pData.context_para || "",
        context_donde: pData.context_donde || "",
      });
      
      if (gData.length > 0) {
        setGoals(gData.map(g => ({
          s: g.s || "",
          m: g.m || "",
          a: g.a || "",
          r: g.r || "",
          t: g.t || "",
        })));
      }
      
      setShowImport(false);
      setImportText("");
    }
  };

  useEffect(() => {
    const fetchUser = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        setUserId(user.id);
      }
    };
    fetchUser();
  }, []);

  const addGoal = () => {
    setGoals([...goals, { s: "", m: "", a: "", r: "", t: "" }]);
  };

  const removeGoal = (index: number) => {
    const newGoals = [...goals];
    newGoals.splice(index, 1);
    setGoals(newGoals);
  };

  const updateGoal = (index: number, field: keyof SmartGoal, value: string) => {
    const newGoals = [...goals];
    newGoals[index][field] = value;
    setGoals(newGoals);
  };

  const [copying, setCopying] = useState(false);

  const copyToObsidian = async () => {
    setCopying(true);
    const md = formatObsidian(project, goals);
    try {
      await navigator.clipboard.writeText(md);
      setTimeout(() => setCopying(false), 2000);
    } catch (err) {
      console.error("Failed to copy:", err);
      setCopying(false);
    }
  };

  const handleSubmit = async () => {
    if (!userId) {
      alert("You must be logged in to save projects.");
      return;
    }

    setLoading(true);
    try {
      // 1. Save Project
      const { data: projectData, error: projectError } = await supabase
        .from("projects")
        .insert([
          {
            user_id: userId,
            title: project.title,
            context_que: project.context_que,
            context_porque: project.context_porque,
            context_para: project.context_para,
            context_donde: project.context_donde,
          },
        ])
        .select()
        .single();

      if (projectError) throw projectError;

      // 2. Save Goals
      const goalsToInsert = goals.map((goal) => ({
        project_id: projectData.id,
        s: goal.s,
        m: goal.m,
        a: goal.a,
        r: goal.r,
        t: goal.t,
      }));

      const { error: goalsError } = await supabase
        .from("smart_goals")
        .insert(goalsToInsert);

      if (goalsError) throw goalsError;

      router.push("/");
    } catch (error: any) {
      console.error("Error saving project:", error.message);
      alert("Failed to save project. See console for details.");
    } finally {
      setLoading(false);
    }
  };

  const nextStep = () => setStep((s) => Math.min(s + 1, 3));
  const prevStep = () => setStep((s) => Math.max(s - 1, 1));

  return (
    <div className="mx-auto w-full max-w-2xl px-8 py-16">
      <div className="rounded-card bg-white p-24 shadow-sm border border-ghost-white">
        {/* Step Indicator */}
        <div className="mb-32 flex items-center justify-between">
          {[1, 2, 3].map((i) => (
            <div key={i} className="flex items-center">
              <div
                className={cn(
                  "flex h-12 w-12 items-center justify-center rounded-full text-sm font-semibold transition-all duration-300",
                  step >= i
                    ? "bg-future-purple text-white"
                    : "bg-ghost-white text-midnight-ink opacity-40"
                )}
              >
                {step > i ? <Check size={16} /> : i}
              </div>
              {i < 3 && (
                <div
                  className={cn(
                    "mx-8 h-[2px] w-16 transition-all duration-300",
                    step > i ? "bg-future-purple" : "bg-ghost-white"
                  )}
                />
              )}
            </div>
          ))}
        </div>

        {/* Step 1: Identity */}
        {step === 1 && (
          <div className="space-y-32">
            <div className="flex justify-between items-start">
              <div>
                <h2 className="text-3xl font-bold tracking-tight text-midnight-ink">The Seed</h2>
                <p className="mt-8 text-midnight-ink/60">Define your project identity and context.</p>
              </div>
              <button
                onClick={() => setShowImport(!showImport)}
                className="flex items-center gap-8 bg-ghost-white px-16 py-8 rounded-pill text-xs font-bold text-future-purple hover:bg-future-purple/10 transition-all"
              >
                <Sparkles size={14} /> {showImport ? 'Close' : 'Import from Obsidian'}
              </button>
            </div>

            {showImport ? (
              <div className="space-y-16 animate-in slide-in-from-top duration-300">
                <textarea
                  placeholder="Paste your Obsidian project markdown here..."
                  className="w-full h-48 rounded-card bg-ghost-white p-24 text-sm text-midnight-ink outline-none border border-transparent focus:border-future-purple/20 transition-all"
                  value={importText}
                  onChange={(e) => setImportText(e.target.value)}
                />
                <button
                  onClick={handleImport}
                  disabled={!importText.includes('# ')}
                  className="w-full bg-future-purple text-white font-bold py-16 rounded-pill disabled:opacity-50 transition-all"
                >
                  Parse & Auto-fill
                </button>
              </div>
            ) : (
              <div className="space-y-16">
                <div className="space-y-4">
                  <label className="text-sm font-semibold uppercase tracking-wider text-midnight-ink/40">Project Title</label>
                  <input
                    type="text"
                    placeholder="The focus of your energy..."
                    className="w-full rounded-pill bg-ghost-white px-24 py-16 text-midnight-ink outline-none ring-future-purple/20 transition-all focus:ring-4"
                    value={project.title}
                    onChange={(e) => setProject({ ...project, title: e.target.value })}
                  />
                </div>

                <div className="grid grid-cols-2 gap-16">
                  <div className="space-y-4">
                    <label className="text-sm font-semibold uppercase tracking-wider text-midnight-ink/40">¿Qué?</label>
                    <input
                      type="text"
                      placeholder="Brief description"
                      className="w-full rounded-pill bg-ghost-white px-24 py-16 text-midnight-ink outline-none ring-future-purple/20 transition-all focus:ring-4"
                      value={project.context_que}
                      onChange={(e) => setProject({ ...project, context_que: e.target.value })}
                    />
                  </div>
                  <div className="space-y-4">
                    <label className="text-sm font-semibold uppercase tracking-wider text-midnight-ink/40">¿Por qué?</label>
                    <input
                      type="text"
                      placeholder="Your motivation"
                      className="w-full rounded-pill bg-ghost-white px-24 py-16 text-midnight-ink outline-none ring-future-purple/20 transition-all focus:ring-4"
                      value={project.context_porque}
                      onChange={(e) => setProject({ ...project, context_porque: e.target.value })}
                    />
                  </div>
                  <div className="space-y-4">
                    <label className="text-sm font-semibold uppercase tracking-wider text-midnight-ink/40">¿Para qué?</label>
                    <input
                      type="text"
                      placeholder="The outcome"
                      className="w-full rounded-pill bg-ghost-white px-24 py-16 text-midnight-ink outline-none ring-future-purple/20 transition-all focus:ring-4"
                      value={project.context_para}
                      onChange={(e) => setProject({ ...project, context_para: e.target.value })}
                    />
                  </div>
                  <div className="space-y-4">
                    <label className="text-sm font-semibold uppercase tracking-wider text-midnight-ink/40">¿Dónde?</label>
                    <input
                      type="text"
                      placeholder="The context/place"
                      className="w-full rounded-pill bg-ghost-white px-24 py-16 text-midnight-ink outline-none ring-future-purple/20 transition-all focus:ring-4"
                      value={project.context_donde}
                      onChange={(e) => setProject({ ...project, context_donde: e.target.value })}
                    />
                  </div>
                </div>
              </div>
            )}

            <div className="flex justify-end pt-16">
              <button
                onClick={nextStep}
                disabled={!project.title}
                className="flex items-center gap-8 rounded-pill bg-future-purple px-32 py-16 font-semibold text-white transition-all hover:scale-105 active:scale-95 disabled:opacity-50 disabled:hover:scale-100"
              >
                Next <ChevronRight size={18} />
              </button>
            </div>
          </div>
        )}

        {/* Step 2: SMART Goals */}
        {step === 2 && (
          <div className="space-y-32">
            <div>
              <h2 className="text-3xl font-bold tracking-tight text-midnight-ink">SMART Goals</h2>
              <p className="mt-8 text-midnight-ink/60">Break down your project into clear, actionable goals.</p>
            </div>

            <div className="max-h-[400px] space-y-32 overflow-y-auto pr-8">
              {goals.map((goal, index) => (
                <div key={index} className="relative rounded-card bg-ghost-white p-24">
                  {goals.length > 1 && (
                    <button
                      onClick={() => removeGoal(index)}
                      className="absolute right-16 top-16 rounded-full bg-red-500/10 p-8 text-red-500 transition-all hover:bg-red-500 hover:text-white"
                    >
                      <Trash2 size={16} />
                    </button>
                  )}
                  <h3 className="mb-16 font-bold text-midnight-ink">Goal #{index + 1}</h3>
                  <div className="space-y-12">
                    <input
                      type="text"
                      placeholder="Specific (What?)"
                      className="w-full rounded-pill bg-white px-20 py-12 text-sm text-midnight-ink outline-none"
                      value={goal.s}
                      onChange={(e) => updateGoal(index, "s", e.target.value)}
                    />
                    <div className="grid grid-cols-2 gap-12">
                      <input
                        type="text"
                        placeholder="Measurable"
                        className="w-full rounded-pill bg-white px-20 py-12 text-sm text-midnight-ink outline-none"
                        value={goal.m}
                        onChange={(e) => updateGoal(index, "m", e.target.value)}
                      />
                      <input
                        type="text"
                        placeholder="Achievable"
                        className="w-full rounded-pill bg-white px-20 py-12 text-sm text-midnight-ink outline-none"
                        value={goal.a}
                        onChange={(e) => updateGoal(index, "a", e.target.value)}
                      />
                      <input
                        type="text"
                        placeholder="Relevant"
                        className="w-full rounded-pill bg-white px-20 py-12 text-sm text-midnight-ink outline-none"
                        value={goal.r}
                        onChange={(e) => updateGoal(index, "r", e.target.value)}
                      />
                      <input
                        type="text"
                        placeholder="Time-bound"
                        className="w-full rounded-pill bg-white px-20 py-12 text-sm text-midnight-ink outline-none"
                        value={goal.t}
                        onChange={(e) => updateGoal(index, "t", e.target.value)}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <button
              onClick={addGoal}
              className="flex w-full items-center justify-center gap-8 rounded-pill border-2 border-dashed border-future-purple/30 py-16 font-semibold text-future-purple transition-all hover:bg-future-purple/5"
            >
              <Plus size={18} /> Add Goal
            </button>

            <div className="flex justify-between pt-16">
              <button
                onClick={prevStep}
                className="flex items-center gap-8 rounded-pill bg-ghost-white px-32 py-16 font-semibold text-midnight-ink transition-all hover:scale-105 active:scale-95"
              >
                <ChevronLeft size={18} /> Back
              </button>
              <button
                onClick={nextStep}
                className="flex items-center gap-8 rounded-pill bg-future-purple px-32 py-16 font-semibold text-white transition-all hover:scale-105 active:scale-95"
              >
                Next <ChevronRight size={18} />
              </button>
            </div>
          </div>
        )}

        {/* Step 3: Review & Export */}
        {step === 3 && (
          <div className="space-y-32">
            <div>
              <h2 className="text-3xl font-bold tracking-tight text-midnight-ink">Final Review</h2>
              <p className="mt-8 text-midnight-ink/60">Your project is ready to sprout.</p>
            </div>

            <div className="rounded-card bg-ghost-white p-24 text-sm space-y-16">
              <div>
                <span className="font-bold text-midnight-ink/40 uppercase tracking-widest text-xs">Title:</span>
                <p className="font-semibold text-lg">{project.title}</p>
              </div>
              <div>
                <span className="font-bold text-midnight-ink/40 uppercase tracking-widest text-xs">Goals:</span>
                <p className="font-semibold">{goals.length} SMART goals defined</p>
              </div>
            </div>

            <div className="space-y-16">
              <button
                onClick={copyToObsidian}
                className="flex w-full items-center justify-center gap-12 rounded-pill bg-midnight-ink px-32 py-16 font-semibold text-white transition-all hover:scale-105 active:scale-95"
              >
                <Clipboard size={18} /> Copy Seed to Obsidian
              </button>
              <p className="text-center text-xs text-midnight-ink/40">
                Exports PARA-compatible Markdown for your second brain.
              </p>
            </div>

            <div className="flex justify-between pt-16">
              <button
                onClick={prevStep}
                className="flex items-center gap-8 rounded-pill bg-ghost-white px-32 py-16 font-semibold text-midnight-ink transition-all hover:scale-105 active:scale-95"
              >
                <ChevronLeft size={18} /> Back
              </button>
              <button
                onClick={handleSubmit}
                disabled={loading || !userId}
                className="flex items-center gap-8 rounded-pill bg-future-purple px-48 py-16 font-bold text-white transition-all hover:scale-105 active:scale-95 disabled:opacity-50"
              >
                {loading ? "Planting..." : "Plant The Seed"}
                {!loading && <ChevronRight size={18} />}
              </button>
            </div>
            {!userId && (
              <p className="text-center text-sm text-red-500 font-semibold">
                Note: Saving to database requires login (Auth not yet integrated).
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
