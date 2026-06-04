"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { useProjectStore } from "@/lib/project-store";
import { useProfileStore } from "@/lib/profile-store";
import { ProjectData } from "@/lib/types";
import { parseObsidian, generateObsidianMarkdown } from "@/lib/exporters";
import { Plus, ChevronRight, ChevronLeft, Check, Sparkles, X, ArrowLeft } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import Link from "next/link";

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

  const profile = useProfileStore((state) => state.profile);
  const addProject = useProjectStore((state) => state.addProject);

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

  const handleSubmit = () => {
    if (!profile) {
      alert("Please set up your profile first.");
      router.push("/");
      return;
    }

    setLoading(true);
    try {
      addProject(project, goals);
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
    <div className="mx-auto w-full max-w-4xl px-8 py-12 min-h-dvh flex flex-col items-center">
      <div className="w-full mb-8">
         <Link href="/" className="inline-flex items-center gap-2 text-text-muted hover:text-gray-900 dark:hover:text-white transition-colors font-medium text-sm">
            <ArrowLeft size={16} /> Back to Dashboard
         </Link>
      </div>

      <div className="card p-10 md:p-14 w-full shadow-lg">
        {/* Step Indicator */}
        <div className="mb-12 flex items-center justify-between max-w-sm mx-auto">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="flex items-center">
              <div
                className={cn(
                  "flex h-10 w-10 items-center justify-center rounded-full text-xs font-bold transition-all",
                  step >= i ? "bg-primary text-background-dark shadow-md" : "bg-background-light dark:bg-background-dark border border-border-light dark:border-border-dark text-text-muted"
                )}
              >
                {step > i ? <Check size={16} /> : i}
              </div>
              {i < 4 && (
                <div className={cn("mx-2 h-0.5 w-10 transition-colors", step > i ? "bg-primary" : "bg-border-light dark:bg-border-dark")} />
              )}
            </div>
          ))}
        </div>

        <AnimatePresence mode="wait">
          {step === 1 && (
            <motion.div 
              key="step1"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className="space-y-10"
            >
              <div className="flex flex-col md:flex-row justify-between items-start gap-6 border-b border-border-light dark:border-border-dark pb-6">
                <div className="max-w-md">
                  <h2 className="text-3xl font-black tracking-tight text-gray-900 dark:text-white">The Foundation</h2>
                  <p className="mt-1 text-text-muted text-sm font-medium">Define the scope and intent of your vision.</p>
                </div>
                <button
                  onClick={() => setShowImport(!showImport)}
                  className="flex items-center gap-2 bg-background-light dark:bg-background-dark border border-border-light dark:border-border-dark px-4 py-2 rounded-lg text-xs font-bold text-text-muted hover:text-gray-900 dark:hover:text-white hover:border-primary/50 transition-all"
                >
                  <Sparkles size={14} className="text-primary" /> {showImport ? 'Cancel' : 'Import Obsidian'}
                </button>
              </div>

              {showImport ? (
                <div className="space-y-4">
                  <textarea
                    placeholder="Paste Obsidian Markdown..."
                    className="w-full h-48 rounded-lg bg-background-light dark:bg-background-dark p-6 text-sm text-gray-900 dark:text-white outline-none border border-border-light dark:border-border-dark focus:border-primary transition-all font-mono focus:ring-1 focus:ring-primary/20"
                    value={importText}
                    onChange={(e) => setImportText(e.target.value)}
                  />
                  <button
                    onClick={handleImport}
                    disabled={!importText.includes('# ') || importStatus !== "idle"}
                    className={cn(
                      "w-full font-bold py-3.5 rounded-lg transition-all flex items-center justify-center gap-2 text-sm disabled:opacity-50",
                      importStatus === "success" ? "bg-green-500 text-white" :
                      importStatus === "error" ? "bg-red-500/10 text-red-500 border border-red-500/20" :
                      "bg-primary hover:bg-primary-darker text-background-dark shadow-sm shadow-primary/20"
                    )}
                  >
                    {importStatus === "success" ? <><Check size={16} /> Imported</> :
                     importStatus === "error" ? "Invalid Format" :
                     "Parse Markdown"}
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="md:col-span-2 space-y-1.5">
                    <label className="text-xs font-bold uppercase tracking-wider text-text-muted ml-1">Project Title</label>
                    <input
                      type="text"
                      placeholder="e.g., Digital Forest"
                      className="w-full text-2xl font-bold tracking-tight bg-transparent border-b-2 border-border-light dark:border-border-dark focus:border-primary outline-none pb-2 transition-colors text-gray-900 dark:text-white placeholder:text-text-muted/50"
                      value={project.title}
                      onChange={(e) => setProject({ ...project, title: e.target.value })}
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold uppercase tracking-wider text-text-muted ml-1">What do I want to build?</label>
                    <input
                      type="text"
                      className="w-full rounded-lg bg-background-light dark:bg-background-dark border border-border-light dark:border-border-dark px-4 py-3 text-gray-900 dark:text-white text-sm outline-none focus:border-primary focus:ring-1 focus:ring-primary/20 transition-all"
                      value={project.context_que}
                      onChange={(e) => setProject({ ...project, context_que: e.target.value })}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold uppercase tracking-wider text-text-muted ml-1">Why does it matter now?</label>
                    <input
                      type="text"
                      className="w-full rounded-lg bg-background-light dark:bg-background-dark border border-border-light dark:border-border-dark px-4 py-3 text-gray-900 dark:text-white text-sm outline-none focus:border-primary focus:ring-1 focus:ring-primary/20 transition-all"
                      value={project.context_porque}
                      onChange={(e) => setProject({ ...project, context_porque: e.target.value })}
                    />
                  </div>
                  <div className="md:col-span-2 space-y-1.5">
                    <label className="text-xs font-bold uppercase tracking-wider text-text-muted ml-1">Core problem solved</label>
                    <textarea
                      className="w-full rounded-lg bg-background-light dark:bg-background-dark border border-border-light dark:border-border-dark px-4 py-3 text-gray-900 dark:text-white text-sm outline-none focus:border-primary focus:ring-1 focus:ring-primary/20 transition-all min-h-[100px] resize-y"
                      value={project.problem}
                      onChange={(e) => setProject({ ...project, problem: e.target.value })}
                    />
                  </div>
                </div>
              )}

              <div className="flex justify-end pt-6 border-t border-border-light dark:border-border-dark">
                <button
                  onClick={nextStep}
                  disabled={!project.title}
                  className="flex items-center gap-2 rounded-lg bg-primary hover:bg-primary-darker px-8 py-3 text-sm font-bold text-background-dark transition-all active:scale-[0.98] disabled:opacity-50 shadow-sm shadow-primary/20"
                >
                  Strategy <ChevronRight size={18} />
                </button>
              </div>
            </motion.div>
          )}

          {step === 2 && (
            <motion.div 
              key="step2"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className="space-y-10"
            >
              <div className="flex flex-col gap-1 border-b border-border-light dark:border-border-dark pb-6">
                <h2 className="text-3xl font-black tracking-tight text-gray-900 dark:text-white">Strategy</h2>
                <p className="text-text-muted text-sm font-medium">Define scope and constraints to focus your efforts.</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="md:col-span-2 space-y-1.5">
                  <label className="text-xs font-bold uppercase tracking-wider text-text-muted ml-1">What will I NOT do?</label>
                  <textarea
                    placeholder="Avoid side features, keep it simple..."
                    className="w-full rounded-lg bg-background-light dark:bg-background-dark border border-border-light dark:border-border-dark px-4 py-3 text-gray-900 dark:text-white text-sm outline-none focus:border-primary focus:ring-1 focus:ring-primary/20 transition-all min-h-[100px] resize-y placeholder:text-text-muted/50"
                    value={project.scope_no_do}
                    onChange={(e) => setProject({ ...project, scope_no_do: e.target.value })}
                  />
                </div>
                <div className="md:col-span-2 space-y-1.5">
                  <label className="text-xs font-bold uppercase tracking-wider text-text-muted ml-1">Definition of Done</label>
                  <input
                    type="text"
                    className="w-full rounded-lg bg-background-light dark:bg-background-dark border border-border-light dark:border-border-dark px-4 py-3 text-gray-900 dark:text-white text-sm outline-none focus:border-primary focus:ring-1 focus:ring-primary/20 transition-all"
                    value={project.definition_of_done}
                    onChange={(e) => setProject({ ...project, definition_of_done: e.target.value })}
                  />
                </div>
                <div className="md:col-span-2 space-y-1.5">
                  <label className="text-xs font-bold uppercase tracking-wider text-text-muted ml-1">Tools (comma separated)</label>
                  <input
                    type="text"
                    placeholder="Next.js, Tailwind, Postgres..."
                    className="w-full rounded-lg bg-background-light dark:bg-background-dark border border-border-light dark:border-border-dark px-4 py-3 text-gray-900 dark:text-white text-sm outline-none focus:border-primary focus:ring-1 focus:ring-primary/20 transition-all placeholder:text-text-muted/50"
                    value={toolsInput}
                    onChange={(e) => {
                      setToolsInput(e.target.value);
                      setProject({ ...project, tools: e.target.value.split(",").map(t => t.trim()).filter(t => t !== "") });
                    }}
                  />
                </div>
              </div>

              <div className="flex justify-between pt-6 border-t border-border-light dark:border-border-dark">
                <button onClick={prevStep} className="flex items-center gap-2 text-sm font-bold text-text-muted hover:text-gray-900 dark:hover:text-white transition-colors">
                  <ChevronLeft size={18} /> Foundation
                </button>
                <button
                  onClick={nextStep}
                  className="flex items-center gap-2 rounded-lg bg-primary hover:bg-primary-darker px-8 py-3 text-sm font-bold text-background-dark transition-all active:scale-[0.98] shadow-sm shadow-primary/20"
                >
                  Execution <ChevronRight size={18} />
                </button>
              </div>
            </motion.div>
          )}

          {step === 3 && (
            <motion.div 
              key="step3"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className="space-y-10"
            >
              <div className="flex flex-col gap-1 border-b border-border-light dark:border-border-dark pb-6">
                <h2 className="text-3xl font-black tracking-tight text-gray-900 dark:text-white">Execution</h2>
                <p className="text-text-muted text-sm font-medium">Break the vision into actionable micro-steps.</p>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold uppercase tracking-wider text-text-muted ml-1">Next Action (Minimal Step)</label>
                <input
                  type="text"
                  placeholder="e.g., Init repository"
                  className="w-full rounded-lg bg-background-light dark:bg-background-dark border-2 border-primary/50 focus:border-primary px-4 py-3 text-gray-900 dark:text-white text-sm outline-none transition-all placeholder:text-text-muted/50 focus:ring-2 focus:ring-primary/20"
                  value={project.next_action}
                  onChange={(e) => setProject({ ...project, next_action: e.target.value })}
                />
              </div>

              <div className="space-y-4 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
                {goals.map((goal, index) => (
                  <motion.div 
                    key={index} 
                    layout
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="relative rounded-lg bg-surface-light dark:bg-[#2a2721] p-6 border border-border-light dark:border-[#3e382e] shadow-sm"
                  >
                    <button
                      onClick={() => removeGoal(index)}
                      className="absolute right-3 top-3 p-1.5 text-text-muted hover:text-red-500 hover:bg-red-500/10 rounded-md transition-all"
                    >
                      <X size={16} />
                    </button>
                    <div className="grid grid-cols-1 gap-5">
                      <div className="space-y-1.5">
                        <label className="text-xs font-bold uppercase tracking-wider text-text-muted ml-1">Specific Intent</label>
                        <input
                          type="text"
                          className="w-full text-lg font-bold bg-transparent border-b border-border-light dark:border-border-dark focus:border-primary outline-none pb-1.5 text-gray-900 dark:text-white transition-colors"
                          value={goal.s}
                          onChange={(e) => updateGoal(index, "s", e.target.value)}
                          placeholder="What exactly needs to be done?"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-xs font-bold uppercase tracking-wider text-text-muted ml-1">Timeframe</label>
                        <input
                          type="text"
                          className="w-full bg-background-light dark:bg-background-dark px-3 py-2 rounded-md text-sm outline-none border border-border-light dark:border-border-dark focus:border-primary text-gray-900 dark:text-white transition-all focus:ring-1 focus:ring-primary/20"
                          value={goal.t}
                          onChange={(e) => updateGoal(index, "t", e.target.value)}
                          placeholder="e.g., Today, Q3, Dec 12"
                        />
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>

              <button
                onClick={addGoal}
                className="flex w-full items-center justify-center gap-2 rounded-lg border-2 border-dashed border-border-light dark:border-border-dark py-4 text-sm font-bold text-text-muted hover:border-primary hover:text-primary transition-all bg-background-light/50 dark:bg-background-dark/50"
              >
                <Plus size={18} /> Add Milestone
              </button>

              <div className="flex justify-between pt-6 border-t border-border-light dark:border-border-dark">
                <button onClick={prevStep} className="flex items-center gap-2 text-sm font-bold text-text-muted hover:text-gray-900 dark:hover:text-white transition-colors">
                  <ChevronLeft size={18} /> Strategy
                </button>
                <button
                  onClick={nextStep}
                  className="flex items-center gap-2 rounded-lg bg-primary hover:bg-primary-darker px-8 py-3 text-sm font-bold text-background-dark transition-all active:scale-[0.98] shadow-sm shadow-primary/20"
                >
                  Review & Save <ChevronRight size={18} />
                </button>
              </div>
            </motion.div>
          )}

          {step === 4 && (
            <motion.div 
              key="step4"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className="space-y-10"
            >
              <div className="text-center space-y-2 border-b border-border-light dark:border-border-dark pb-6">
                <h2 className="text-3xl font-black tracking-tight text-gray-900 dark:text-white">Review</h2>
                <p className="text-text-muted text-sm font-medium">Preview your plan before saving.</p>
              </div>

              <div className="rounded-lg bg-background-light dark:bg-background-dark p-6 text-left font-mono text-xs text-text-muted overflow-x-auto whitespace-pre-wrap border border-border-light dark:border-border-dark max-h-[400px] shadow-inner custom-scrollbar">
                {generateObsidianMarkdown(project, goals)}
              </div>

              <div className="flex flex-col items-center gap-6 pt-2">
                <div className="flex flex-col sm:flex-row gap-4 w-full">
                  <button
                    onClick={handleCopy}
                    className="sm:w-1/3 flex items-center justify-center gap-2 rounded-lg border border-border-light dark:border-border-dark py-3.5 text-sm font-bold text-text-muted hover:text-gray-900 dark:hover:text-white hover:bg-background-light dark:hover:bg-background-dark transition-all"
                  >
                    {copied ? <><Check size={18} className="text-green-500" /> Copied</> : <><Sparkles size={18} /> Copy MD</>}
                  </button>
                  <button
                    onClick={handleSubmit}
                    disabled={loading}
                    className="sm:w-2/3 flex items-center justify-center gap-2 rounded-lg bg-primary hover:bg-primary-darker px-8 py-3.5 text-sm font-bold text-background-dark transition-all active:scale-[0.98] disabled:opacity-50 shadow-sm shadow-primary/20"
                  >
                    {loading ? "Saving..." : "Deploy Project"}
                  </button>
                </div>
                <button onClick={prevStep} className="text-sm font-bold text-text-muted hover:text-gray-900 dark:hover:text-white transition-colors">
                  Back to Editing
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
