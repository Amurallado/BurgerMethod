"use client";

import React, { useState } from 'react';
import pb from '@/lib/pocketbase';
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
        const data = {
          email,
          password,
          passwordConfirm: password,
          emailVisibility: true,
        };
        await pb.collection('users').create(data);
        await pb.collection('users').authWithPassword(email, password);
        setMessage({ type: 'success', text: 'Account created! Welcome.' });
      } else {
        await pb.collection('users').authWithPassword(email, password);
        window.location.reload(); // Refresh to update auth state in Home
      }
    } catch (error: any) {
      setMessage({ type: 'error', text: error.message });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card p-32 max-w-md w-full mx-auto flex flex-col gap-24">
      <div className="flex flex-col gap-4 text-center">
        <h2 className="text-2xl font-bold tracking-tight text-white">
          {isSignUp ? 'Create Account' : 'Sign In'}
        </h2>
        <p className="text-neutral-500 text-sm">
          {isSignUp ? 'Start your journey today.' : 'Welcome back to your dashboard.'}
        </p>
      </div>

      <form onSubmit={handleAuth} className="flex flex-col gap-12">
        <div className="space-y-1">
          <label className="text-[10px] font-bold uppercase tracking-wider text-neutral-500">Email Address</label>
          <div className="relative">
            <Mail className="absolute left-12 top-1/2 -translate-y-1/2 text-neutral-600" size={16} />
            <input
              type="email"
              placeholder="you@example.com"
              required
              className="w-full bg-neutral-900 border border-neutral-800 rounded-sm pl-40 pr-12 py-10 text-white outline-none focus:border-white/20 transition-all text-sm"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
        </div>

        <div className="space-y-1">
          <label className="text-[10px] font-bold uppercase tracking-wider text-neutral-500">Password</label>
          <div className="relative">
            <Lock className="absolute left-12 top-1/2 -translate-y-1/2 text-neutral-600" size={16} />
            <input
              type="password"
              placeholder="••••••••"
              required
              className="w-full bg-neutral-900 border border-neutral-800 rounded-sm pl-40 pr-12 py-10 text-white outline-none focus:border-white/20 transition-all text-sm"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
        </div>

        {message && (
          <p className={`text-xs ${message.type === 'error' ? 'text-red-400' : 'text-neutral-400'} text-center mt-4`}>
            {message.text}
          </p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="bg-white hover:bg-neutral-200 text-black font-bold py-10 rounded-sm flex items-center justify-center gap-8 transition-all active:scale-[0.98] disabled:opacity-50 mt-8 text-sm"
        >
          {loading ? <Loader2 className="animate-spin" size={16} /> : null}
          {isSignUp ? 'Sign Up' : 'Sign In'}
        </button>
      </form>

      <button
        onClick={() => setIsSignUp(!isSignUp)}
        className="text-neutral-500 text-xs hover:text-white transition-all text-center"
      >
        {isSignUp ? 'Already have an account? Sign In' : "Don't have an account? Sign Up"}
      </button>
    </div>
  );
};
