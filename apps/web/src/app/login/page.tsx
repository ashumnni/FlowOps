'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/lib/auth-context';
import { Shield, Sparkles, ArrowRight, Loader2, AlertCircle } from 'lucide-react';

export default function LoginPage() {
  const { login, quickDemoLogin, loading } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setError('Please provide both email and password');
      return;
    }

    try {
      setError(null);
      setSubmitting(true);
      await login(email, password);
    } catch (err: any) {
      setError(err.message || 'Login failed. Please check your credentials.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDemoClick = async (role: 'SUPER_ADMIN' | 'ORG_ADMIN' | 'MANAGER' | 'EMPLOYEE') => {
    try {
      setError(null);
      setSubmitting(true);
      await quickDemoLogin(role);
    } catch (err: any) {
      setError(err.message || 'Quick demo login failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F4F6FA] dark:bg-[#0B0D12] flex flex-col justify-center py-12 sm:px-6 lg:px-8 text-slate-900 dark:text-slate-100 mesh-bg selection:bg-blue-500 selection:text-slate-900 dark:text-white">
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
        <Link href="/" className="inline-flex items-center gap-3 group">
          <div className="h-10 w-10 rounded-lg bg-gradient-to-br from-blue-600 to-sky-500 flex items-center justify-center text-white font-black text-xl shadow-lg shadow-blue-500/20 group-hover:scale-105 transition-transform duration-200">
            F
          </div>
          <span className="font-extrabold text-2xl tracking-tight text-slate-900 dark:text-white">FlowOps</span>
        </Link>
        <h2 className="mt-6 text-2xl font-bold tracking-tight text-slate-900 dark:text-white">Sign in to your workspace</h2>
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-500 dark:text-slate-400">
          Or{' '}
          <Link href="/register" className="font-semibold text-blue-400 hover:text-blue-300">
            register a new organization
          </Link>
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md px-4 sm:px-0">
        <div className="bg-white dark:bg-[#12151C] border border-slate-200 dark:border-white/[0.08] py-8 px-6 sm:px-10 shadow-2xl rounded-xl">
          {/* Quick Demo Switcher */}
          <div className="mb-6 p-3.5 rounded-lg bg-slate-50 dark:bg-[#161A23] border border-blue-500/25">
            <div className="flex items-center gap-1.5 text-xs font-mono font-semibold text-blue-400 mb-2.5">
              <Sparkles size={13} />
              <span>1-Click Instant Demo Login:</span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => handleDemoClick('ORG_ADMIN')}
                disabled={submitting}
                className="px-2.5 py-2 text-[11px] font-medium rounded-lg bg-slate-50/80 dark:bg-white/[0.02] hover:bg-blue-500/15 text-slate-800 dark:text-slate-800 dark:text-slate-200 border border-white/[0.07] hover:border-blue-500/40 transition text-left"
              >
                <strong className="text-slate-900 dark:text-white block font-sans">Alex Vance</strong>
                <span className="text-[10px] text-blue-400 font-mono">Org Admin</span>
              </button>
              <button
                type="button"
                onClick={() => handleDemoClick('MANAGER')}
                disabled={submitting}
                className="px-2.5 py-2 text-[11px] font-medium rounded-lg bg-slate-50/80 dark:bg-white/[0.02] hover:bg-blue-500/15 text-slate-800 dark:text-slate-800 dark:text-slate-200 border border-white/[0.07] hover:border-blue-500/40 transition text-left"
              >
                <strong className="text-slate-900 dark:text-white block font-sans">Sarah Connor</strong>
                <span className="text-[10px] text-emerald-400 font-mono">Manager</span>
              </button>
              <button
                type="button"
                onClick={() => handleDemoClick('EMPLOYEE')}
                disabled={submitting}
                className="px-2.5 py-2 text-[11px] font-medium rounded-lg bg-slate-50/80 dark:bg-white/[0.02] hover:bg-blue-500/15 text-slate-800 dark:text-slate-800 dark:text-slate-200 border border-white/[0.07] hover:border-blue-500/40 transition text-left"
              >
                <strong className="text-slate-900 dark:text-white block font-sans">Marcus Brody</strong>
                <span className="text-[10px] text-emerald-400 font-mono">Employee</span>
              </button>
              <button
                type="button"
                onClick={() => handleDemoClick('SUPER_ADMIN')}
                disabled={submitting}
                className="px-2.5 py-2 text-[11px] font-medium rounded-lg bg-slate-50/80 dark:bg-white/[0.02] hover:bg-blue-500/15 text-slate-800 dark:text-slate-800 dark:text-slate-200 border border-white/[0.07] hover:border-blue-500/40 transition text-left"
              >
                <strong className="text-slate-900 dark:text-white block font-sans">Elena Rostova</strong>
                <span className="text-[10px] text-sky-400 font-mono">Super Admin</span>
              </button>
            </div>
          </div>

          {error && (
            <div className="mb-4 p-3 rounded-lg bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs flex items-center gap-2">
              <AlertCircle size={15} className="shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form className="space-y-4" onSubmit={handleSubmit}>
            <div>
              <label className="block text-xs font-medium text-slate-500 dark:text-slate-500 dark:text-slate-400 mb-1">Work Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@company.com"
                required
                className="w-full px-3.5 py-2 rounded-lg bg-slate-50 dark:bg-white/[0.03] border border-slate-200 dark:border-white/[0.08] text-slate-900 dark:text-white placeholder:text-slate-500 dark:text-slate-500 text-xs focus:outline-none focus:border-blue-500 transition"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-500 dark:text-slate-500 dark:text-slate-400 mb-1">Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
                className="w-full px-3.5 py-2 rounded-lg bg-slate-50 dark:bg-white/[0.03] border border-slate-200 dark:border-white/[0.08] text-slate-900 dark:text-white placeholder:text-slate-500 dark:text-slate-500 text-xs focus:outline-none focus:border-blue-500 transition"
              />
            </div>

            <button
              type="submit"
              disabled={submitting || loading}
              className="w-full py-2.5 rounded-lg font-bold text-xs text-white bg-gradient-to-r from-blue-600 to-sky-500 hover:from-blue-300 hover:to-blue-400 shadow-lg shadow-blue-500/20 transition flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {submitting ? (
                <>
                  <Loader2 size={15} className="animate-spin" />
                  <span>Authenticating...</span>
                </>
              ) : (
                <>
                  <span>Sign In</span>
                  <ArrowRight size={15} />
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
