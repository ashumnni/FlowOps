'use client';

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { AppLayout } from '@/components/AppLayout';
import { apiFetch } from '@/lib/api';
import {
  FolderKanban,
  CheckCircle2,
  Clock,
  Calendar,
  DollarSign,
  Users,
  Flag,
  ArrowLeft,
  Loader2,
  Sparkles,
} from 'lucide-react';

export default function ProjectDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const [project, setProject] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'overview' | 'tasks' | 'milestones' | 'members'>('overview');

  useEffect(() => {
    if (id) {
      setLoading(true);
      apiFetch(`/projects/${id}`)
        .then((res) => setProject(res))
        .catch((err) => console.error(err))
        .finally(() => setLoading(false));
    }
  }, [id]);

  if (loading) {
    return (
      <AppLayout>
        <div className="h-96 flex flex-col items-center justify-center text-slate-500 dark:text-slate-400">
          <Loader2 className="h-8 w-8 animate-spin text-blue-500 mb-2" />
          <span className="text-xs font-mono">Loading initiative details...</span>
        </div>
      </AppLayout>
    );
  }

  if (!project) {
    return (
      <AppLayout>
        <div className="py-20 text-center">
          <p className="text-sm font-semibold text-slate-500 dark:text-slate-400">Project not found or access denied.</p>
          <button
            onClick={() => router.push('/projects')}
            className="mt-4 px-4 py-2 rounded-xl text-xs font-semibold text-slate-900 dark:text-white bg-blue-600"
          >
            Back to Portfolio
          </button>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <div className="space-y-6">
        {/* Navigation back */}
        <button
          onClick={() => router.push('/projects')}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition"
        >
          <ArrowLeft size={14} />
          <span>Back to Projects</span>
        </button>

        {/* Project Header Banner */}
        <div className="p-6 sm:p-8 rounded-xl glass-card relative overflow-hidden">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-2.5">
                <span className="px-2.5 py-0.5 rounded text-xs font-mono font-bold bg-blue-500/10 text-blue-400 border border-blue-500/20">
                  {project.key}
                </span>
                <span className="px-2.5 py-0.5 rounded text-xs font-mono font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                  {project.health?.replace('_', ' ')}
                </span>
                <span className="px-2.5 py-0.5 rounded text-xs font-mono font-semibold bg-slate-100/80 dark:bg-white/[0.04] text-slate-700 dark:text-slate-300 border border-slate-200/80 dark:border-white/[0.06]">
                  {project.status}
                </span>
              </div>
              <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">{project.name}</h1>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-2xl leading-relaxed">{project.description}</p>
            </div>

            <div className="sm:text-right font-mono">
              <div className="text-xs text-slate-500 dark:text-slate-400">Completion Velocity</div>
              <div className="text-3xl font-black text-blue-400 mt-0.5">
                {project.progressPercentage}%
              </div>
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="border-b border-slate-200/80 dark:border-white/[0.06] flex items-center gap-6 text-xs font-semibold">
          {[
            { id: 'overview', label: 'Overview' },
            { id: 'tasks', label: `Deliverables (${project.tasks?.length || 0})` },
            { id: 'milestones', label: `Milestones (${project.milestones?.length || 0})` },
            { id: 'members', label: `Squad Members (${project.members?.length || 0})` },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`pb-3 relative transition ${
                activeTab === tab.id
                  ? 'text-blue-400 font-bold'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <span>{tab.label}</span>
              {activeTab === tab.id && (
                <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-blue-500 to-emerald-400 rounded-full" />
              )}
            </button>
          ))}
        </div>

        {/* Tab Content */}
        {activeTab === 'overview' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="md:col-span-2 space-y-6">
              <div className="glass-card p-6 rounded-xl">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-4">Milestone Timeline</h3>
                <div className="space-y-4">
                  {(project.milestones || []).map((m: any) => (
                    <div key={m.id} className="flex items-start gap-3">
                      <div className="mt-0.5">
                        {m.isCompleted ? (
                          <CheckCircle2 size={16} className="text-emerald-400" />
                        ) : (
                          <div className="h-4 w-4 rounded-full border-2 border-slate-500" />
                        )}
                      </div>
                      <div className="flex-1">
                        <div className="text-xs font-semibold text-slate-900 dark:text-white">{m.title}</div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400 font-mono mt-0.5">
                          {m.dueDate ? new Date(m.dueDate).toLocaleDateString() : 'No date set'}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <div className="glass-card p-6 rounded-xl space-y-4 font-mono">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white font-sans">Project Telemetry</h3>
                <div>
                  <span className="text-[10px] uppercase font-bold text-slate-500 dark:text-slate-400">Initiative Owner</span>
                  <p className="text-xs font-semibold text-slate-900 dark:text-white mt-0.5 font-sans">
                    {project.owner?.name || 'Unassigned'}
                  </p>
                </div>
                <div>
                  <span className="text-[10px] uppercase font-bold text-slate-500 dark:text-slate-400">Assigned Squad</span>
                  <p className="text-xs font-semibold text-slate-900 dark:text-white mt-0.5 font-sans">
                    {project.team?.name || 'General Operations'}
                  </p>
                </div>
                <div>
                  <span className="text-[10px] uppercase font-bold text-slate-500 dark:text-slate-400">Budget Allocation</span>
                  <p className="text-xs font-semibold text-emerald-400 mt-0.5">
                    ${project.budget ? project.budget.toLocaleString() : 'N/A'}
                  </p>
                </div>
                <div>
                  <span className="text-[10px] uppercase font-bold text-slate-500 dark:text-slate-400">Target Deadline</span>
                  <p className="text-xs font-semibold text-slate-900 dark:text-white mt-0.5">
                    {project.dueDate ? new Date(project.dueDate).toLocaleDateString() : 'Flexible'}
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'tasks' && (
          <div className="rounded-xl glass-card overflow-hidden">
            <div className="divide-y divide-white/[0.04]">
              {(project.tasks || []).length === 0 ? (
                <p className="p-8 text-center text-xs text-slate-500 dark:text-slate-400 font-mono">No tasks created under this project yet.</p>
              ) : (
                (project.tasks || []).map((t: any) => (
                  <div key={t.id} className="p-4 flex items-center justify-between hover:bg-slate-50/80 dark:bg-white/[0.02]">
                    <div>
                      <div className="text-xs font-semibold text-slate-900 dark:text-white">{t.title}</div>
                      <div className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5 font-mono">
                        Priority: {t.priority} • Due: {t.dueDate ? new Date(t.dueDate).toLocaleDateString() : 'None'}
                      </div>
                    </div>
                    <span className="px-2.5 py-0.5 rounded text-[10px] font-mono font-semibold bg-blue-500/10 text-blue-400 border border-blue-500/20">
                      {t.status}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {activeTab === 'milestones' && (
          <div className="glass-card p-6 rounded-xl space-y-3">
            {(project.milestones || []).map((m: any) => (
              <div key={m.id} className="flex items-center justify-between p-3.5 rounded-xl bg-slate-50/80 dark:bg-white/[0.02] border border-white/[0.04]">
                <span className="text-xs font-semibold text-slate-900 dark:text-white">{m.title}</span>
                <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-semibold ${m.isCompleted ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-slate-100/80 dark:bg-white/[0.04] text-slate-500 dark:text-slate-400'}`}>
                  {m.isCompleted ? 'Completed' : 'Pending'}
                </span>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'members' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {(project.members || []).map((m: any) => (
              <div key={m.id} className="p-4 rounded-xl glass-card flex items-center gap-3">
                <div className="h-8 w-8 rounded-lg bg-blue-500/20 text-blue-400 font-bold flex items-center justify-center text-xs">
                  {m.user?.name ? m.user.name[0] : 'U'}
                </div>
                <div>
                  <div className="text-xs font-semibold text-slate-900 dark:text-white">{m.user?.name}</div>
                  <div className="text-[10px] font-mono text-slate-500 dark:text-slate-400">{m.role || 'Contributor'}</div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </AppLayout>
  );
}
