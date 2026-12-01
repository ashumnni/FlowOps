'use client';

import React, { useState, useEffect } from 'react';
import { AppLayout } from '@/components/AppLayout';
import { apiFetch } from '@/lib/api';
import { useSocket } from '@/lib/socket-context';
import {
  Bell,
  CheckCheck,
  CheckCircle2,
  Clock,
  GitFork,
  MessageSquare,
  ChevronRight,
  Loader2,
  Sparkles,
} from 'lucide-react';
import Link from 'next/link';

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const { setUnreadNotifications } = useSocket();

  const loadNotifications = () => {
    setLoading(true);
    apiFetch('/notifications')
      .then((res) => {
        setNotifications(res.notifications || []);
        setUnreadNotifications(res.unreadCount || 0);
      })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadNotifications();
  }, []);

  const handleMarkAsRead = async (id: string) => {
    try {
      await apiFetch(`/notifications/${id}/read`, { method: 'PATCH' });
      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, isRead: true } : n))
      );
      setUnreadNotifications((prev) => Math.max(0, prev - 1));
    } catch (e) {
      alert('Failed to mark notification as read');
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await apiFetch('/notifications/read-all', { method: 'POST' });
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
      setUnreadNotifications(0);
    } catch (e) {
      alert('Failed to mark all as read');
    }
  };

  const getIcon = (type: string) => {
    switch (type) {
      case 'TASK_ASSIGNED':
        return <CheckCircle2 size={16} className="text-blue-400" />;
      case 'DEADLINE_REMINDER':
        return <Clock size={16} className="text-blue-400" />;
      case 'WORKFLOW_EXECUTION':
        return <GitFork size={16} className="text-purple-400" />;
      case 'NEW_COMMENT':
        return <MessageSquare size={16} className="text-emerald-400" />;
      default:
        return <Bell size={16} className="text-slate-500 dark:text-slate-400" />;
    }
  };

  return (
    <AppLayout>
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-blue-500/10 text-blue-400 font-mono text-[11px] mb-2 border border-blue-500/20">
              <Sparkles size={11} />
              <span>Real-Time Broadcasts</span>
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">Notification Feed</h1>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Live updates dispatched by workflow executions, task assignments, and workspace activities.
            </p>
          </div>

          <button
            onClick={handleMarkAllRead}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-white/[0.03] text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/[0.06] transition shadow-sm font-mono"
          >
            <CheckCheck size={14} className="text-blue-400" />
            <span>Mark All Read</span>
          </button>
        </div>

        {/* Notifications List */}
        {loading ? (
          <div className="h-64 flex items-center justify-center text-slate-500 dark:text-slate-400">
            <Loader2 className="h-6 w-6 animate-spin text-blue-500 mr-2" />
            <span className="text-xs font-mono">Syncing notifications...</span>
          </div>
        ) : notifications.length === 0 ? (
          <div className="py-20 text-center border border-dashed border-slate-200 dark:border-white/[0.08] rounded-xl">
            <Bell className="mx-auto h-10 w-10 text-slate-500 dark:text-slate-400 mb-3" />
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">All caught up!</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">No pending notifications at this time.</p>
          </div>
        ) : (
          <div className="rounded-xl glass-card overflow-hidden divide-y divide-white/[0.04]">
            {notifications.map((n) => (
              <div
                key={n.id}
                onClick={() => !n.isRead && handleMarkAsRead(n.id)}
                className={`p-4 flex items-start justify-between gap-4 transition cursor-pointer ${
                  n.isRead
                    ? 'hover:bg-slate-50/80 dark:bg-white/[0.02] opacity-75'
                    : 'bg-blue-600/10 hover:bg-blue-600/15'
                }`}
              >
                <div className="flex items-start gap-3.5">
                  <div className="mt-0.5 p-2 rounded-xl bg-slate-100/80 dark:bg-white/[0.04] border border-slate-200/80 dark:border-white/[0.06] shrink-0">
                    {getIcon(n.type)}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h4 className="text-xs font-bold text-slate-900 dark:text-white">{n.title}</h4>
                      {!n.isRead && (
                        <span className="h-1.5 w-1.5 rounded-full bg-blue-400 shadow-[0_0_8px_#60A5FA]" />
                      )}
                    </div>
                    <p className="text-xs text-slate-700 dark:text-slate-300 mt-0.5 leading-relaxed">{n.message}</p>
                    <span className="text-[10px] text-slate-500 dark:text-slate-400 font-mono mt-1 block">
                      {new Date(n.createdAt).toLocaleString()}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {n.link && (
                    <Link
                      href={n.link}
                      className="p-1 rounded-lg text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition"
                      title="Inspect"
                    >
                      <ChevronRight size={16} />
                    </Link>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </AppLayout>
  );
}
