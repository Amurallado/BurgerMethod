"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { ProjectData } from "@/lib/types";
import { parseObsidian, generateObsidianMarkdown } from "@/lib/exporters";
import { Plus, ChevronRight, ChevronLeft, Check, Sparkles, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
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

export default function ProjectWizard() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [userId, setUserId] = useState<string | null>(null);
  const [importText, setImportText] = useState("");
  const [showImport, setShowImport] = useState(false);
  const [importStatus, setImportStatus] = useState<"idle" | "success" | "error">("idle");
  const [copied, setCopied] = useState(false);

  const [project, setProject] = useState<ProjectData>({
    title: "",
    context_que: "",
    context_porque: "",
    problem: "",
    scope_no_do: "",
    definition_of_done: "",
    tools: [],
    next_action: "",
  });

  const [goals, setGoals] = useState<SmartGoal[]>([
    { s: "", m: "", a: "", r: "", t: "" },
  ]);

  const [toolsInput, setToolsInput] = useState("");

  const handleImport = () => {
    try {
      const { project: pData, goals: gData } = parseObsidian(importText);
      if (pData.title) {
        setProject({
          title: pData.title || "",
          context_que: pData.context_que || "",
          context_porque: pData.context_porque || "",
          problem: pData.problem || "",
          scope_no_do: pData.scope_no_do || "",
          definition_of_done: pData.definition_of_done || "",
          tools: pData.tools || [],
          next_action: pData.next_action || "",
        });
        setToolsInput((pData.tools || []).join(", "));
        if (gData.length > 0) {
          setGoals(gData.map(g => ({
            s: g.s || "",
            m: g.m || "",
            a: g.a || "",
            r: g.r || "",
            t: g.t || "",
          })));
        }
        setImportStatus("success");
        setTimeout(() => {
          setShowImport(false);
          setImportText("");
          setImportStatus("idle");
        }, 1500);
      } else {
        setImportStatus("error");
      }
    } catch (err) {
      setImportStatus("error");
    }
  };

  const handleCopy = () => {
    const md = generateObsidianMarkdown(project, goals);
    navigator.clipboard.writeText(md);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  useEffect(() => {
    const fetchUser = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) setUserId(user.id);
    };
    fetchUser();
  }, []);

  const addGoal = () => setGoals([...goals, { s: "", m: "", a: "", r: "", t: "" }]);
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

  const handleSubmit = async () => {
    if (!userId) {
      alert("Note: Preview mode active. Data won't be saved to DB.");
      router.push("/");
      return;
    }

    setLoading(true);
    try {
      const { data: projectData, error: projectError } = await supabase
        .from("projects")
        .insert([{
          user_id: userId,
          title: project.title,
          context_que: project.context_que,
          context_porque: project.context_porque,
          problem: project.problem,
          scope_no_do: project.scope_no_do,
          definition_of_done: project.definition_of_done,
          tools: project.tools,
          next_action: project.next_action,
        }])
        .select().single();
      if (projectError) throw projectError;

      const goalsToInsert = goals.map((goal) => ({
        project_id: projectData.id,
        s: goal.s,
        m: goal.m,
        a: goal.a,
        r: goal.r,
        t: goal.t,
      }));
      const { error: goalsError } = await supabase.from("smart_goals").insert(goalsToInsert);
      if (goalsError) throw goalsError;
      router.push("/");
    } catch (error: any) {
      alert("Failed to save project.");
    } finally {
      setLoading(false);
    }
  };

  const nextStep = () => setStep((s) => Math.min(s + 1, 4));
  const prevStep = () => setStep((s) => Math.max(s - 1, 1));

  return (
    <div className="mx-auto w-full max-w-4xl px-24 py-64 min-h-[100dvh] flex flex-col justify-center">
      <div className="bg-white p-40 md:p-64 rounded-card border border-base-300 shadow-2xl shadow-ink-900/5">
        {/* Step Indicator */}
        <div className="mb-48 flex items-center justify-between max-w-xs mx-auto">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="flex items-center">
              <motion.div
                animate={{ 
                  scale: step === i ? 1.1 : 1,
                  backgroundColor: step >= i ? "#10b981" : "#f4f4f5"
                }}
                className={cn(
                  "flex h-12 w-12 items-center justify-center rounded-full text-xs font-bold transition-all",
                  step >= i ? "text-white" : "text-ink-400"
                )}
              >
                {step > i ? <Check size={14} /> : i}
              </motion.div>
              {i < 4 && (
                <div className={cn("mx-12 h-px w-12", step > i ? "bg-accent" : "bg-base-300")} />
              )}
            </div>
          ))}
        </div>

        <AnimatePresence mode="wait">
          {step === 1 && (
            <motion.div 
              key="step1"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-40"
            >
              <div className="flex flex-col md:flex-row justify-between items-start gap-24">
                <div className="max-w-md">
                  <h2 className="text-5xl font-black tracking-tighter leading-none">The Seed<span className="text-accent">.</span></h2>
                  <p className="mt-8 text-ink-600 font-medium italic">Define the identity and intent of your project.</p>
                </div>
                <button
                  onClick={() => setShowImport(!showImport)}
                  className="flex items-center gap-8 bg-base-200 px-24 py-12 rounded-pill text-[10px] font-bold text-ink-900 uppercase tracking-widest hover:bg-base-300 transition-all"
                >
                  <Sparkles size={14} className="text-accent" /> {showImport ? 'Cancel' : 'Import Obsidian'}
                </button>
              </div>

              {showImport ? (
                <div className="space-y-16 animate-in slide-in-from-top-8 duration-500">
                  <textarea
                    placeholder="Paste Obsidian Markdown..."
                    className="w-full h-48 rounded-card bg-base-200 p-32 text-sm text-ink-900 outline-none border border-transparent focus:border-accent/20 transition-all font-mono"
                    value={importText}
                    onChange={(e) => setImportText(e.target.value)}
                  />
                  <button
                    onClick={handleImport}
                    disabled={!importText.includes('# ') || importStatus !== "idle"}
                    className={cn(
                      "w-full font-bold py-20 rounded-pill transition-all flex items-center justify-center gap-8 text-sm uppercase tracking-widest",
                      importStatus === "success" ? "bg-accent text-white" :
                      importStatus === "error" ? "bg-red-500 text-white" :
                      "bg-ink-900 text-white disabled:opacity-50"
                    )}
                  >
                    {importStatus === "success" ? <><Check size={18} /> Imported</> :
                     importStatus === "error" ? "Invalid Format" :
                     "Parse Markdown"}
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-32">
                  <div className="md:col-span-2 space-y-8">
                    <label className="text-[10px] font-bold uppercase tracking-[0.2em] text-ink-400">Project Title</label>
                    <input
                      type="text"
                      placeholder="e.g., Digital Forest"
                      className="w-full text-4xl font-black tracking-tight bg-transparent border-b-2 border-base-300 focus:border-accent outline-none pb-8 transition-colors"
                      value={project.title}
                      onChange={(e) => setProject({ ...project, title: e.target.value })}
                    />
                  </div>

                  <div className="space-y-8">
                    <label className="text-[10px] font-bold uppercase tracking-[0.2em] text-ink-400">¿Qué quiero construir?</label>
                    <input
                      type="text"
                      className="w-full rounded-pill bg-base-200 px-24 py-16 text-ink-900 outline-none focus:ring-2 focus:ring-accent/20 transition-all"
                      value={project.context_que}
                      onChange={(e) => setProject({ ...project, context_que: e.target.value })}
                    />
                  </div>
                  <div className="space-y-8">
                    <label className="text-[10px] font-bold uppercase tracking-[0.2em] text-ink-400">¿Por qué me importa ahora?</label>
                    <input
                      type="text"
                      className="w-full rounded-pill bg-base-200 px-24 py-16 text-ink-900 outline-none focus:ring-2 focus:ring-accent/20 transition-all"
                      value={project.context_porque}
                      onChange={(e) => setProject({ ...project, context_porque: e.target.value })}
                    />
                  </div>
                  <div className="md:col-span-2 space-y-8">
                    <label className="text-[10px] font-bold uppercase tracking-[0.2em] text-ink-400">¿Qué problema concreto resuelve?</label>
                    <textarea
                      className="w-full rounded-card bg-base-200 px-24 py-16 text-ink-900 outline-none focus:ring-2 focus:ring-accent/20 transition-all min-h-[100px]"
                      value={project.problem}
                      onChange={(e) => setProject({ ...project, problem: e.target.value })}
                    />
                  </div>
                </div>
              )}

              <div className="flex justify-end pt-32 border-t border-base-300">
                <button
                  onClick={nextStep}
                  disabled={!project.title}
                  className="flex items-center gap-12 rounded-pill bg-ink-900 px-40 py-16 font-bold text-white transition-all hover:scale-105 active:scale-95 disabled:opacity-50"
                >
                  The Strategy <ChevronRight size={18} />
                </button>
              </div>
            </motion.div>
          )}

          {step === 2 && (
            <motion.div 
              key="step2"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-40"
            >
              <div className="flex flex-col gap-8">
                <h2 className="text-5xl font-black tracking-tighter leading-none">The Strategy<span className="text-accent">.</span></h2>
                <p className="text-ink-600 font-medium italic">Define scope and constraints to avoid burnout.</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-32">
                <div className="md:col-span-2 space-y-8">
                  <label className="text-[10px] font-bold uppercase tracking-[0.2em] text-ink-400">¿Qué NO voy a hacer?</label>
                  <textarea
                    placeholder="Focus only on core features..."
                    className="w-full rounded-card bg-base-200 px-24 py-16 text-ink-900 outline-none focus:ring-2 focus:ring-accent/20 transition-all min-h-[100px]"
                    value={project.scope_no_do}
                    onChange={(e) => setProject({ ...project, scope_no_do: e.target.value })}
                  />
                </div>
                <div className="md:col-span-2 space-y-8">
                  <label className="text-[10px] font-bold uppercase tracking-[0.2em] text-ink-400">¿Cuándo estará "suficientemente hecho"?</label>
                  <input
                    type="text"
                    className="w-full rounded-pill bg-base-200 px-24 py-16 text-ink-900 outline-none focus:ring-2 focus:ring-accent/20 transition-all"
                    value={project.definition_of_done}
                    onChange={(e) => setProject({ ...project, definition_of_done: e.target.value })}
                  />
                </div>
                <div className="md:col-span-2 space-y-8">
                  <label className="text-[10px] font-bold uppercase tracking-[0.2em] text-ink-400">Herramientas (separadas por comas)</label>
                  <input
                    type="text"
                    placeholder="n8n, Docker, LLMs, Next.js..."
                    className="w-full rounded-pill bg-base-200 px-24 py-16 text-ink-900 outline-none focus:ring-2 focus:ring-accent/20 transition-all"
                    value={toolsInput}
                    onChange={(e) => {
                      setToolsInput(e.target.value);
                      setProject({ ...project, tools: e.target.value.split(",").map(t => t.trim()).filter(t => t !== "") });
                    }}
                  />
                </div>
              </div>

              <div className="flex justify-between pt-32 border-t border-base-300">
                <button onClick={prevStep} className="flex items-center gap-12 font-bold text-ink-400 hover:text-ink-900 transition-colors">
                  <ChevronLeft size={18} /> Identity
                </button>
                <button
                  onClick={nextStep}
                  className="flex items-center gap-12 rounded-pill bg-ink-900 px-40 py-16 font-bold text-white transition-all hover:scale-105 active:scale-95"
                >
                  Execution <ChevronRight size={18} />
                </button>
              </div>
            </motion.div>
          )}

          {step === 3 && (
            <motion.div 
              key="step3"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-40"
            >
              <div className="flex flex-col gap-8">
                <h2 className="text-5xl font-black tracking-tighter leading-none">The Pulse<span className="text-accent">.</span></h2>
                <p className="text-ink-600 font-medium italic">Break the vision into actionable micro-steps.</p>
              </div>

              <div className="space-y-8">
                <label className="text-[10px] font-bold uppercase tracking-[0.2em] text-ink-400">Próxima acción ridículamente pequeña</label>
                <input
                  type="text"
                  placeholder="e.g., Crear repositorio"
                  className="w-full rounded-pill bg-accent-soft border border-accent/20 px-24 py-16 text-accent font-bold outline-none"
                  value={project.next_action}
                  onChange={(e) => setProject({ ...project, next_action: e.target.value })}
                />
              </div>

              <div className="max-h-[300px] space-y-24 overflow-y-auto pr-8">
                {goals.map((goal, index) => (
                  <motion.div 
                    key={index} 
                    layout
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="relative rounded-card bg-base-200 p-32 border border-transparent hover:border-accent/20 transition-all"
                  >
                    <button
                      onClick={() => removeGoal(index)}
                      className="absolute right-24 top-24 text-ink-400 hover:text-red-500 transition-all"
                    >
                      <X size={20} />
                    </button>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-24">
                      <div className="md:col-span-2 space-y-4">
                        <label className="text-[10px] font-bold uppercase tracking-widest text-ink-400">Specific Intent</label>
                        <input
                          type="text"
                          className="w-full text-2xl font-bold bg-transparent border-b border-base-300 focus:border-accent outline-none pb-4"
                          value={goal.s}
                          onChange={(e) => updateGoal(index, "s", e.target.value)}
                        />
                      </div>
                      <div className="space-y-4">
                        <label className="text-[10px] font-bold uppercase tracking-widest text-ink-400">Timeframe</label>
                        <input
                          type="text"
                          className="w-full bg-white px-20 py-12 rounded-pill text-sm outline-none border border-base-300 focus:border-accent"
                          value={goal.t}
                          onChange={(e) => updateGoal(index, "t", e.target.value)}
                        />
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>

              <button
                onClick={addGoal}
                className="flex w-full items-center justify-center gap-12 rounded-pill border-2 border-dashed border-base-300 py-20 font-bold text-ink-400 hover:border-accent hover:text-accent hover:bg-accent-soft transition-all"
              >
                <Plus size={18} /> Add Growth Point
              </button>

              <div className="flex justify-between pt-32 border-t border-base-300">
                <button onClick={prevStep} className="flex items-center gap-12 font-bold text-ink-400 hover:text-ink-900 transition-colors">
                  <ChevronLeft size={18} /> Strategy
                </button>
                <button
                  onClick={nextStep}
                  className="flex items-center gap-12 rounded-pill bg-ink-900 px-40 py-16 font-bold text-white transition-all hover:scale-105 active:scale-95"
                >
                  Review & Export <ChevronRight size={18} />
                </button>
              </div>
            </motion.div>
          )}

          {step === 4 && (
            <motion.div 
              key="step4"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="space-y-48"
            >
              <div className="text-center space-y-16">
                <h2 className="text-6xl font-black tracking-tighter leading-none">Ready to Sprout<span className="text-accent">.</span></h2>
                <p className="text-ink-600 font-medium">Preview your ecosystem before planting.</p>
              </div>

              <div className="rounded-card bg-base-900 p-32 text-left font-mono text-xs text-ink-100 overflow-x-auto whitespace-pre-wrap border border-ink-700 max-h-[400px]">
                {generateObsidianMarkdown(project, goals)}
              </div>

              <div className="flex flex-col items-center gap-24">
                <div className="flex gap-16 w-full">
                  <button
                    onClick={handleCopy}
                    className="flex-1 flex items-center justify-center gap-12 rounded-pill border-2 border-ink-900 py-20 font-bold text-ink-900 hover:bg-ink-900 hover:text-white transition-all"
                  >
                    {copied ? <><Check size={18} /> Copied</> : <><Sparkles size={18} /> Copy for Obsidian</>}
                  </button>
                  <button
                    onClick={handleSubmit}
                    disabled={loading}
                    className="flex-[2] flex items-center justify-center gap-16 rounded-pill bg-ink-900 px-64 py-24 text-xl font-black text-white shadow-2xl shadow-ink-900/20 hover:bg-accent hover:shadow-accent/20 transition-all hover:scale-105 active:scale-95"
                  >
                    {loading ? "Planting..." : "Plant Ecosystem"}
                  </button>
                </div>
                <button onClick={prevStep} className="text-ink-400 font-bold hover:text-ink-900 transition-colors">
                  Adjust Plan
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
