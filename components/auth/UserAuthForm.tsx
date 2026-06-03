"use client";

import React, { useState, useEffect } from 'react';
import { useProfileStore } from '@/lib/profile-store';
import { Loader2, User } from 'lucide-react';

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
    <div className="card p-12 max-w-md w-full mx-auto flex flex-col gap-8">
      <div className="flex flex-col gap-2 text-center">
        <h2 className="text-2xl font-bold tracking-tight text-meat">
          Welcome
        </h2>
        <p className="text-meat-300 text-sm">
          Enter your name to start managing your projects.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <div className="space-y-1">
          <label className="text-[10px] font-bold uppercase tracking-wider text-meat-300">Your Name</label>
          <div className="relative">
            <User className="absolute left-4 top-1/2 -translate-y-1/2 text-meat-300" size={16} />
            <input
              type="text"
              placeholder="e.g., Alex"
              required
              className="w-full bg-bun-50 border border-bun-300 rounded-sm pl-11 pr-4 py-3 text-meat outline-none focus:border-bun-600 transition-all text-sm placeholder:text-bun-600"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={!mounted ? false : (loading || !name.trim())}
          className="bg-lettuce hover:bg-lettuce-600 text-meat-900 font-bold py-3 rounded-sm flex items-center justify-center gap-2 transition-all active:scale-[0.98] disabled:opacity-50 disabled:bg-bun-100 disabled:text-bun-600 mt-3 text-sm"
        >
          {loading ? <Loader2 className="animate-spin" size={16} /> : null}
          Get Started
        </button>
      </form>
    </div>
  );
};
