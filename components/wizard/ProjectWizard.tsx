"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import pb from "@/lib/pocketbase";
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
  const [user, setUser] = useState<any>(null);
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
    setUser(pb.authStore.model);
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
    if (!user) {
      alert("Note: Preview mode active. Data won't be saved.");
      router.push("/");
      return;
    }

    setLoading(true);
    try {
      const projectRecord = await pb.collection("projects").create({
        user: user.id,
        title: project.title,
        context_que: project.context_que,
        context_porque: project.context_porque,
        problem: project.problem,
        scope_no_do: project.scope_no_do,
        definition_of_done: project.definition_of_done,
        tools: project.tools,
        next_action: project.next_action,
      });

      for (const goal of goals) {
        if (!goal.s) continue;
        await pb.collection("smart_goals").create({
          project: projectRecord.id,
          s: goal.s,
          m: goal.m,
          a: goal.a,
          r: goal.r,
          t: goal.t,
          status: 'pending'
        });
      }
      
      router.push("/");
    } catch (error: any) {
      console.error(error);
      alert("Failed to save project.");
    } finally {
      setLoading(false);
    }
  };

  const nextStep = () => setStep((s) => Math.min(s + 1, 4));
  const prevStep = () => setStep((s) => Math.max(s - 1, 1));

  return (
    <div className="mx-auto w-full max-w-4xl px-8 py-20 min-h-dvh flex flex-col justify-center">
      <div className="card p-12 md:p-20 shadow-2xl">
        {/* Step Indicator */}
        <div className="mb-16 flex items-center justify-between max-w-xs mx-auto">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="flex items-center">
              <div
                className={cn(
                  "flex h-12 w-12 items-center justify-center rounded-full text-[10px] font-bold transition-all",
                  step >= i ? "bg-white text-black" : "bg-neutral-900 border border-neutral-800 text-neutral-500"
                )}
              >
                {step > i ? <Check size={16} /> : i}
              </div>
              {i < 4 && (
                <div className={cn("mx-3 h-px w-12", step > i ? "bg-white/20" : "bg-neutral-800")} />
              )}
            </div>
          ))}
        </div>

        <AnimatePresence mode="wait">
          {step === 1 && (
            <motion.div 
              key="step1"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="space-y-12"
            >
              <div className="flex flex-col md:flex-row justify-between items-start gap-8">
                <div className="max-w-md">
                  <h2 className="text-5xl font-bold tracking-tight text-white leading-none">The Foundation<span className="text-white/20">.</span></h2>
                  <p className="mt-1.5 text-neutral-500 text-sm">Define the scope and intent of your vision.</p>
                </div>
                <button
                  onClick={() => setShowImport(!showImport)}
                  className="flex items-center gap-2 bg-neutral-900 border border-neutral-800 px-5 py-2.5 rounded-sm text-[10px] font-bold text-neutral-400 uppercase tracking-widest hover:text-white transition-all"
                >
                  <Sparkles size={14} /> {showImport ? 'Cancel' : 'Import Obsidian'}
                </button>
              </div>

              {showImport ? (
                <div className="space-y-4">
                  <textarea
                    placeholder="Paste Obsidian Markdown..."
                    className="w-full h-48 rounded-sm bg-neutral-900 p-8 text-sm text-white outline-none border border-neutral-800 focus:border-white/20 transition-all font-mono"
                    value={importText}
                    onChange={(e) => setImportText(e.target.value)}
                  />
                  <button
                    onClick={handleImport}
                    disabled={!importText.includes('# ') || importStatus !== "idle"}
                    className={cn(
                      "w-full font-bold py-4 rounded-sm transition-all flex items-center justify-center gap-2 text-[10px] uppercase tracking-widest",
                      importStatus === "success" ? "bg-white text-black" :
                      importStatus === "error" ? "bg-red-900/50 text-white border border-red-500/50" :
                      "bg-neutral-900 text-white border border-neutral-800 disabled:opacity-50"
                    )}
                  >
                    {importStatus === "success" ? <><Check size={14} /> Imported</> :
                     importStatus === "error" ? "Invalid Format" :
                     "Parse Markdown"}
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="md:col-span-2 space-y-1">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-neutral-500">Project Title</label>
                    <input
                      type="text"
                      placeholder="e.g., Digital Forest"
                      className="w-full text-4xl font-bold tracking-tight bg-transparent border-b border-neutral-800 focus:border-white outline-none pb-1.5 transition-colors text-white"
                      value={project.title}
                      onChange={(e) => setProject({ ...project, title: e.target.value })}
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-neutral-500">What do I want to build?</label>
                    <input
                      type="text"
                      className="w-full rounded-sm bg-neutral-900 border border-neutral-800 px-5 py-3 text-white text-sm outline-none focus:border-white/20 transition-all"
                      value={project.context_que}
                      onChange={(e) => setProject({ ...project, context_que: e.target.value })}
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-neutral-500">Why does it matter now?</label>
                    <input
                      type="text"
                      className="w-full rounded-sm bg-neutral-900 border border-neutral-800 px-5 py-3 text-white text-sm outline-none focus:border-white/20 transition-all"
                      value={project.context_porque}
                      onChange={(e) => setProject({ ...project, context_porque: e.target.value })}
                    />
                  </div>
                  <div className="md:col-span-2 space-y-1">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-neutral-500">Core problem solved</label>
                    <textarea
                      className="w-full rounded-sm bg-neutral-900 border border-neutral-800 px-5 py-3 text-white text-sm outline-none focus:border-white/20 transition-all min-h-[100px]"
                      value={project.problem}
                      onChange={(e) => setProject({ ...project, problem: e.target.value })}
                    />
                  </div>
                </div>
              )}

              <div className="flex justify-end pt-8 border-t border-neutral-800">
                <button
                  onClick={nextStep}
                  disabled={!project.title}
                  className="flex items-center gap-2 rounded-sm bg-white px-10 py-3 text-sm font-bold text-black transition-all active:scale-[0.98] disabled:opacity-50"
                >
                  Strategy <ChevronRight size={16} />
                </button>
              </div>
            </motion.div>
          )}

          {step === 2 && (
            <motion.div 
              key="step2"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="space-y-12"
            >
              <div className="flex flex-col gap-1">
                <h2 className="text-5xl font-bold tracking-tight text-white leading-none">Strategy<span className="text-white/20">.</span></h2>
                <p className="text-neutral-500 text-sm">Define scope and constraints to focus your efforts.</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="md:col-span-2 space-y-1">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-neutral-500">What will I NOT do?</label>
                  <textarea
                    placeholder="Avoid side features, keep it simple..."
                    className="w-full rounded-sm bg-neutral-900 border border-neutral-800 px-5 py-3 text-white text-sm outline-none focus:border-white/20 transition-all min-h-[100px]"
                    value={project.scope_no_do}
                    onChange={(e) => setProject({ ...project, scope_no_do: e.target.value })}
                  />
                </div>
                <div className="md:col-span-2 space-y-1">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-neutral-500">Definition of Done</label>
                  <input
                    type="text"
                    className="w-full rounded-sm bg-neutral-900 border border-neutral-800 px-5 py-3 text-white text-sm outline-none focus:border-white/20 transition-all"
                    value={project.definition_of_done}
                    onChange={(e) => setProject({ ...project, definition_of_done: e.target.value })}
                  />
                </div>
                <div className="md:col-span-2 space-y-1">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-neutral-500">Tools (comma separated)</label>
                  <input
                    type="text"
                    placeholder="Next.js, Tailwind, PocketBase..."
                    className="w-full rounded-sm bg-neutral-900 border border-neutral-800 px-5 py-3 text-white text-sm outline-none focus:border-white/20 transition-all"
                    value={toolsInput}
                    onChange={(e) => {
                      setToolsInput(e.target.value);
                      setProject({ ...project, tools: e.target.value.split(",").map(t => t.trim()).filter(t => t !== "") });
                    }}
                  />
                </div>
              </div>

              <div className="flex justify-between pt-8 border-t border-neutral-800">
                <button onClick={prevStep} className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-neutral-500 hover:text-white transition-colors">
                  <ChevronLeft size={16} /> Foundation
                </button>
                <button
                  onClick={nextStep}
                  className="flex items-center gap-2 rounded-sm bg-white px-10 py-3 text-sm font-bold text-black transition-all active:scale-[0.98]"
                >
                  Execution <ChevronRight size={16} />
                </button>
              </div>
            </motion.div>
          )}

          {step === 3 && (
            <motion.div 
              key="step3"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="space-y-12"
            >
              <div className="flex flex-col gap-1">
                <h2 className="text-5xl font-bold tracking-tight text-white leading-none">Execution<span className="text-white/20">.</span></h2>
                <p className="text-neutral-500 text-sm">Break the vision into actionable micro-steps.</p>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold uppercase tracking-wider text-neutral-500">Next Action (Minimal Step)</label>
                <input
                  type="text"
                  placeholder="e.g., Init repository"
                  className="w-full rounded-sm bg-white text-black font-bold px-5 py-4 text-sm outline-none"
                  value={project.next_action}
                  onChange={(e) => setProject({ ...project, next_action: e.target.value })}
                />
              </div>

              <div className="max-h-[350px] space-y-5 overflow-y-auto pr-2">
                {goals.map((goal, index) => (
                  <motion.div 
                    key={index} 
                    layout
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="relative rounded-sm bg-neutral-900 p-8 border border-neutral-800"
                  >
                    <button
                      onClick={() => removeGoal(index)}
                      className="absolute right-4 top-4 text-neutral-600 hover:text-red-500 transition-all"
                    >
                      <X size={18} />
                    </button>
                    <div className="grid grid-cols-1 gap-5">
                      <div className="space-y-0.5">
                        <label className="text-[10px] font-bold uppercase tracking-widest text-neutral-600">Specific Intent</label>
                        <input
                          type="text"
                          className="w-full text-xl font-bold bg-transparent border-b border-neutral-800 focus:border-white outline-none pb-0.5 text-white"
                          value={goal.s}
                          onChange={(e) => updateGoal(index, "s", e.target.value)}
                        />
                      </div>
                      <div className="space-y-0.5">
                        <label className="text-[10px] font-bold uppercase tracking-widest text-neutral-600">Timeframe</label>
                        <input
                          type="text"
                          className="w-full bg-neutral-950 px-4 py-2.5 rounded-sm text-xs outline-none border border-neutral-800 focus:border-white text-white"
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
                className="flex w-full items-center justify-center gap-2 rounded-sm border border-dashed border-neutral-800 py-4 text-[10px] font-bold uppercase tracking-widest text-neutral-500 hover:border-white/20 hover:text-white transition-all"
              >
                <Plus size={16} /> Add Milestone
              </button>

              <div className="flex justify-between pt-8 border-t border-neutral-800">
                <button onClick={prevStep} className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-neutral-500 hover:text-white transition-colors">
                  <ChevronLeft size={16} /> Strategy
                </button>
                <button
                  onClick={nextStep}
                  className="flex items-center gap-2 rounded-sm bg-white px-10 py-3 text-sm font-bold text-black transition-all active:scale-[0.98]"
                >
                  Review & Save <ChevronRight size={16} />
                </button>
              </div>
            </motion.div>
          )}

          {step === 4 && (
            <motion.div 
              key="step4"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="space-y-12"
            >
              <div className="text-center space-y-1">
                <h2 className="text-5xl font-bold tracking-tight text-white leading-none">Review<span className="text-white/20">.</span></h2>
                <p className="text-neutral-500 text-sm">Preview your plan before saving.</p>
              </div>

              <div className="rounded-sm bg-neutral-950 p-8 text-left font-mono text-[10px] text-neutral-400 overflow-x-auto whitespace-pre-wrap border border-neutral-800 max-h-[400px]">
                {generateObsidianMarkdown(project, goals)}
              </div>

              <div className="flex flex-col items-center gap-6">
                <div className="flex gap-4 w-full">
                  <button
                    onClick={handleCopy}
                    className="flex-1 flex items-center justify-center gap-2 rounded-sm border border-neutral-800 py-4 text-[10px] font-bold uppercase tracking-widest text-neutral-400 hover:text-white transition-all"
                  >
                    {copied ? <><Check size={16} /> Copied</> : <><Sparkles size={16} /> Copy MD</>}
                  </button>
                  <button
                    onClick={handleSubmit}
                    disabled={loading}
                    className="flex-[2] flex items-center justify-center gap-3 rounded-sm bg-white px-12 py-4 text-sm font-bold text-black transition-all active:scale-[0.98] disabled:opacity-50"
                  >
                    {loading ? "Saving..." : "Deploy Project"}
                  </button>
                </div>
                <button onClick={prevStep} className="text-[10px] font-bold uppercase tracking-widest text-neutral-500 hover:text-white transition-colors">
                  Back to Steps
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
