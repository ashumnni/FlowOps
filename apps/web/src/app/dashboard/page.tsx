'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { AppLayout } from '@/components/AppLayout';
import { useAuth } from '@/lib/auth-context';
import { apiFetch } from '@/lib/api';
import Link from 'next/link';
import {
  Users,
  FolderKanban,
  CheckSquare,
  Clock,
  AlertTriangle,
  TrendingUp,
  GitFork,
  ArrowUpRight,
  Loader2,
  RefreshCw,
  Plus,
  ArrowRight,
  Sparkles,
  Download,
  X,
  Activity,
  Check,
  BarChart2,
  LineChart as LineChartIcon,
  Layers,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  CartesianGrid,
} from 'recharts';

export default function DashboardOverviewPage() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [filterPeriod, setFilterPeriod] = useState<'7d' | '30d' | '90d'>('30d');
  const [chartMode, setChartMode] = useState<'bar' | 'area'>('bar');

  // Quick-create task modal
  const [quickTaskOpen, setQuickTaskOpen] = useState(false);
  const [taskTitle, setTaskTitle] = useState('');
  const [taskProjectId, setTaskProjectId] = useState('');
  const [taskPriority, setTaskPriority] = useState('MEDIUM');
  const [creatingTask, setCreatingTask] = useState(false);
  const [updatingTaskId, setUpdatingTaskId] = useState<string | null>(null);

  const { data: overviewBundle, isLoading: loading, isFetching } = useQuery({
    queryKey: ['dashboard-overview'],
    queryFn: async () => {
      const [overviewRes, tasksRes, projectsRes] = await Promise.all([
        apiFetch('/analytics/overview'),
        apiFetch('/tasks').catch(() => []),
        apiFetch('/projects').catch(() => []),
      ]);
      return {
        data: overviewRes,
        tasks: Array.isArray(tasksRes) ? tasksRes : tasksRes?.data || [],
        projects: Array.isArray(projectsRes) ? projectsRes : projectsRes?.data || [],
      };
    },
    staleTime: 30 * 1000,
  });

  const data: any = overviewBundle?.data ?? null;
  const tasks: any[] = overviewBundle?.tasks ?? [];
  const projects: any[] = overviewBundle?.projects ?? [];

  useEffect(() => {
    if (projects.length > 0 && !taskProjectId) {
      setTaskProjectId(projects[0].id);
    }
  }, [projects, taskProjectId]);

  const fetchDashboardData = () => {
    queryClient.invalidateQueries({ queryKey: ['dashboard-overview'] });
  };

  const handleExportTelemetry = () => {
    if (!data) return;
    const payload = {
      exportedAt: new Date().toISOString(),
      period: filterPeriod,
      kpis: data.kpis,
      velocityData: data.velocityData,
      departmentStats: data.departmentStats,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `flowops-telemetry-${filterPeriod}.json`;
    a.click();
    URL.revokeObjectURL(url);
    window.dispatchEvent(
      new CustomEvent('flowops:toast', {
        detail: {
          title: 'Telemetry Exported',
          message: `Downloaded flowops-telemetry-${filterPeriod}.json`,
          tone: 'emerald',
        },
      })
    );
  };

  const handleQuickCreateTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!taskTitle.trim() || !taskProjectId) return;
    setCreatingTask(true);
    try {
      await apiFetch('/tasks', {
        method: 'POST',
        body: JSON.stringify({
          title: taskTitle.trim(),
          projectId: taskProjectId,
          priority: taskPriority,
          status: 'TODO',
        }),
      });
      const createdTitle = taskTitle.trim();
      setTaskTitle('');
      setQuickTaskOpen(false);
      fetchDashboardData();
      window.dispatchEvent(
        new CustomEvent('flowops:toast', {
          detail: {
            title: 'Task Created',
            message: `"${createdTitle}" added to sprint backlog`,
            tone: 'amber',
          },
        })
      );
    } catch (err: any) {
      window.dispatchEvent(
        new CustomEvent('flowops:toast', {
          detail: {
            title: 'Task Creation Failed',
            message: err?.message || 'Unable to create task',
            tone: 'amber',
          },
        })
      );
    } finally {
      setCreatingTask(false);
    }
  };

  const handleQuickStatusToggle = async (taskId: string, nextStatus: string, title: string) => {
    setUpdatingTaskId(taskId);
    try {
      await apiFetch(`/tasks/${taskId}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status: nextStatus }),
      });
      fetchDashboardData();
      window.dispatchEvent(
        new CustomEvent('flowops:toast', {
          detail: {
            title: 'Task Updated',
            message: `"${title}" moved to ${nextStatus.replace('_', ' ')}`,
            tone: 'emerald',
          },
        })
      );
    } catch {
      window.dispatchEvent(
        new CustomEvent('flowops:toast', {
          detail: {
            title: 'Update Failed',
            message: 'Could not update task status',
            tone: 'amber',
          },
        })
      );
    } finally {
      setUpdatingTaskId(null);
    }
  };

  const priorityQueue = useMemo(() => {
    const rank: Record<string, number> = { CRITICAL: 0, HIGH: 1, MEDIUM: 2, LOW: 3 };
    return tasks
      .filter((t) => t.status !== 'COMPLETED')
      .sort((a, b) => (rank[a.priority] ?? 9) - (rank[b.priority] ?? 9))
      .slice(0, 5);
  }, [tasks]);

  const COLORS = ['#2563EB', '#10B981', '#10B981', '#F97316', '#F43F5E', '#A855F7'];
  const productivityScore = Math.min(100, Math.max(0, Number(data?.kpis?.teamProductivityScore || 0)));
  const gaugeCircumference = 2 * Math.PI * 44;
  const gaugeOffset = gaugeCircumference - (productivityScore / 100) * gaugeCircumference;

  const currentDate = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  return (
    <AppLayout>
      <div className="space-y-6">
        {/* Executive Command Header */}
        <div className="relative overflow-hidden rounded-xl p-6 sm:p-7 bg-white dark:bg-[#12151C] border border-slate-200 dark:border-white/[0.08] shadow-xl">
          <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-blue-500/50 to-transparent" />

          <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-5">
            <div>
              <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-md bg-blue-500/10 border border-blue-500/25 text-blue-400 text-[11px] font-mono font-medium mb-2.5">
                <Sparkles size={12} />
                <span>{currentDate} • Operational Command Center</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                Welcome back, {user?.name || 'Operator'}
              </h1>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-500 dark:text-slate-400 mt-1 max-w-xl leading-relaxed">
                Sprint velocity is at{' '}
                <span className="text-emerald-400 font-semibold">{data?.kpis?.taskCompletionRate || 0}%</span> across{' '}
                <span className="text-slate-800 dark:text-slate-800 dark:text-slate-200 font-semibold">{data?.kpis?.activeProjects || 0} active projects</span>.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              {/* Time Window Selector */}
              <div className="inline-flex items-center p-0.5 rounded-lg bg-slate-50 dark:bg-white/[0.03] border border-slate-200 dark:border-white/[0.08]">
                {(['7d', '30d', '90d'] as const).map((period) => (
                  <button
                    key={period}
                    onClick={() => setFilterPeriod(period)}
                    className={`px-2.5 py-1 rounded-md text-[11px] font-mono font-semibold uppercase transition ${
                      filterPeriod === period
                        ? 'bg-blue-600 text-white'
                        : 'text-slate-500 dark:text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    {period}
                  </button>
                ))}
              </div>

              <button
                onClick={() => setQuickTaskOpen(true)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-xs font-bold text-white shadow-lg shadow-blue-500/20 transition group"
              >
                <Plus size={14} />
                <span>Quick Task</span>
                <ArrowRight size={13} className="group-hover:translate-x-0.5 transition-transform" />
              </button>
              <button
                onClick={handleExportTelemetry}
                disabled={!data}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-slate-100/80 dark:bg-white/[0.04] hover:bg-slate-200/70 dark:hover:bg-white/[0.08] border border-slate-200 dark:border-white/[0.08] text-xs font-semibold text-slate-800 dark:text-slate-800 dark:text-slate-200 transition disabled:opacity-40"
                title="Export Telemetry JSON"
              >
                <Download size={14} className="text-emerald-400" />
                <span>Export</span>
              </button>
              <button
                onClick={fetchDashboardData}
                className="p-2 rounded-lg bg-slate-100/80 dark:bg-white/[0.04] hover:bg-slate-200/70 dark:hover:bg-white/[0.08] border border-slate-200 dark:border-white/[0.08] text-slate-500 dark:text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition"
                title="Refresh Metrics"
              >
                <RefreshCw size={15} className={loading || isFetching ? 'animate-spin' : ''} />
              </button>
            </div>
          </div>

          {/* Transparent Productivity Formula & Live Telemetry Strip */}
          <div className="relative z-10 mt-5 pt-4 border-t border-slate-200/80 dark:border-white/[0.06] flex flex-wrap items-center justify-between gap-3 text-[11px] font-mono text-slate-500 dark:text-slate-500 dark:text-slate-400">
            <div className="flex items-center gap-2">
              <Activity size={13} className="text-emerald-400" />
              <span>
                Formula: <span className="text-slate-800 dark:text-slate-800 dark:text-slate-200">0.6 × Completion ({data?.kpis?.taskCompletionRate || 0}%)</span> +{' '}
                <span className="text-slate-800 dark:text-slate-800 dark:text-slate-200">0.4 × On-Time Compliance</span>
              </span>
            </div>
            <div className="flex items-center gap-4">
              <span>
                Window: <strong className="text-blue-400 uppercase">{filterPeriod}</strong>
              </span>
              <span>
                Workforce: <strong className="text-slate-800 dark:text-slate-800 dark:text-slate-200">{data?.kpis?.totalEmployees || 0}</strong>
              </span>
              <span>
                Rules: <strong className="text-emerald-400">{data?.kpis?.activeWorkflows || 0} active</strong>
              </span>
            </div>
          </div>
        </div>

        {/* Quick-Create Task Modal */}
        {quickTaskOpen && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-in fade-in duration-150"
            onClick={(e) => {
              if (e.target === e.currentTarget) setQuickTaskOpen(false);
            }}
          >
            <div className="w-full max-w-md bg-white dark:bg-[#12151C] border border-slate-200 dark:border-white/[0.12] rounded-xl shadow-2xl p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">Quick-Create Sprint Task</h3>
                <button
                  onClick={() => setQuickTaskOpen(false)}
                  className="p-1 rounded-lg text-slate-500 dark:text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/[0.06]"
                >
                  <X size={16} />
                </button>
              </div>
              <form onSubmit={handleQuickCreateTask} className="space-y-4">
                <div>
                  <label className="block text-xs font-medium text-slate-500 dark:text-slate-500 dark:text-slate-400 mb-1">Task Title</label>
                  <input
                    type="text"
                    required
                    autoFocus
                    value={taskTitle}
                    onChange={(e) => setTaskTitle(e.target.value)}
                    placeholder="e.g. Deploy Q4 telemetry pipeline"
                    className="w-full px-3.5 py-2 rounded-lg bg-slate-50 dark:bg-white/[0.03] border border-slate-200 dark:border-white/[0.08] text-slate-900 dark:text-white placeholder:text-slate-500 dark:text-slate-500 text-xs focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-500 dark:text-slate-500 dark:text-slate-400 mb-1">Project</label>
                    <select
                      value={taskProjectId}
                      onChange={(e) => setTaskProjectId(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-[#161A23] border border-slate-200 dark:border-white/[0.08] text-slate-900 dark:text-white text-xs focus:outline-none focus:border-blue-500"
                    >
                      {projects.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-500 dark:text-slate-500 dark:text-slate-400 mb-1">Priority</label>
                    <select
                      value={taskPriority}
                      onChange={(e) => setTaskPriority(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-[#161A23] border border-slate-200 dark:border-white/[0.08] text-slate-900 dark:text-white text-xs focus:outline-none focus:border-blue-500"
                    >
                      <option value="LOW">LOW</option>
                      <option value="MEDIUM">MEDIUM</option>
                      <option value="HIGH">HIGH</option>
                      <option value="CRITICAL">CRITICAL</option>
                    </select>
                  </div>
                </div>
                <div className="flex items-center justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setQuickTaskOpen(false)}
                    className="px-3.5 py-2 rounded-lg text-xs font-semibold text-slate-500 dark:text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:bg-white/[0.05]"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={creatingTask || !taskProjectId}
                    className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-xs font-bold text-white transition disabled:opacity-50 flex items-center gap-1.5"
                  >
                    {creatingTask && <Loader2 size={13} className="animate-spin" />}
                    <span>Create Task</span>
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {loading && !data ? (
          <div className="h-96 flex flex-col items-center justify-center text-slate-500 dark:text-slate-500 dark:text-slate-400">
            <Loader2 className="h-8 w-8 animate-spin text-blue-500 mb-2" />
            <span className="text-xs font-mono tracking-wider">Aggregating live telemetry...</span>
          </div>
        ) : (
          <>
            {/* Executive Bento Row: Productivity Gauge + 4 Actionable KPIs */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
              {/* Productivity Score Gauge Card */}
              <div className="glass-card p-6 rounded-xl flex flex-col justify-between relative overflow-hidden">
                <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-blue-500 via-emerald-400 to-transparent" />
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-[11px] font-mono uppercase tracking-wider font-semibold text-slate-500 dark:text-slate-500 dark:text-slate-400">
                      Operational Health
                    </span>
                    <h2 className="text-base font-bold text-slate-900 dark:text-white mt-0.5">Productivity Index</h2>
                  </div>
                  <Link
                    href="/analytics"
                    className="p-1.5 rounded-lg bg-slate-100/80 dark:bg-white/[0.04] hover:bg-slate-200/70 dark:hover:bg-white/[0.08] text-slate-500 dark:text-slate-500 dark:text-slate-400 hover:text-blue-400 transition"
                    title="Deep Analytics"
                  >
                    <ArrowUpRight size={16} />
                  </Link>
                </div>

                <div className="my-5 flex items-center gap-6">
                  <div className="relative h-28 w-28 shrink-0 flex items-center justify-center">
                    <svg className="h-28 w-28 -rotate-90" viewBox="0 0 100 100">
                      <circle
                        cx="50"
                        cy="50"
                        r="44"
                        stroke="rgba(255,255,255,0.07)"
                        strokeWidth="8"
                        fill="none"
                      />
                      <circle
                        cx="50"
                        cy="50"
                        r="44"
                        stroke="url(#prodGrad)"
                        strokeWidth="8"
                        strokeLinecap="round"
                        fill="none"
                        strokeDasharray={gaugeCircumference}
                        strokeDashoffset={gaugeOffset}
                        className="transition-all duration-700"
                      />
                      <defs>
                        <linearGradient id="prodGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                          <stop offset="0%" stopColor="#2563EB" />
                          <stop offset="100%" stopColor="#10B981" />
                        </linearGradient>
                      </defs>
                    </svg>
                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                      <span className="text-2xl font-black font-mono text-slate-900 dark:text-white">{productivityScore}</span>
                      <span className="text-[10px] font-mono text-slate-500 dark:text-slate-500 dark:text-slate-400">/ 100</span>
                    </div>
                  </div>

                  <div className="flex-1 space-y-2.5 text-xs">
                    <div>
                      <div className="flex justify-between text-slate-500 dark:text-slate-500 dark:text-slate-400 mb-1">
                        <span>Completion</span>
                        <span className="font-mono text-blue-400 font-semibold">
                          {data?.kpis?.taskCompletionRate || 0}%
                        </span>
                      </div>
                      <div className="h-1.5 rounded-full bg-white/[0.06] overflow-hidden">
                        <div
                          className="h-full bg-blue-500 rounded-full"
                          style={{ width: `${data?.kpis?.taskCompletionRate || 0}%` }}
                        />
                      </div>
                    </div>
                    <div className="flex items-center justify-between pt-1 text-[11px] font-mono text-slate-500 dark:text-slate-500 dark:text-slate-400">
                      <span className="flex items-center gap-1.5">
                        <Users size={12} className="text-emerald-400" />
                        {data?.kpis?.totalEmployees || 0} Staff
                      </span>
                      <span className="flex items-center gap-1.5">
                        <GitFork size={12} className="text-emerald-400" />
                        {data?.kpis?.activeWorkflows || 0} Rules
                      </span>
                    </div>
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-200/80 dark:border-white/[0.06] flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-500 dark:text-slate-400">
                  <span>Real-time tenant scoring</span>
                  <span className="text-emerald-400 font-mono font-semibold">Healthy</span>
                </div>
              </div>

              {/* 2x2 Drill-Down KPI Grid */}
              <div className="lg:col-span-2 grid grid-cols-2 gap-4">
                <Link href="/projects" className="glass-card p-5 rounded-xl relative overflow-hidden group block">
                  <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-emerald-400 to-transparent" />
                  <div className="flex items-center justify-between text-slate-500 dark:text-slate-500 dark:text-slate-400 mb-2">
                    <span className="text-[11px] font-mono uppercase tracking-wider font-semibold">Active Projects</span>
                    <div className="h-8 w-8 rounded-lg bg-emerald-500/10 text-emerald-400 flex items-center justify-center">
                      <FolderKanban size={16} />
                    </div>
                  </div>
                  <div className="text-3xl font-black text-slate-900 dark:text-white font-mono mt-1">
                    {data?.kpis?.activeProjects || 0}
                  </div>
                  <div className="mt-3 flex items-center justify-between text-[11px] font-medium text-emerald-400">
                    <span className="flex items-center gap-1.5">
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                      On-Track Delivery
                    </span>
                    <ArrowRight size={13} className="opacity-0 group-hover:opacity-100 group-hover:translate-x-0.5 transition" />
                  </div>
                </Link>

                <Link href="/tasks" className="glass-card p-5 rounded-xl relative overflow-hidden group block">
                  <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-blue-400 to-transparent" />
                  <div className="flex items-center justify-between text-slate-500 dark:text-slate-500 dark:text-slate-400 mb-2">
                    <span className="text-[11px] font-mono uppercase tracking-wider font-semibold">Pending Tasks</span>
                    <div className="h-8 w-8 rounded-lg bg-blue-500/10 text-blue-400 flex items-center justify-center">
                      <Clock size={16} />
                    </div>
                  </div>
                  <div className="text-3xl font-black text-slate-900 dark:text-white font-mono mt-1">
                    {data?.kpis?.pendingTasks || 0}
                  </div>
                  <div className="mt-3 flex items-center justify-between text-[11px] font-medium text-blue-400">
                    <span className="flex items-center gap-1.5">
                      <span className="h-1.5 w-1.5 rounded-full bg-blue-400" />
                      In Active Sprints
                    </span>
                    <ArrowRight size={13} className="opacity-0 group-hover:opacity-100 group-hover:translate-x-0.5 transition" />
                  </div>
                </Link>

                <Link href="/tasks" className="glass-card p-5 rounded-xl relative overflow-hidden group block">
                  <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-emerald-400 to-transparent" />
                  <div className="flex items-center justify-between text-slate-500 dark:text-slate-500 dark:text-slate-400 mb-2">
                    <span className="text-[11px] font-mono uppercase tracking-wider font-semibold">
                      Completed Deliverables
                    </span>
                    <div className="h-8 w-8 rounded-lg bg-emerald-500/10 text-emerald-400 flex items-center justify-center">
                      <CheckSquare size={16} />
                    </div>
                  </div>
                  <div className="text-3xl font-black text-slate-900 dark:text-white font-mono mt-1">
                    {data?.kpis?.completedTasks || 0}
                  </div>
                  <div className="mt-3 flex items-center justify-between text-[11px] font-medium text-emerald-400">
                    <span className="flex items-center gap-1.5">
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                      Production Verified
                    </span>
                    <ArrowRight size={13} className="opacity-0 group-hover:opacity-100 group-hover:translate-x-0.5 transition" />
                  </div>
                </Link>

                <Link href="/tasks" className="glass-card p-5 rounded-xl relative overflow-hidden group block">
                  <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-rose-500 to-transparent" />
                  <div className="flex items-center justify-between text-slate-500 dark:text-slate-500 dark:text-slate-400 mb-2">
                    <span className="text-[11px] font-mono uppercase tracking-wider font-semibold">Overdue Alerts</span>
                    <div className="h-8 w-8 rounded-lg bg-rose-500/10 text-rose-400 flex items-center justify-center">
                      <AlertTriangle size={16} />
                    </div>
                  </div>
                  <div className="text-3xl font-black text-slate-900 dark:text-white font-mono mt-1">
                    {data?.kpis?.overdueTasks || 0}
                  </div>
                  <div className="mt-3 flex items-center justify-between text-[11px] font-medium text-rose-400">
                    <span className="flex items-center gap-1.5">
                      <span className="h-1.5 w-1.5 rounded-full bg-rose-400" />
                      Requiring Attention
                    </span>
                    <ArrowRight size={13} className="opacity-0 group-hover:opacity-100 group-hover:translate-x-0.5 transition" />
                  </div>
                </Link>
              </div>
            </div>

            {/* Charts Section */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Velocity Chart with Mode Switcher */}
              <div className="lg:col-span-2 glass-card p-6 rounded-xl">
                <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
                  <div>
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                      <span>Delivery Velocity & Throughput</span>
                      <span className="px-2 py-0.5 rounded-md text-[10px] font-mono font-bold bg-blue-500/10 text-blue-400 border border-blue-500/20">
                        {filterPeriod.toUpperCase()} Window
                      </span>
                    </h3>
                    <p className="text-[11px] text-slate-500 dark:text-slate-500 dark:text-slate-400 mt-0.5">Tasks created vs deliverables verified</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="flex items-center gap-3 text-xs font-mono mr-2">
                      <span className="flex items-center gap-1.5 text-blue-400">
                        <span className="h-2 w-2 rounded-full bg-blue-500" /> Completed
                      </span>
                      <span className="flex items-center gap-1.5 text-emerald-400">
                        <span className="h-2 w-2 rounded-full bg-emerald-400" /> Created
                      </span>
                    </div>
                    <div className="inline-flex p-0.5 rounded-lg bg-slate-100/80 dark:bg-white/[0.04] border border-slate-200 dark:border-white/[0.08]">
                      <button
                        onClick={() => setChartMode('bar')}
                        className={`p-1.5 rounded-md transition ${
                          chartMode === 'bar' ? 'bg-blue-600 text-white' : 'text-slate-500 dark:text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                        }`}
                        title="Bar Chart"
                      >
                        <BarChart2 size={13} />
                      </button>
                      <button
                        onClick={() => setChartMode('area')}
                        className={`p-1.5 rounded-md transition ${
                          chartMode === 'area' ? 'bg-blue-600 text-white' : 'text-slate-500 dark:text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                        }`}
                        title="Area Trend"
                      >
                        <LineChartIcon size={13} />
                      </button>
                    </div>
                  </div>
                </div>

                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    {chartMode === 'bar' ? (
                      <BarChart data={data?.velocityData || []} barGap={6}>
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                        <XAxis dataKey="day" stroke="#71717A" fontSize={11} tickLine={false} axisLine={false} />
                        <YAxis stroke="#71717A" fontSize={11} tickLine={false} axisLine={false} />
                        <Tooltip
                          contentStyle={{
                            backgroundColor: '#141418',
                            borderColor: 'rgba(255,255,255,0.1)',
                            borderRadius: '10px',
                            color: '#FFF',
                            fontSize: '12px',
                            boxShadow: '0 8px 24px rgba(0,0,0,0.5)',
                          }}
                        />
                        <Bar dataKey="completed" fill="#2563EB" radius={[6, 6, 0, 0]} />
                        <Bar dataKey="created" fill="#10B981" radius={[6, 6, 0, 0]} />
                      </BarChart>
                    ) : (
                      <AreaChart data={data?.velocityData || []}>
                        <defs>
                          <linearGradient id="amberFill" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#2563EB" stopOpacity={0.35} />
                            <stop offset="95%" stopColor="#2563EB" stopOpacity={0} />
                          </linearGradient>
                          <linearGradient id="tealFill" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#10B981" stopOpacity={0.3} />
                            <stop offset="95%" stopColor="#10B981" stopOpacity={0} />
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                        <XAxis dataKey="day" stroke="#71717A" fontSize={11} tickLine={false} axisLine={false} />
                        <YAxis stroke="#71717A" fontSize={11} tickLine={false} axisLine={false} />
                        <Tooltip
                          contentStyle={{
                            backgroundColor: '#141418',
                            borderColor: 'rgba(255,255,255,0.1)',
                            borderRadius: '10px',
                            color: '#FFF',
                            fontSize: '12px',
                          }}
                        />
                        <Area type="monotone" dataKey="completed" stroke="#2563EB" strokeWidth={2} fill="url(#amberFill)" />
                        <Area type="monotone" dataKey="created" stroke="#10B981" strokeWidth={2} fill="url(#tealFill)" />
                      </AreaChart>
                    )}
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Task Distribution Pie */}
              <div className="glass-card p-6 rounded-xl flex flex-col justify-between">
                <div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-0.5">Pipeline Stage Ratio</h3>
                  <p className="text-[11px] text-slate-500 dark:text-slate-500 dark:text-slate-400 mb-4">Task distribution across statuses</p>
                  <div className="h-48 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={data?.statusDistribution || []}
                          dataKey="count"
                          nameKey="status"
                          cx="50%"
                          cy="50%"
                          innerRadius={50}
                          outerRadius={75}
                          paddingAngle={4}
                        >
                          {(data?.statusDistribution || []).map((entry: any, index: number) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip
                          contentStyle={{
                            backgroundColor: '#141418',
                            borderColor: 'rgba(255,255,255,0.1)',
                            borderRadius: '10px',
                            color: '#FFF',
                            fontSize: '12px',
                          }}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 pt-3 border-t border-slate-200/80 dark:border-white/[0.06]">
                  {(data?.statusDistribution || []).map((s: any, idx: number) => (
                    <div key={s.status} className="flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-500 dark:text-slate-400 truncate">
                      <span className="h-2 w-2 rounded-full shrink-0" style={{ backgroundColor: COLORS[idx % COLORS.length] }} />
                      <span className="truncate">{s.status}:</span>
                      <strong className="text-slate-800 dark:text-slate-800 dark:text-slate-200 font-mono ml-auto">{s.count}</strong>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Actionable Operational Row: Priority Task Queue + Active Projects Health */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Priority Task Queue with 1-Click Complete */}
              <div className="glass-card p-6 rounded-xl">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                      <span>Priority Execution Queue</span>
                      <span className="px-1.5 py-0.5 rounded bg-blue-500/10 text-blue-400 text-[10px] font-mono">
                        {priorityQueue.length} active
                      </span>
                    </h3>
                    <p className="text-[11px] text-slate-500 dark:text-slate-500 dark:text-slate-400">Highest-priority open deliverables with 1-click completion</p>
                  </div>
                  <Link href="/tasks" className="text-xs font-semibold text-blue-400 hover:text-blue-300">
                    Full board →
                  </Link>
                </div>

                <div className="space-y-2.5">
                  {priorityQueue.length === 0 ? (
                    <div className="py-8 text-center text-xs text-slate-500 dark:text-slate-500 dark:text-slate-400 font-mono">
                      All sprint tasks are completed. Nice work!
                    </div>
                  ) : (
                    priorityQueue.map((task: any) => (
                      <div
                        key={task.id}
                        className="flex items-center justify-between gap-3 p-3 rounded-lg bg-slate-50/80 dark:bg-white/[0.02] border border-slate-200/80 dark:border-white/[0.06] hover:border-blue-500/30 transition"
                      >
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2">
                            <span
                              className={`px-1.5 py-0.5 rounded text-[9px] font-mono font-bold uppercase ${
                                task.priority === 'CRITICAL'
                                  ? 'bg-rose-500/15 text-rose-400 border border-rose-500/30'
                                  : task.priority === 'HIGH'
                                  ? 'bg-blue-500/15 text-blue-400 border border-blue-500/30'
                                  : 'bg-zinc-500/15 text-slate-700 dark:text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-white/[0.08]'
                              }`}
                            >
                              {task.priority}
                            </span>
                            <span className="text-xs font-semibold text-slate-900 dark:text-slate-100 truncate">{task.title}</span>
                          </div>
                          <div className="text-[10px] font-mono text-slate-500 dark:text-slate-500 dark:text-slate-400 mt-1 flex items-center gap-2">
                            <span>{task.status.replace('_', ' ')}</span>
                            {task.project?.name && (
                              <>
                                <span>•</span>
                                <span className="text-emerald-400">{task.project.name}</span>
                              </>
                            )}
                          </div>
                        </div>

                        <button
                          onClick={() => handleQuickStatusToggle(task.id, 'COMPLETED', task.title)}
                          disabled={updatingTaskId === task.id}
                          className="px-2.5 py-1.5 rounded-md bg-emerald-500/10 hover:bg-emerald-500 text-emerald-400 hover:text-zinc-950 border border-emerald-500/25 text-[11px] font-mono font-semibold transition flex items-center gap-1 shrink-0 disabled:opacity-50"
                          title="Mark Completed"
                        >
                          {updatingTaskId === task.id ? (
                            <Loader2 size={12} className="animate-spin" />
                          ) : (
                            <Check size={12} />
                          )}
                          <span>Done</span>
                        </button>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* Active Projects Health Matrix */}
              <div className="glass-card p-6 rounded-xl">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                      <Layers size={15} className="text-emerald-400" />
                      <span>Active Projects Health</span>
                    </h3>
                    <p className="text-[11px] text-slate-500 dark:text-slate-500 dark:text-slate-400">Live portfolio status & delivery risk indicators</p>
                  </div>
                  <Link href="/projects" className="text-xs font-semibold text-blue-400 hover:text-blue-300">
                    All projects →
                  </Link>
                </div>

                <div className="space-y-2.5">
                  {projects.length === 0 ? (
                    <div className="py-8 text-center text-xs text-slate-500 dark:text-slate-500 dark:text-slate-400 font-mono">No active projects found.</div>
                  ) : (
                    projects.slice(0, 4).map((proj: any) => (
                      <Link
                        key={proj.id}
                        href={`/projects/${proj.id}`}
                        className="flex items-center justify-between gap-3 p-3 rounded-lg bg-slate-50/80 dark:bg-white/[0.02] border border-slate-200/80 dark:border-white/[0.06] hover:border-emerald-500/35 transition group"
                      >
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2">
                            <span className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-white/[0.05] text-[10px] font-mono font-bold text-blue-400">
                              {proj.key || 'PRJ'}
                            </span>
                            <span className="text-xs font-semibold text-slate-900 dark:text-slate-100 group-hover:text-blue-400 transition truncate">
                              {proj.name}
                            </span>
                          </div>
                          <div className="text-[10px] font-mono text-slate-500 dark:text-slate-500 dark:text-slate-400 mt-1">
                            Status: {proj.status} • {proj._count?.tasks ?? proj.tasksCount ?? 0} tasks
                          </div>
                        </div>

                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-mono font-semibold shrink-0 border ${
                            proj.health === 'ON_TRACK'
                              ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/25'
                              : proj.health === 'AT_RISK'
                              ? 'bg-blue-500/10 text-blue-400 border-blue-500/25'
                              : 'bg-rose-500/10 text-rose-400 border-rose-500/25'
                          }`}
                        >
                          {proj.health || 'ON_TRACK'}
                        </span>
                      </Link>
                    ))
                  )}
                </div>
              </div>
            </div>

            {/* Bottom Grid: Department Workload & Live Stream */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Department Workload */}
              <div className="glass-card p-6 rounded-xl">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white">Department Utilization</h3>
                    <p className="text-[11px] text-slate-500 dark:text-slate-500 dark:text-slate-400">Capacity and deliverables completion rates</p>
                  </div>
                  <Link href="/teams" className="text-xs font-semibold text-blue-400 hover:text-blue-300">
                    View squads →
                  </Link>
                </div>

                <div className="space-y-4">
                  {(data?.departmentStats || []).map((dept: any) => (
                    <div key={dept.name} className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold text-slate-800 dark:text-slate-800 dark:text-slate-200">{dept.name}</span>
                        <span className="text-slate-500 dark:text-slate-500 dark:text-slate-400 font-mono text-[11px]">
                          {dept.completedCount}/{dept.tasksCount} tasks ({dept.completionRate}%)
                        </span>
                      </div>
                      <div className="h-2 w-full rounded-full bg-slate-100 dark:bg-white/[0.05] overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-blue-500 via-sky-500 to-emerald-400 rounded-full transition-all duration-500 shadow-sm"
                          style={{ width: `${dept.completionRate}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Real-time Activity Stream */}
              <div className="glass-card p-6 rounded-xl">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                      <span>Real-time Operations Stream</span>
                      <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                    </h3>
                    <p className="text-[11px] text-slate-500 dark:text-slate-500 dark:text-slate-400">Audit trail of actions dispatched across the workspace</p>
                  </div>
                  <Link href="/settings/audit-logs" className="text-xs font-semibold text-blue-400 hover:text-blue-300">
                    Audit log →
                  </Link>
                </div>

                <div className="space-y-3">
                  {(data?.recentActivity || []).length === 0 ? (
                    <p className="text-xs text-slate-500 dark:text-slate-500 dark:text-slate-400 py-6 text-center">No recent telemetry recorded.</p>
                  ) : (
                    (data?.recentActivity || []).map((act: any) => (
                      <div
                        key={act.id}
                        className="flex items-center gap-3 p-2.5 rounded-lg bg-slate-50/80 dark:bg-white/[0.02] border border-white/[0.04] hover:bg-slate-100 dark:bg-white/[0.05] transition"
                      >
                        <div className="h-8 w-8 rounded-lg bg-gradient-to-tr from-sky-600 to-blue-500 text-slate-900 dark:text-white text-xs font-bold flex items-center justify-center shrink-0 shadow-sm">
                          {act.user?.name ? act.user.name[0] : 'U'}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-xs text-slate-800 dark:text-slate-800 dark:text-slate-200 truncate">
                            <strong className="text-slate-900 dark:text-white">{act.user?.name}</strong> performed{' '}
                            <span className="font-mono text-blue-400 font-semibold">{act.action}</span>
                          </p>
                          <span className="text-[10px] font-mono text-slate-500 dark:text-slate-500 dark:text-slate-400">
                            {new Date(act.createdAt).toLocaleTimeString()} • {act.entityType}
                          </span>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </AppLayout>
  );
}
