'use client';

import React, { useState, useEffect } from 'react';
import { AppLayout } from '@/components/AppLayout';
import { apiFetch } from '@/lib/api';
import {
  Network,
  Plus,
  FolderKanban,
  TrendingUp,
  X,
  Loader2,
  Sparkles,
  Users,
} from 'lucide-react';

export default function TeamsPage() {
  const [teams, setTeams] = useState<any[]>([]);
  const [employees, setEmployees] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [selectedTeam, setSelectedTeam] = useState<any | null>(null);

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [leaderId, setLeaderId] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const loadTeams = () => {
    setLoading(true);
    Promise.all([apiFetch('/teams'), apiFetch('/employees')])
      .then(([tRes, eRes]) => {
        setTeams(tRes);
        setEmployees(eRes.data || eRes);
      })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadTeams();
  }, []);

  const handleCreateTeam = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await apiFetch('/teams', {
        method: 'POST',
        body: JSON.stringify({ name, description, leaderId: leaderId || null }),
      });
      setShowCreateModal(false);
      setName('');
      setDescription('');
      setLeaderId('');
      loadTeams();
    } catch (err: any) {
      alert(err.message || 'Failed to create team');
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
              <span>Squad Structure</span>
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">Teams & Squads</h1>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Cross-functional operational units, squad leaders, and capacity allocations.
            </p>
          </div>

          <button
            onClick={() => setShowCreateModal(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-blue-600 to-sky-600 hover:from-blue-500 hover:to-sky-500 text-xs font-semibold text-slate-900 dark:text-white shadow-lg shadow-blue-500/20 transition self-start sm:self-auto"
          >
            <Plus size={14} />
            <span>Create Team</span>
          </button>
        </div>

        {/* Teams Grid */}
        {loading ? (
          <div className="h-64 flex items-center justify-center text-slate-500 dark:text-slate-400">
            <Loader2 className="h-6 w-6 animate-spin text-blue-500 mr-2" />
            <span className="text-xs font-mono">Syncing squads...</span>
          </div>
        ) : teams.length === 0 ? (
          <div className="py-16 text-center border border-dashed border-slate-200 dark:border-white/[0.08] rounded-xl">
            <Network className="mx-auto h-10 w-10 text-slate-500 dark:text-slate-400 mb-3" />
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">No teams created yet</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Set up your first squad to organize project responsibilities.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {teams.map((team) => (
              <div
                key={team.id}
                onClick={() => setSelectedTeam(team)}
                className="glass-card p-6 rounded-xl cursor-pointer flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between mb-3.5">
                    <div className="h-10 w-10 rounded-xl bg-purple-500/10 text-purple-400 flex items-center justify-center shrink-0 border border-purple-500/20">
                      <Network size={20} />
                    </div>
                    <span className="px-2 py-0.5 rounded-md text-[10px] font-mono font-bold bg-slate-100/80 dark:bg-white/[0.04] text-slate-700 dark:text-slate-300 border border-slate-200/80 dark:border-white/[0.06]">
                      {team.memberCount || 0} members
                    </span>
                  </div>

                  <h3 className="text-base font-bold text-slate-900 dark:text-white mb-1">{team.name}</h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 mb-4 leading-relaxed">
                    {team.description || 'No description provided.'}
                  </p>

                  {/* Leader info */}
                  <div className="flex items-center gap-2 mb-4 p-2.5 rounded-xl bg-slate-50/80 dark:bg-white/[0.02] border border-white/[0.04] text-xs">
                    <span className="text-slate-500 dark:text-slate-400 font-mono text-[11px]">Lead:</span>
                    <strong className="text-slate-800 dark:text-slate-200 truncate">
                      {team.leader?.name || 'Unassigned'}
                    </strong>
                  </div>

                  {/* Workload Progress */}
                  <div className="space-y-1.5 mb-2 font-mono">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="text-slate-500 dark:text-slate-400">Team Workload</span>
                      <span className="font-semibold text-blue-400">{team.workloadScore || 20}%</span>
                    </div>
                    <div className="h-1.5 w-full rounded-full bg-slate-100 dark:bg-white/[0.05] overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-purple-500 to-blue-500 rounded-full"
                        style={{ width: `${team.workloadScore || 20}%` }}
                      />
                    </div>
                  </div>
                </div>

                <div className="pt-3.5 mt-2 border-t border-slate-200/80 dark:border-white/[0.06] flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 font-mono">
                  <span className="flex items-center gap-1.5">
                    <FolderKanban size={13} className="text-emerald-400" /> {team.projectCount || 0} projects
                  </span>
                  <span className="flex items-center gap-1.5 text-emerald-400 font-medium">
                    <TrendingUp size={13} /> {team.completionRate || 100}% on time
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Create Team Modal */}
        {showCreateModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-md">
            <div className="w-full max-w-md bg-white dark:bg-[#161A23] border border-slate-200 dark:border-white/[0.1] rounded-xl shadow-2xl p-6 backdrop-blur-md">
              <div className="flex items-center justify-between pb-4 border-b border-slate-200/80 dark:border-white/[0.06] mb-4">
                <h3 className="text-base font-bold text-slate-900 dark:text-white">Create New Team</h3>
                <button onClick={() => setShowCreateModal(false)} className="text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white">
                  <X size={18} />
                </button>
              </div>

              <form onSubmit={handleCreateTeam} className="space-y-4">
                <div>
                  <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">Team Name</label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Platform Engineering"
                    className="w-full px-3 py-2 rounded-xl bg-slate-100/80 dark:bg-white/[0.04] border border-slate-200 dark:border-white/[0.08] text-xs text-slate-900 dark:text-white placeholder:text-slate-500 focus:outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">Description</label>
                  <textarea
                    rows={3}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Primary objective and domain focus"
                    className="w-full px-3 py-2 rounded-xl bg-slate-100/80 dark:bg-white/[0.04] border border-slate-200 dark:border-white/[0.08] text-xs text-slate-900 dark:text-white placeholder:text-slate-500 focus:outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">Team Leader</label>
                  <select
                    value={leaderId}
                    onChange={(e) => setLeaderId(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-100/80 dark:bg-white/[0.04] border border-slate-200 dark:border-white/[0.08] text-xs text-slate-900 dark:text-white"
                  >
                    <option value="" className="bg-white dark:bg-[#161A23]">Select Leader (Optional)</option>
                    {employees.map((emp) => (
                      <option key={emp.userId} value={emp.userId} className="bg-white dark:bg-[#161A23]">
                        {emp.name} ({emp.designation})
                      </option>
                    ))}
                  </select>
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
                    <span>Create Team</span>
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Team Detail Drawer */}
        {selectedTeam && (
          <div className="fixed inset-0 z-50 flex justify-end bg-black/70 backdrop-blur-md">
            <div className="w-full max-w-md bg-[#0C111F] border-l border-slate-200 dark:border-white/[0.08] h-full p-6 shadow-2xl overflow-y-auto animate-in slide-in-from-right duration-200">
              <div className="flex items-center justify-between pb-4 border-b border-slate-200/80 dark:border-white/[0.06] mb-6">
                <h3 className="text-base font-bold text-slate-900 dark:text-white">Team Overview</h3>
                <button onClick={() => setSelectedTeam(null)} className="text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white">
                  <X size={18} />
                </button>
              </div>

              <div className="mb-6">
                <h4 className="text-lg font-bold text-slate-900 dark:text-white">{selectedTeam.name}</h4>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">{selectedTeam.description}</p>
              </div>

              <div className="space-y-4">
                <div className="p-3 rounded-xl bg-slate-50/80 dark:bg-white/[0.02] border border-white/[0.04]">
                  <span className="text-[10px] uppercase font-bold text-slate-500 dark:text-slate-400 font-mono">Assigned Leader</span>
                  <p className="text-sm font-semibold text-slate-900 dark:text-white mt-0.5">
                    {selectedTeam.leader?.name || 'None assigned'}
                  </p>
                </div>

                <div>
                  <h5 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 font-mono mb-2">Team Members</h5>
                  <div className="space-y-2">
                    {(selectedTeam.members || []).map((m: any) => (
                      <div key={m.id} className="flex items-center gap-2.5 p-2 rounded-xl bg-slate-50/80 dark:bg-white/[0.02] border border-white/[0.04] text-xs">
                        <div className="h-6 w-6 rounded-lg bg-blue-500/20 text-blue-400 font-bold flex items-center justify-center text-[10px]">
                          {m.name ? m.name[0] : 'U'}
                        </div>
                        <span className="font-medium text-slate-800 dark:text-slate-200">{m.name}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <h5 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 font-mono mb-2">Assigned Projects</h5>
                  <div className="space-y-2">
                    {(selectedTeam.projects || []).map((p: any) => (
                      <div key={p.id} className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50/80 dark:bg-white/[0.02] border border-white/[0.04] text-xs">
                        <span className="font-semibold text-slate-900 dark:text-white font-mono">[{p.key}] {p.name}</span>
                        <span className="px-2 py-0.5 rounded text-[10px] font-mono font-semibold bg-blue-500/10 text-blue-400 border border-blue-500/20">
                          {p.status}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </AppLayout>
  );
}
