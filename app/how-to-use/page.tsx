import React from 'react';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

export default function HowToUsePage() {
  return (
    <main className="min-h-dvh bg-background-light dark:bg-background-dark text-gray-900 dark:text-white p-6 md:p-12">
      <div className="max-w-3xl mx-auto flex flex-col gap-12 pb-24">
        
        {/* Header */}
        <header className="flex flex-col gap-6">
          <Link href="/" className="inline-flex items-center gap-2 text-text-muted hover:text-gray-900 dark:hover:text-white transition-colors font-medium text-sm">
             <ArrowLeft size={16} /> Back to Dashboard
          </Link>
          <div className="flex flex-col gap-3">
             <h1 className="text-4xl md:text-5xl font-black tracking-tight flex items-center gap-4">
                🍔 The Burger Method
             </h1>
             <p className="text-lg text-text-muted font-medium">
                A structured project management and focus tool built on a unique layering philosophy. In this app, every detail has its place. We don't just "do tasks"—we build a complete meal.
             </p>
          </div>
        </header>

        {/* The Ingredients */}
        <section className="flex flex-col gap-8">
           <h2 className="text-2xl font-black tracking-tight">The Ingredients</h2>
           
           <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Bun */}
              <div className="bg-black/5 dark:bg-white/5 p-8 rounded-3xl flex flex-col gap-4 shadow-sm">
                 <span className="text-5xl">🍞</span>
                 <h3 className="text-xl font-bold">The Bun (Context)</h3>
                 <p className="text-sm text-text-muted font-medium leading-relaxed">
                   The container for everything. It defines the What, Why, Where, and For Whom. Without the bun, you just have a mess on your hands.
                 </p>
              </div>

              {/* Cheese */}
              <div className="bg-black/5 dark:bg-white/5 p-8 rounded-3xl flex flex-col gap-4 shadow-sm">
                 <span className="text-5xl">🧀</span>
                 <h3 className="text-xl font-bold">The Cheese (Strategy)</h3>
                 <p className="text-sm text-text-muted font-medium leading-relaxed">
                   The melty glue that holds it together. This defines the core scope and the strict Definition of Done. Without the cheese, the layers fall apart.
                 </p>
              </div>

              {/* Meat */}
              <div className="bg-black/5 dark:bg-white/5 p-8 rounded-3xl flex flex-col gap-4 shadow-sm">
                 <span className="text-5xl">🥩</span>
                 <h3 className="text-xl font-bold">The Meat (Overview)</h3>
                 <p className="text-sm text-text-muted font-medium leading-relaxed">
                   The core substance. The Dashboard and the high-level summary of the project itself. Clicking into a project reveals the Meat.
                 </p>
              </div>

              {/* Onion */}
              <div className="bg-black/5 dark:bg-white/5 p-8 rounded-3xl flex flex-col gap-4 shadow-sm">
                 <span className="text-5xl">🧅</span>
                 <h3 className="text-xl font-bold">The Onion (Execution)</h3>
                 <p className="text-sm text-text-muted font-medium leading-relaxed">
                   Sharp, pungent layers of intent. Specific, Measurable, Achievable, Relevant, and Time-bound SMART goals that add flavor and direction.
                 </p>
              </div>

              {/* Tomato */}
              <div className="bg-black/5 dark:bg-white/5 p-8 rounded-3xl flex flex-col gap-4 shadow-sm">
                 <span className="text-5xl">🍅</span>
                 <h3 className="text-xl font-bold">The Tomato (Analytics)</h3>
                 <p className="text-sm text-text-muted font-medium leading-relaxed">
                   The fresh, active juice of the project. Real-time execution tracked via the Focus Timer using the Pomodoro technique.
                 </p>
              </div>
           </div>
        </section>

        {/* How to use */}
        <section className="flex flex-col gap-8 mt-4">
           <h2 className="text-2xl font-black tracking-tight">How to cook</h2>
           
           <div className="flex flex-col gap-4">
              <div className="bg-surface-light dark:bg-[#1a1814] p-6 rounded-2xl flex items-start gap-4">
                 <div className="bg-primary/20 text-primary-darker dark:text-primary size-8 rounded-full flex items-center justify-center font-black shrink-0">1</div>
                 <div className="flex flex-col gap-1">
                    <h4 className="font-bold">Create a New Burger</h4>
                    <p className="text-sm text-text-muted font-medium">Go to the Dashboard (The Meat) and click "New Burger". The wizard will guide you through baking the Bun and melting the Cheese.</p>
                 </div>
              </div>

              <div className="bg-surface-light dark:bg-[#1a1814] p-6 rounded-2xl flex items-start gap-4">
                 <div className="bg-primary/20 text-primary-darker dark:text-primary size-8 rounded-full flex items-center justify-center font-black shrink-0">2</div>
                 <div className="flex flex-col gap-1">
                    <h4 className="font-bold">Add Onion Layers</h4>
                    <p className="text-sm text-text-muted font-medium">Inside your project, go to the 🧅 The Onion tab. Break your project down into actionable SMART goals and micro-tasks.</p>
                 </div>
              </div>

              <div className="bg-surface-light dark:bg-[#1a1814] p-6 rounded-2xl flex items-start gap-4">
                 <div className="bg-primary/20 text-primary-darker dark:text-primary size-8 rounded-full flex items-center justify-center font-black shrink-0">3</div>
                 <div className="flex flex-col gap-1">
                    <h4 className="font-bold">Squeeze the Tomato</h4>
                    <p className="text-sm text-text-muted font-medium">Use the floating Focus Timer (Tomato Session) on the Dashboard to execute your tasks with deep work sessions.</p>
                 </div>
              </div>
           </div>
        </section>

        {/* CTA */}
        <div className="mt-8 flex justify-center">
           <Link href="/" className="bg-primary hover:bg-primary-darker text-background-dark px-8 py-4 rounded-full font-black tracking-wide transition-colors shadow-sm shadow-primary/20">
              Start Cooking Now
           </Link>
        </div>

      </div>
    </main>
  );
}
