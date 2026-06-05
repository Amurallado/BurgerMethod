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
    <div className="card p-12 max-w-md w-full mx-auto flex flex-col gap-8 items-center bg-surface-light dark:bg-[#1a1814] shadow-sm rounded-3xl">
      <div className="bg-primary size-16 rounded-xl flex items-center justify-center text-background-dark mb-2">
         <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="currentColor">
            <path d="M4 10C4 6.68629 8 4 12 4C16 4 20 6.68629 20 10H4Z" />
            <rect x="2" y="12" width="20" height="3" rx="1.5" />
            <path d="M4 17C4 19.2091 6 21 12 21C18 21 20 19.2091 20 17H4Z" />
         </svg>
      </div>
      <div className="flex flex-col gap-2 text-center w-full">
        <h2 className="text-3xl font-bold tracking-tight text-gray-900 dark:text-white">
          Welcome to Burger Method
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
              className="w-full bg-black/5 dark:bg-white/5 rounded-xl pl-11 pr-4 py-3 text-gray-900 dark:text-white outline-none focus:ring-2 focus:ring-primary/50 transition-all text-sm placeholder:text-text-muted"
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
