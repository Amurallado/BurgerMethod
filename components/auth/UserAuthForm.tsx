"use client";

import React, { useState } from 'react';
import { supabase } from '@/lib/supabase';
import { Loader2, Mail, Lock } from 'lucide-react';

export const UserAuthForm: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSignUp, setIsSignUp] = useState(false);
  const [message, setMessage] = useState<{ type: 'error' | 'success', text: string } | null>(null);

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);

    try {
      if (isSignUp) {
        const { error } = await supabase.auth.signUp({ email, password });
        if (error) throw error;
        setMessage({ type: 'success', text: 'Check your email for the confirmation link!' });
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        // Auth state change will trigger refresh in Home
      }
    } catch (error: any) {
      setMessage({ type: 'error', text: error.message });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white/5 border border-white/10 p-48 rounded-card max-w-md w-full mx-auto flex flex-col gap-32">
      <div className="flex flex-col gap-8 text-center">
        <h2 className="text-3xl font-black tracking-tighter text-future-purple">
          {isSignUp ? 'Join the Ecosystem' : 'Welcome Back'}
        </h2>
        <p className="text-white/40 text-sm">
          {isSignUp ? 'Start planting your productivity seeds.' : 'Your forest is waiting for you.'}
        </p>
      </div>

      <form onSubmit={handleAuth} className="flex flex-col gap-16">
        <div className="space-y-4">
          <label className="text-xs font-bold uppercase tracking-widest text-white/30">Email</label>
          <div className="relative">
            <Mail className="absolute left-16 top-1/2 -translate-y-1/2 text-white/20" size={18} />
            <input
              type="email"
              placeholder="you@example.com"
              required
              className="w-full bg-white/5 border border-white/10 rounded-pill px-48 py-16 text-white outline-none focus:border-future-purple/50 transition-all"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
        </div>

        <div className="space-y-4">
          <label className="text-xs font-bold uppercase tracking-widest text-white/30">Password</label>
          <div className="relative">
            <Lock className="absolute left-16 top-1/2 -translate-y-1/2 text-white/20" size={18} />
            <input
              type="password"
              placeholder="••••••••"
              required
              className="w-full bg-white/5 border border-white/10 rounded-pill px-48 py-16 text-white outline-none focus:border-future-purple/50 transition-all"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
        </div>

        {message && (
          <p className={`text-sm ${message.type === 'error' ? 'text-red-400' : 'text-green-400'} text-center italic`}>
            {message.text}
          </p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="bg-future-purple hover:bg-future-purple/80 text-white font-bold py-16 rounded-pill flex items-center justify-center gap-12 transition-all hover:scale-105 active:scale-95 disabled:opacity-50 mt-16"
        >
          {loading ? <Loader2 className="animate-spin" /> : null}
          {isSignUp ? 'Sign Up' : 'Sign In'}
        </button>
      </form>

      <button
        onClick={() => setIsSignUp(!isSignUp)}
        className="text-white/40 text-sm hover:text-white transition-all text-center"
      >
        {isSignUp ? 'Already have an account? Sign In' : "Don't have an account? Sign Up"}
      </button>
    </div>
  );
};
