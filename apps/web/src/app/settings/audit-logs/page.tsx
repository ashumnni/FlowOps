'use client';

import React, { useState, useEffect } from 'react';
import { AppLayout } from '@/components/AppLayout';
import { apiFetch } from '@/lib/api';
import { ShieldAlert, RefreshCw, Loader2, ArrowLeft, Sparkles } from 'lucide-react';
import Link from 'next/link';

export default function AuditLogsPage() {
  const [logs, setLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchLogs = () => {
    setLoading(true);
    apiFetch('/audit-logs')
      .then((res) => setLogs(res))
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchLogs();
  }, []);

  return (
    <AppLayout>
      <div className="space-y-6">
        <Link
          href="/settings"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition"
        >
          <ArrowLeft size={14} />
          <span>Back to Settings</span>
        </Link>

        <div className="flex items-center justify-between">
          <div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-blue-500/10 text-blue-400 font-mono text-[11px] mb-2 border border-blue-500/20">
              <Sparkles size={11} />
              <span>Immutable Forensic Ledger</span>
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">Security & Audit Logs</h1>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Comprehensive tamper-evident log of all privileged mutations, authentications, and tenant operations.
            </p>
          </div>

          <button
            onClick={fetchLogs}
            className="p-2 rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-white/[0.03] text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition shadow-sm"
            title="Refresh Logs"
          >
            <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
          </button>
        </div>

        {/* Audit Logs Table */}
        <div className="rounded-xl glass-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-700 dark:text-slate-300">
              <thead className="bg-slate-50/80 dark:bg-white/[0.02] uppercase text-[10px] tracking-wider text-slate-500 dark:text-slate-400 font-mono font-semibold border-b border-slate-200/80 dark:border-white/[0.06]">
                <tr>
                  <th className="px-5 py-3.5">Actor</th>
                  <th className="px-5 py-3.5">Action</th>
                  <th className="px-5 py-3.5">Resource</th>
                  <th className="px-5 py-3.5">IP Address</th>
                  <th className="px-5 py-3.5">Timestamp</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.04] font-mono text-[11px]">
                {loading ? (
                  <tr>
                    <td colSpan={5} className="px-5 py-8 text-center text-slate-500 dark:text-slate-400">
                      <Loader2 size={16} className="animate-spin inline mr-2 text-blue-400" />
                      Loading audit logs...
                    </td>
                  </tr>
                ) : logs.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-5 py-8 text-center text-slate-500 dark:text-slate-400 font-sans text-xs">
                      No security audit events recorded.
                    </td>
                  </tr>
                ) : (
                  logs.map((log) => (
                    <tr key={log.id} className="hover:bg-slate-50/80 dark:bg-white/[0.02] transition">
                      <td className="px-5 py-3 font-sans font-semibold text-slate-900 dark:text-white">
                        {log.user?.name || 'System Service'}
                      </td>
                      <td className="px-5 py-3 font-bold text-blue-400">{log.action}</td>
                      <td className="px-5 py-3 text-slate-500 dark:text-slate-400">{log.resource}</td>
                      <td className="px-5 py-3 text-slate-500 dark:text-slate-400">{log.ipAddress || '127.0.0.1'}</td>
                      <td className="px-5 py-3 text-slate-500 dark:text-slate-400">{new Date(log.createdAt).toLocaleString()}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
