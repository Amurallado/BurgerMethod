"use client";

import React, { useState, useEffect } from 'react';
import { useProfileStore } from '@/lib/profile-store';
import { Loader2, User, LayoutGrid } from 'lucide-react';

export const UserAuthForm: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [name, setName] = useState('');
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);
  const setProfile = useProfileStore((state) => state.setProfile);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    setLoading(true);
    setProfile(name.trim());

    // Small delay for visual feedback
    setTimeout(() => {
      setLoading(false);
      window.location.reload();
    }, 300);
  };

  return (
    <div className="card p-12 max-w-md w-full mx-auto flex flex-col gap-8 items-center bg-surface-light dark:bg-surface-dark border border-border-light dark:border-border-dark">
      <div className="bg-primary size-16 rounded-xl flex items-center justify-center text-background-dark mb-2">
         <LayoutGrid size={32} />
      </div>
      <div className="flex flex-col gap-2 text-center w-full">
        <h2 className="text-3xl font-bold tracking-tight text-gray-900 dark:text-white">
          Welcome to ProjectFlow
        </h2>
        <p className="text-text-muted text-sm font-medium">
          Enter your name to start managing your projects.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-4 w-full">
        <div className="space-y-1.5">
          <label className="text-[10px] font-bold uppercase tracking-wider text-text-muted ml-1">Your Name</label>
          <div className="relative">
            <User className="absolute left-4 top-1/2 -translate-y-1/2 text-text-muted" size={18} />
            <input
              type="text"
              placeholder="e.g., Alex Morgan"
              required
              className="w-full bg-background-light dark:bg-background-dark border border-border-light dark:border-border-dark rounded-lg pl-11 pr-4 py-3 text-gray-900 dark:text-white outline-none focus:border-primary transition-all text-sm placeholder:text-text-muted focus:ring-1 focus:ring-primary/20"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={!mounted ? false : (loading || !name.trim())}
          className="bg-primary hover:bg-primary-darker text-background-dark font-bold py-3.5 rounded-lg flex items-center justify-center gap-2 transition-all active:scale-[0.98] disabled:opacity-50 disabled:bg-border-dark disabled:text-text-muted mt-4 text-sm w-full shadow-sm shadow-primary/20"
        >
          {loading ? <Loader2 className="animate-spin" size={18} /> : null}
          Get Started
        </button>
      </form>
    </div>
  );
};
