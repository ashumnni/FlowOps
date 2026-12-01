'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { AppLayout } from '@/components/AppLayout';
import { apiFetch } from '@/lib/api';
import {
  FolderKanban,
  Plus,
  Search,
  ChevronRight,
  Loader2,
  X,
  Sparkles,
} from 'lucide-react';

export default function ProjectsPage() {
  const [projects, setProjects] = useState<any[]>([]);
  const [teams, setTeams] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    key: '',
    description: '',
    teamId: '',
    budget: '',
    startDate: '',
    dueDate: '',
    status: 'ACTIVE',
    health: 'ON_TRACK',
  });
  const [submitting, setSubmitting] = useState(false);

  const loadProjects = () => {
    setLoading(true);
    let q = `/projects?search=${encodeURIComponent(search)}`;
    if (statusFilter) q += `&status=${statusFilter}`;

    Promise.all([apiFetch(q), apiFetch('/teams')])
      .then(([pRes, tRes]) => {
        setProjects(pRes);
        setTeams(tRes);
      })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      loadProjects();
    }, 200);
    return () => clearTimeout(timer);
  }, [search, statusFilter]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await apiFetch('/projects', {
        method: 'POST',
        body: JSON.stringify({
          ...formData,
          key: formData.key.toUpperCase(),
          budget: formData.budget ? parseFloat(formData.budget) : null,
          startDate: formData.startDate ? new Date(formData.startDate).toISOString() : null,
          dueDate: formData.dueDate ? new Date(formData.dueDate).toISOString() : null,
        }),
      });
      setShowCreateModal(false);
      setFormData({
        name: '',
        key: '',
        description: '',
        teamId: '',
        budget: '',
        startDate: '',
        dueDate: '',
        status: 'ACTIVE',
        health: 'ON_TRACK',
      });
      loadProjects();
    } catch (err: any) {
      alert(err.message || 'Failed to create project');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AppLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-blue-500/10 text-blue-400 font-mono text-[11px] mb-2 border border-blue-500/20">
              <Sparkles size={11} />
              <span>Initiative Portfolio</span>
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">Project Lifecycles</h1>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Strategic initiatives, sprint deliverables, budget milestones, and risk telemetry.
            </p>
          </div>

          <button
            onClick={() => setShowCreateModal(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-blue-600 to-sky-600 hover:from-blue-500 hover:to-sky-500 text-xs font-semibold text-slate-900 dark:text-white shadow-lg shadow-blue-500/20 transition self-start sm:self-auto"
          >
            <Plus size={14} />
            <span>New Project</span>
          </button>
        </div>

        {/* Filter controls */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 p-2.5 rounded-xl glass-card">
          <div className="relative flex-1 sm:max-w-xs w-full">
            <Search size={14} className="absolute left-3 top-2.5 text-slate-500 dark:text-slate-400" />
            <input
              type="text"
              placeholder="Search initiatives or keys..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 rounded-xl bg-slate-50 dark:bg-white/[0.03] border border-slate-200 dark:border-white/[0.08] text-xs text-slate-900 dark:text-white placeholder:text-slate-500 focus:outline-none focus:border-blue-500"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-1.5 rounded-xl bg-slate-50 dark:bg-white/[0.03] border border-slate-200 dark:border-white/[0.08] text-xs text-slate-700 dark:text-slate-300 self-end sm:self-auto focus:outline-none"
          >
            <option value="" className="bg-white dark:bg-[#161A23]">All Statuses</option>
            <option value="ACTIVE" className="bg-white dark:bg-[#161A23]">Active</option>
            <option value="PLANNING" className="bg-white dark:bg-[#161A23]">Planning</option>
            <option value="ON_HOLD" className="bg-white dark:bg-[#161A23]">On Hold</option>
            <option value="COMPLETED" className="bg-white dark:bg-[#161A23]">Completed</option>
            <option value="ARCHIVED" className="bg-white dark:bg-[#161A23]">Archived</option>
          </select>
        </div>

        {/* Projects Cards List */}
        {loading ? (
          <div className="h-64 flex items-center justify-center text-slate-500 dark:text-slate-400">
            <Loader2 className="h-6 w-6 animate-spin text-blue-500 mr-2" />
            <span className="text-xs font-mono">Syncing project portfolio...</span>
          </div>
        ) : projects.length === 0 ? (
          <div className="py-16 text-center border border-dashed border-slate-200 dark:border-white/[0.08] rounded-xl">
            <FolderKanban className="mx-auto h-10 w-10 text-slate-500 dark:text-slate-400 mb-3" />
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">No projects found</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Create your first initiative to start tracking tasks and milestones.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {projects.map((proj) => {
              const healthColor =
                proj.health === 'ON_TRACK'
                  ? 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20'
                  : proj.health === 'AT_RISK'
                  ? 'text-blue-400 bg-blue-500/10 border-blue-500/20'
                  : 'text-rose-400 bg-rose-500/10 border-rose-500/20';

              return (
                <Link
                  key={proj.id}
                  href={`/projects/${proj.id}`}
                  className="glass-card p-6 rounded-xl transition-all duration-200 group flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between mb-3.5">
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 rounded text-[11px] font-mono font-bold bg-blue-500/10 text-blue-400 border border-blue-500/20">
                          {proj.key}
                        </span>
                        <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-semibold border ${healthColor}`}>
                          {proj.health.replace('_', ' ')}
                        </span>
                      </div>
                      <span className="px-2 py-0.5 rounded text-[10px] font-mono font-semibold bg-slate-100/80 dark:bg-white/[0.04] text-slate-700 dark:text-slate-300 border border-slate-200/80 dark:border-white/[0.06]">
                        {proj.status}
                      </span>
                    </div>

                    <h3 className="text-base font-bold text-slate-900 dark:text-white group-hover:text-blue-400 transition mb-1.5">
                      {proj.name}
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 mb-4 leading-relaxed">
                      {proj.description || 'No detailed brief available.'}
                    </p>

                    {/* Progress Bar */}
                    <div className="space-y-1.5 mb-4 font-mono">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-slate-500 dark:text-slate-400">Velocity</span>
                        <span className="text-slate-800 dark:text-slate-200">
                          {proj.completedTasks}/{proj.totalTasks} deliverables ({proj.progressPercentage}%)
                        </span>
                      </div>
                      <div className="h-2 w-full rounded-full bg-slate-100 dark:bg-white/[0.05] overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-blue-500 to-emerald-400 rounded-full transition-all duration-300"
                          style={{ width: `${proj.progressPercentage}%` }}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="pt-3.5 border-t border-slate-200/80 dark:border-white/[0.06] flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                    <span className="truncate font-mono text-[11px]">Squad: {proj.team?.name || 'Unassigned'}</span>
                    <span className="flex items-center gap-1 group-hover:translate-x-1 transition text-blue-400 font-semibold">
                      <span>View stream</span>
                      <ChevronRight size={14} />
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        )}

        {/* New Project Modal */}
        {showCreateModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-md">
            <div className="w-full max-w-lg bg-white dark:bg-[#161A23] border border-slate-200 dark:border-white/[0.1] rounded-xl shadow-2xl p-6 backdrop-blur-md">
              <div className="flex items-center justify-between pb-4 border-b border-slate-200/80 dark:border-white/[0.06] mb-4">
                <h3 className="text-base font-bold text-slate-900 dark:text-white">Create New Project</h3>
                <button onClick={() => setShowCreateModal(false)} className="text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white">
                  <X size={18} />
                </button>
              </div>

              <form onSubmit={handleCreate} className="space-y-3.5">
                <div className="grid grid-cols-3 gap-3">
                  <div className="col-span-2">
                    <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">Project Name</label>
                    <input
                      type="text"
                      required
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      placeholder="Cloud Migration 2.0"
                      className="w-full px-3 py-2 rounded-xl bg-slate-100/80 dark:bg-white/[0.04] border border-slate-200 dark:border-white/[0.08] text-xs text-slate-900 dark:text-white placeholder:text-slate-500 focus:outline-none focus:border-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">Key (2-6 chars)</label>
                    <input
                      type="text"
                      required
                      maxLength={6}
                      value={formData.key}
                      onChange={(e) => setFormData({ ...formData, key: e.target.value })}
                      placeholder="MIG"
                      className="w-full px-3 py-2 rounded-xl bg-slate-100/80 dark:bg-white/[0.04] border border-slate-200 dark:border-white/[0.08] text-xs text-slate-900 dark:text-white uppercase font-mono"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">Description</label>
                  <textarea
                    rows={3}
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    placeholder="Project mission, scope, and target outcomes"
                    className="w-full px-3 py-2 rounded-xl bg-slate-100/80 dark:bg-white/[0.04] border border-slate-200 dark:border-white/[0.08] text-xs text-slate-900 dark:text-white placeholder:text-slate-500 focus:outline-none focus:border-blue-500"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">Assigned Team</label>
                    <select
                      value={formData.teamId}
                      onChange={(e) => setFormData({ ...formData, teamId: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl bg-slate-100/80 dark:bg-white/[0.04] border border-slate-200 dark:border-white/[0.08] text-xs text-slate-900 dark:text-white"
                    >
                      <option value="" className="bg-white dark:bg-[#161A23]">Select Team</option>
                      {teams.map((t) => (
                        <option key={t.id} value={t.id} className="bg-white dark:bg-[#161A23]">
                          {t.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">Budget ($)</label>
                    <input
                      type="number"
                      value={formData.budget}
                      onChange={(e) => setFormData({ ...formData, budget: e.target.value })}
                      placeholder="50000"
                      className="w-full px-3 py-2 rounded-xl bg-slate-100/80 dark:bg-white/[0.04] border border-slate-200 dark:border-white/[0.08] text-xs text-slate-900 dark:text-white"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">Start Date</label>
                    <input
                      type="date"
                      value={formData.startDate}
                      onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl bg-slate-100/80 dark:bg-white/[0.04] border border-slate-200 dark:border-white/[0.08] text-xs text-slate-900 dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">Due Date</label>
                    <input
                      type="date"
                      value={formData.dueDate}
                      onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl bg-slate-100/80 dark:bg-white/[0.04] border border-slate-200 dark:border-white/[0.08] text-xs text-slate-900 dark:text-white"
                    />
                  </div>
                </div>

                <div className="pt-3 flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setShowCreateModal(false)}
                    className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-900 dark:text-white bg-blue-600 hover:bg-blue-500 flex items-center gap-1.5 shadow-md shadow-blue-500/25"
                  >
                    {submitting && <Loader2 size={14} className="animate-spin" />}
                    <span>Launch Project</span>
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </AppLayout>
  );
}
