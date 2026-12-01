'use client';

import React, { useState, useEffect } from 'react';
import { AppLayout } from '@/components/AppLayout';
import { apiFetch } from '@/lib/api';
import {
  BarChart3,
  Download,
  Printer,
  TrendingUp,
  Clock,
  Zap,
  Loader2,
  Sparkles,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  PieChart,
  Pie,
  Cell,
} from 'recharts';

export default function AnalyticsPage() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    apiFetch('/analytics/overview')
      .then((res) => setData(res))
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  const handleExportCsv = async () => {
    try {
      const token = localStorage.getItem('flowops_token');
      const orgId = localStorage.getItem('flowops_org_id');
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api/v1'}/analytics/export`, {
        headers: {
          Authorization: `Bearer ${token}`,
          'X-Organization-Id': orgId || '',
        },
      });
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'flowops_operations_report.csv';
      a.click();
    } catch (e) {
      alert('Failed to export CSV report');
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const COLORS = ['#2563EB', '#10B981', '#10B981', '#2563EB', '#EF4444'];

  return (
    <AppLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-blue-500/10 text-blue-400 font-mono text-[11px] mb-2 border border-blue-500/20">
              <Sparkles size={11} />
              <span>Operational Telemetry</span>
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">Operations & Performance Analytics</h1>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Data-backed business reports, deadline compliance, and transparent productivity scores.
            </p>
          </div>

          <div className="flex items-center gap-2 self-start sm:self-auto">
            <button
              onClick={handlePrint}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-white/[0.03] text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/[0.06] transition shadow-sm"
            >
              <Printer size={13} />
              <span>Print Report</span>
            </button>
            <button
              onClick={handleExportCsv}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-blue-600 to-sky-600 hover:from-blue-500 hover:to-sky-500 text-xs font-semibold text-slate-900 dark:text-white shadow-lg shadow-blue-500/20 transition"
            >
              <Download size={14} />
              <span>Export CSV</span>
            </button>
          </div>
        </div>

        {loading ? (
          <div className="h-64 flex items-center justify-center text-slate-500 dark:text-slate-400">
            <Loader2 className="h-6 w-6 animate-spin text-blue-500 mr-2" />
            <span className="text-xs font-mono">Generating analytical models...</span>
          </div>
        ) : (
          <>
            {/* Metric Summary Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="glass-card p-6 rounded-xl relative overflow-hidden">
                <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-blue-500 to-transparent" />
                <span className="text-xs text-slate-500 dark:text-slate-400 font-mono font-semibold uppercase">Sprint Velocity</span>
                <div className="text-3xl font-black text-blue-400 font-mono mt-1">
                  {data?.kpis?.taskCompletionRate || 0}%
                </div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-2">
                  Total completed deliverables vs. open work in pipeline.
                </p>
              </div>

              <div className="glass-card p-6 rounded-xl relative overflow-hidden">
                <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-emerald-400 to-transparent" />
                <span className="text-xs text-slate-500 dark:text-slate-400 font-mono font-semibold uppercase">Productivity Index</span>
                <div className="text-3xl font-black text-emerald-400 font-mono mt-1">
                  {data?.kpis?.teamProductivityScore || 0} <span className="text-xs font-sans text-slate-500 dark:text-slate-400">/ 100</span>
                </div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-2 font-mono">
                  0.6 * CompletionRate + 0.4 * (100 - OverdueRate)
                </p>
              </div>

              <div className="glass-card p-6 rounded-xl relative overflow-hidden">
                <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-rose-500 to-transparent" />
                <span className="text-xs text-slate-500 dark:text-slate-400 font-mono font-semibold uppercase">Overdue Triage</span>
                <div className="text-3xl font-black text-rose-400 font-mono mt-1">
                  {data?.kpis?.overdueTasks || 0} tasks
                </div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-2">
                  Tasks requiring immediate triage or deadline adjustments.
                </p>
              </div>
            </div>

            {/* Charts Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Department Workload Velocity */}
              <div className="glass-card p-6 rounded-xl">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-0.5">
                  Department Workload Distribution
                </h3>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mb-4">Total tasks allocated per business department</p>
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={data?.departmentStats || []} barGap={4}>
                      <XAxis dataKey="name" stroke="#64748B" fontSize={11} tickLine={false} axisLine={false} />
                      <YAxis stroke="#64748B" fontSize={11} tickLine={false} axisLine={false} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: '#141418',
                          borderColor: 'rgba(255,255,255,0.1)',
                          borderRadius: '12px',
                          color: '#FFF',
                          fontSize: '12px',
                        }}
                      />
                      <Bar dataKey="tasksCount" fill="#2563EB" radius={[4, 4, 0, 0]} name="Assigned Tasks" />
                      <Bar dataKey="completedCount" fill="#10B981" radius={[4, 4, 0, 0]} name="Completed" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Status Breakdown */}
              <div className="glass-card p-6 rounded-xl">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-0.5">
                  Pipeline Stage Distribution
                </h3>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mb-4">Current task statuses across all initiatives</p>
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={data?.statusDistribution || []}
                        dataKey="count"
                        nameKey="status"
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={85}
                        paddingAngle={5}
                      >
                        {(data?.statusDistribution || []).map((entry: any, index: number) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip
                        contentStyle={{
                          backgroundColor: '#141418',
                          borderColor: 'rgba(255,255,255,0.1)',
                          borderRadius: '12px',
                          color: '#FFF',
                          fontSize: '12px',
                        }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </AppLayout>
  );
}
