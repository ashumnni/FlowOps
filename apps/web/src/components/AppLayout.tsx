'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '@/lib/auth-context';
import { useSocket } from '@/lib/socket-context';
import { Sidebar } from './Sidebar';
import { TopNav } from './TopNav';
import { GlobalSearchModal } from './GlobalSearchModal';
import { useRouter } from 'next/navigation';
import { Zap, X, CheckCircle2, Bell } from 'lucide-react';

interface ToastItem {
  id: string;
  title: string;
  message: string;
  tone: 'blue' | 'emerald' | 'sky';
}

export function AppLayout({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  const { latestEvent } = useSocket();
  const [searchOpen, setSearchOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const router = useRouter();

  const pushToast = useCallback((toast: Omit<ToastItem, 'id'>) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev.slice(-2), { ...toast, id }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4500);
  }, []);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('flowops_sidebar_collapsed');
      if (saved === 'true') setSidebarCollapsed(true);
    }
  }, []);

  const toggleSidebar = useCallback(() => {
    setSidebarCollapsed((prev) => {
      const next = !prev;
      try {
        localStorage.setItem('flowops_sidebar_collapsed', String(next));
      } catch {
        // ignore
      }
      return next;
    });
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      } else if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'b') {
        e.preventDefault();
        toggleSidebar();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [toggleSidebar]);

  useEffect(() => {
    const handleCustomToast = (e: Event) => {
      const detail = (e as CustomEvent<Omit<ToastItem, 'id'>>).detail;
      if (detail) pushToast(detail);
    };
    window.addEventListener('flowops:toast', handleCustomToast);
    return () => window.removeEventListener('flowops:toast', handleCustomToast);
  }, [pushToast]);

  useEffect(() => {
    if (!latestEvent) return;
    if (latestEvent.type === 'notification:new') {
      pushToast({
        title: 'Live Notification',
        message: latestEvent.payload?.title || latestEvent.payload?.message || 'New workspace update received',
        tone: 'blue',
      });
    } else if (latestEvent.type === 'workflow:executed') {
      pushToast({
        title: 'Workflow Executed',
        message: latestEvent.payload?.ruleName || 'Automated rule triggered successfully',
        tone: 'emerald',
      });
    } else if (latestEvent.type === 'task:status_changed') {
      pushToast({
        title: 'Task Updated',
        message: `${latestEvent.payload?.title || 'Task'} moved to ${latestEvent.payload?.status || 'new stage'}`,
        tone: 'sky',
      });
    }
  }, [latestEvent, pushToast]);

  if (loading) {
    return (
      <div className="h-screen w-screen flex flex-col items-center justify-center bg-[#F4F6FA] dark:bg-[#0B0D12] text-slate-700 dark:text-slate-200 mesh-bg">
        <div className="relative">
          <div className="h-12 w-12 rounded-2xl bg-gradient-to-br from-blue-600 to-sky-500 flex items-center justify-center text-white font-black text-xl shadow-lg shadow-blue-600/25 animate-pulse">
            F
          </div>
        </div>
        <p className="text-xs font-mono tracking-widest uppercase text-slate-500 dark:text-slate-400 mt-5">
          Initializing FlowOps Workspace...
        </p>
      </div>
    );
  }

  if (!user) {
    if (typeof window !== 'undefined') {
      router.push('/login');
    }
    return null;
  }

  return (
    <div className="min-h-screen bg-[#F4F6FA] dark:bg-[#0B0D12] text-slate-900 dark:text-slate-100 flex mesh-bg">
      {/* Floating Detached Sidebar */}
      <Sidebar collapsed={sidebarCollapsed} onToggleCollapse={toggleSidebar} />

      {/* Main Content Area */}
      <div
        className={`flex-1 flex flex-col min-h-screen transition-all duration-300 ${
          sidebarCollapsed ? 'pl-[5.75rem]' : 'pl-[5.75rem] sm:pl-[17rem]'
        }`}
      >
        <TopNav onOpenSearch={() => setSearchOpen(true)} />
        <main className="flex-1 p-6 max-w-7xl w-full mx-auto">{children}</main>
      </div>

      {/* Global Command Palette */}
      <GlobalSearchModal isOpen={searchOpen} onClose={() => setSearchOpen(false)} />

      {/* Live Toast Stack */}
      {toasts.length > 0 && (
        <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-2.5 max-w-sm w-full pointer-events-none">
          {toasts.map((t) => (
            <div
              key={t.id}
              className="pointer-events-auto flex items-start gap-3 p-3.5 rounded-xl bg-white dark:bg-[#161A23] border border-slate-200 dark:border-white/[0.12] shadow-xl animate-in slide-in-from-bottom-3 duration-200"
            >
              <div
                className={`h-7 w-7 rounded-lg flex items-center justify-center shrink-0 ${
                  t.tone === 'emerald'
                    ? 'bg-emerald-50 dark:bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                    : t.tone === 'sky'
                    ? 'bg-sky-50 dark:bg-sky-500/15 text-sky-600 dark:text-sky-400'
                    : 'bg-blue-50 dark:bg-blue-500/15 text-blue-600 dark:text-blue-400'
                }`}
              >
                {t.tone === 'emerald' ? <CheckCircle2 size={15} /> : t.tone === 'sky' ? <Zap size={15} /> : <Bell size={15} />}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-bold text-slate-900 dark:text-white">{t.title}</p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate mt-0.5">{t.message}</p>
              </div>
              <button
                onClick={() => setToasts((prev) => prev.filter((item) => item.id !== t.id))}
                className="text-slate-400 hover:text-slate-700 dark:hover:text-white p-0.5"
              >
                <X size={14} />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
